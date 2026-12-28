// src/components/layout/Providers.tsx
'use client'

import { useEffect, useRef } from 'react'
import { SessionProvider, useSession } from 'next-auth/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'sonner'
import { useCartStore } from '@/store/cartStore'

import { NextSSRPlugin } from '@uploadthing/react/next-ssr-plugin'
import { extractRouterConfig } from 'uploadthing/server'
import { ourFileRouter } from '@/app/api/uploadthing/core'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: 1,
    },
  },
})

function CartSyncer() {
  const { data: session } = useSession()
  const clearCart = useCartStore((s) => s.clearCart)
  const addItem = useCartStore((s) => s.addItem)
  const hasSynced = useRef(false)

  useEffect(() => {
    if (!session?.user || hasSynced.current) return
    hasSynced.current = true

    fetch('/api/cart')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data?.success || !Array.isArray(data.data?.items)) return
        clearCart()
        for (const item of data.data.items) {
          addItem({
            id: item.id,
            productId: item.productId,
            variantId: item.variantId ?? null,
            quantity: item.quantity,
            priceSnapshot: Number(item.priceSnapshot),
            currentPrice: Number(item.currentPrice),
            name: item.product?.name ?? '',
            image: item.product?.images?.[0] ?? '/images/placeholder.svg',
            variantLabel: item.variant
              ? `${item.variant.name} / ${item.variant.value}`
              : null,
            slug: item.product?.slug ?? '',
            stock: item.variant
              ? item.variant.stock
              : (item.product?.stock ?? 0),
          })
        }
      })
      .catch(() => {})
  }, [session, clearCart, addItem])

  return null
}

interface ProvidersProps {
  children: React.ReactNode
}

export function Providers({ children }: ProvidersProps) {
  return (
    <>
      <NextSSRPlugin routerConfig={extractRouterConfig(ourFileRouter)} />
      <SessionProvider>
        <QueryClientProvider client={queryClient}>
          <CartSyncer />
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                fontFamily:
                  "var(--font-nunito), 'Nunito', system-ui, sans-serif",
                fontSize: '13px',
                color: '#4A2E4F',
                borderRadius: '16px',
              },
            }}
            richColors
          />
        </QueryClientProvider>
      </SessionProvider>
    </>
  )
}
