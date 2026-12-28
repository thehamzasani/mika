// src/hooks/useWishlist.ts
'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useSession } from 'next-auth/react'
import { toast } from 'sonner'

interface WishlistItem {
  wishlistId: string
  addedAt: string
  product: {
    id: string
    name: string
    slug: string
    price: number
    comparePrice: number | null
    images: string[]
    stock: number
    sold: number
    isFeatured: boolean
    createdAt: string
    brand: { name: string } | null
    category: { name: string; slug: string }
    reviewCount: number
    avgRating: number
  }
}

interface WishlistData {
  items: WishlistItem[]
  count: number
}

export function useWishlist() {
  const { data: session } = useSession()
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['wishlist'],
    queryFn: async (): Promise<WishlistData> => {
      const res = await fetch('/api/wishlist')
      if (!res.ok) throw new Error('Failed to fetch wishlist')
      const json = await res.json()
      if (!json.success) throw new Error(json.error)
      return json.data
    },
    enabled: !!session?.user,
    staleTime: 30_000,
  })

  const wishlistIds = new Set(data?.items.map((i) => i.product.id) ?? [])

  const toggleMutation = useMutation({
    mutationFn: async (productId: string) => {
      const res = await fetch('/api/wishlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId }),
      })
      if (!res.ok) throw new Error('Failed to update wishlist')
      const json = await res.json()
      if (!json.success) throw new Error(json.error)
      return json.data as { isWishlisted: boolean; count: number }
    },
    onMutate: async (productId) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['wishlist'] })

      // Snapshot the previous value
      const prev = queryClient.getQueryData<WishlistData>(['wishlist'])

      // Optimistically update
      if (prev) {
        const isCurrentlyWishlisted = wishlistIds.has(productId)
        queryClient.setQueryData<WishlistData>(['wishlist'], {
          ...prev,
          count: isCurrentlyWishlisted ? prev.count - 1 : prev.count + 1,
          items: isCurrentlyWishlisted
            ? prev.items.filter((i) => i.product.id !== productId)
            : prev.items, // Can't add without product data, so keep as-is until refetch
        })
      }

      return { prev }
    },
    onError: (_err, _productId, context) => {
      // Rollback on error
      if (context?.prev) {
        queryClient.setQueryData(['wishlist'], context.prev)
      }
      toast.error('Failed to update wishlist')
    },
    onSuccess: (result, productId) => {
      if (result.isWishlisted) {
        toast.success('Added to wishlist')
      } else {
        toast.success('Removed from wishlist')
      }
      // Refetch to get updated data
      queryClient.invalidateQueries({ queryKey: ['wishlist'] })
    },
  })

  return {
    wishlistIds,
    items: data?.items ?? [],
    count: data?.count ?? 0,
    isLoading,
    isWishlisted: (productId: string) => wishlistIds.has(productId),
    toggle: (productId: string) => {
      if (!session?.user) {
        toast.error('Please sign in to save products to wishlist')
        return
      }
      toggleMutation.mutate(productId)
    },
    isToggling: toggleMutation.isPending,
  }
}