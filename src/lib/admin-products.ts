// src/lib/admin-products.ts
import type { Prisma } from '@prisma/client'
import type { ProductColorInput, SizeChartRowInput, VariantInput } from '@/lib/validations/product'

type Tx = Prisma.TransactionClient

/**
 * Sync per-product colours. Existing colours keep their ids (and therefore
 * their variants/order history); colours removed from the list are deleted.
 * Returns a map of colour name -> colour id.
 */
export async function syncProductColors(
  tx: Tx,
  productId: string,
  colors: ProductColorInput[]
): Promise<Map<string, string>> {
  const existing = await tx.productColor.findMany({
    where: { productId },
    select: { id: true, name: true },
  })

  const incomingIds = new Set(colors.map((c) => c.id).filter(Boolean) as string[])
  const existingById = new Map(existing.map((c) => [c.id, c]))

  // Remove colours that are no longer on the product
  const toDelete = existing.filter((c) => !incomingIds.has(c.id)).map((c) => c.id)
  if (toDelete.length > 0) {
    await tx.productColor.deleteMany({ where: { id: { in: toDelete } } })
  }

  const nameToId = new Map<string, string>()
  const seenNames = new Set<string>()

  for (let index = 0; index < colors.length; index++) {
    const color = colors[index]
    const data = {
      name: color.name,
      hex: color.hex,
      images: color.images,
      sortOrder: color.sortOrder ?? index,
      isActive: color.isActive,
    }

    // De-duplicate names in the payload (DB has a unique constraint)
    if (seenNames.has(color.name.toLowerCase())) {
      if (color.id) {
        const updated = await tx.productColor.update({
          where: { id: color.id },
          data: { images: data.images, hex: data.hex, sortOrder: data.sortOrder, isActive: data.isActive },
          select: { id: true, name: true },
        })
        nameToId.set(updated.name, updated.id)
      }
      continue
    }
    seenNames.add(color.name.toLowerCase())

    if (color.id && existingById.has(color.id)) {
      const updated = await tx.productColor.update({
        where: { id: color.id },
        data,
        select: { id: true, name: true },
      })
      nameToId.set(updated.name, updated.id)
      continue
    }

    // No id (or stale id): reuse an existing colour with the same name if present
    const matched = existing.find(
      (c) => c.name.toLowerCase() === color.name.toLowerCase()
    )
    if (matched) {
      const updated = await tx.productColor.update({
        where: { id: matched.id },
        data,
        select: { id: true, name: true },
      })
      nameToId.set(updated.name, updated.id)
    } else {
      const created = await tx.productColor.create({
        data: { productId, ...data },
        select: { id: true, name: true },
      })
      nameToId.set(created.name, created.id)
    }
  }

  return nameToId
}

/**
 * Sync colour × size variants. Existing variants keep their ids so order
 * history remains intact. Returns the recalculated total active stock.
 */
export async function syncProductVariants(
  tx: Tx,
  productId: string,
  variants: VariantInput[],
  colorNameToId: Map<string, string>
): Promise<number> {
  const existing = await tx.productVariant.findMany({
    where: { productId },
    select: { id: true, colorId: true, sizeId: true },
  })
  const existingById = new Map(existing.map((v) => [v.id, v]))

  // Resolve colour + size for every incoming variant
  const resolved = await Promise.all(
    variants.map(async (variant) => {
      let colorId: string | null = variant.colorId ?? null
      let colorName = variant.colorName?.trim() || null

      if (!colorId && colorName) {
        colorId = colorNameToId.get(colorName) ?? null
        // Map lookups are case-sensitive; fall back to a case-insensitive match
        if (!colorId) {
          for (const [name, id] of Array.from(colorNameToId.entries())) {
            if (name.toLowerCase() === colorName.toLowerCase()) {
              colorId = id
              colorName = name
              break
            }
          }
        }
      }

      if (colorId && !colorName) {
        const color = await tx.productColor.findUnique({
          where: { id: colorId },
          select: { name: true },
        })
        colorName = color?.name ?? null
      }

      const sizeId = variant.sizeId ?? null
      let sizeLabel: string | null = null
      if (sizeId) {
        const size = await tx.sizeOption.findUnique({
          where: { id: sizeId },
          select: { label: true },
        })
        sizeLabel = size?.label ?? null
      }

      const name = variant.name?.trim() || colorName || 'Variant'
      const value =
        variant.value?.trim() ||
        [colorName, sizeLabel].filter(Boolean).join(' · ') ||
        name

      return {
        id: variant.id,
        colorId,
        colorName,
        sizeId,
        name,
        value,
        priceModifier: variant.priceModifier ?? 0,
        stock: variant.stock ?? 0,
        sku: variant.sku?.trim() || null,
        isActive: variant.isActive ?? true,
      }
    })
  )

  // 1. Delete variants that are no longer present
  const incomingIds = new Set(
    resolved.filter((v) => v.id && existingById.has(v.id)).map((v) => v.id as string)
  )
  const toDelete = existing.filter((v) => !incomingIds.has(v.id)).map((v) => v.id)
  if (toDelete.length > 0) {
    await tx.productVariant.deleteMany({ where: { id: { in: toDelete } } })
  }

  // 2. Update existing + create new
  for (const variant of resolved) {
    const common = {
      colorId: variant.colorId,
      sizeId: variant.sizeId,
      name: variant.name,
      value: variant.value,
      priceModifier: variant.priceModifier,
      stock: variant.stock,
      sku: variant.sku,
      isActive: variant.isActive,
    }

    if (variant.id && existingById.has(variant.id)) {
      await tx.productVariant.update({
        where: { id: variant.id },
        data: common,
      })
    } else {
      await tx.productVariant.create({
        data: { productId, ...common },
      })
    }
  }

  // 3. Recalculate total stock
  const aggregate = await tx.productVariant.aggregate({
    where: { productId, isActive: true },
    _sum: { stock: true },
  })
  return aggregate._sum.stock ?? 0
}

export async function syncProductOccasions(
  tx: Tx,
  productId: string,
  occasionIds: string[]
): Promise<void> {
  const uniqueIds = Array.from(new Set(occasionIds.filter(Boolean)))
  const existing = uniqueIds.length
    ? await tx.occasion.findMany({
        where: { id: { in: uniqueIds } },
        select: { id: true },
      })
    : []
  const validIds = existing.map((o) => o.id)

  await tx.productOccasion.deleteMany({ where: { productId } })
  if (validIds.length > 0) {
    await tx.productOccasion.createMany({
      data: validIds.map((occasionId) => ({ productId, occasionId })),
      skipDuplicates: true,
    })
  }
}

export async function syncProductSizeChart(
  tx: Tx,
  productId: string,
  rows: SizeChartRowInput[]
): Promise<void> {
  const cleaned = rows
    .filter(
      (row) =>
        row.sizeId &&
        ((row.chest !== null && row.chest !== undefined) ||
          (row.length !== null && row.length !== undefined))
    )
    .map((row) => ({
      sizeId: row.sizeId,
      chest: row.chest ?? null,
      length: row.length ?? null,
      unit: row.unit || 'in',
    }))

  await tx.productSizeChart.deleteMany({ where: { productId } })

  if (cleaned.length > 0) {
    await tx.productSizeChart.createMany({
      data: cleaned.map((row) => ({ productId, ...row })),
      skipDuplicates: true,
    })
  }
}
