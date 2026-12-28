// src/app/api/uploadthing/core.ts
import { createUploadthing, type FileRouter } from 'uploadthing/next'
import { auth } from '@/lib/auth'

const f = createUploadthing()

async function requireAdmin() {
  const session = await auth()
  if (!session?.user || session.user.role !== 'ADMIN') {
    throw new Error('Unauthorized')
  }
  return { userId: session.user.id }
}

async function requireAuth() {
  const session = await auth()
  if (!session?.user) {
    throw new Error('Unauthorized')
  }
  return { userId: session.user.id }
}

export const ourFileRouter = {
  // Product images — admin only, up to 8 images, 4MB each
  productImages: f({
    image: {
      maxFileSize: '4MB',
      maxFileCount: 8,
    },
  })
    .middleware(async () => requireAdmin())
    .onUploadComplete(async ({ metadata, file }) => {
      console.log('Product image uploaded by user:', metadata.userId)
      console.log('File URL:', file.url)
      return { uploadedBy: metadata.userId, url: file.url }
    }),

  // Category image — admin only, 1 image, 2MB
  categoryImage: f({
    image: {
      maxFileSize: '2MB',
      maxFileCount: 1,
    },
  })
    .middleware(async () => requireAdmin())
    .onUploadComplete(async ({ metadata, file }) => {
      console.log('Category image uploaded:', file.url)
      return { uploadedBy: metadata.userId, url: file.url }
    }),

  // Brand logo — admin only, 1 image, 1MB
  brandLogo: f({
    image: {
      maxFileSize: '1MB',
      maxFileCount: 1,
    },
  })
    .middleware(async () => requireAdmin())
    .onUploadComplete(async ({ metadata, file }) => {
      console.log('Brand logo uploaded:', file.url)
      return { uploadedBy: metadata.userId, url: file.url }
    }),

  // Payment proof — authenticated customer, 1 file, 5MB (image or PDF)
  paymentProof: f({
    image: {
      maxFileSize: '4MB',
      maxFileCount: 1,
    },
    pdf: {
      maxFileSize: '4MB',
      maxFileCount: 1,
    },
  })
    .middleware(async () => requireAuth())
    .onUploadComplete(async ({ metadata, file }) => {
      console.log('Payment proof uploaded by user:', metadata.userId)
      return { uploadedBy: metadata.userId, url: file.url }
    }),
} satisfies FileRouter

export type OurFileRouter = typeof ourFileRouter