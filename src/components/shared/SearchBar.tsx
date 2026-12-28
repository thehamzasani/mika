// src/components/shared/SearchBar.tsx
'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { Search, X } from 'lucide-react'
import { useDebounce } from '@/hooks/useDebounce'
import { getProductImage, formatPrice } from '@/lib/utils'
import { PKR_CURRENCY } from '@/lib/constants'

interface SearchResult {
  id: string
  name: string
  slug: string
  price: number
  image: string
  category: { name: string; slug: string }
}

interface SearchBarProps {
  placeholder?: string
  className?: string
  onClose?: () => void
}

export function SearchBar({
  placeholder = 'Search products...',
  className = '',
  onClose,
}: SearchBarProps) {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const inputRef = useRef<HTMLInputElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const debouncedQuery = useDebounce(query, 300)

  // Fetch search results
  useEffect(() => {
    if (!debouncedQuery.trim() || debouncedQuery.length < 2) {
      setResults([])
      setIsOpen(false)
      return
    }

    setIsLoading(true)
    fetch(`/api/search?q=${encodeURIComponent(debouncedQuery)}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.success) {
          setResults(data.data.slice(0, 5))
          setIsOpen(data.data.length > 0)
        }
      })
      .catch(() => {})
      .finally(() => setIsLoading(false))
  }, [debouncedQuery])

  // Close on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const q = query.trim()
    if (!q) return
    setIsOpen(false)
    onClose?.()
    router.push(`/search?q=${encodeURIComponent(q)}`)
  }

  function handleSelect(result: SearchResult) {
    setIsOpen(false)
    setQuery('')
    onClose?.()
    router.push(`/products/${result.slug}`)
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (!isOpen || results.length === 0) {
      if (e.key === 'Enter') handleSubmit(e as unknown as React.FormEvent)
      return
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setActiveIndex((i) => Math.min(i + 1, results.length - 1))
        break
      case 'ArrowUp':
        e.preventDefault()
        setActiveIndex((i) => Math.max(i - 1, -1))
        break
      case 'Enter':
        e.preventDefault()
        if (activeIndex >= 0 && results[activeIndex]) {
          handleSelect(results[activeIndex])
        } else {
          handleSubmit(e as unknown as React.FormEvent)
        }
        break
      case 'Escape':
        setIsOpen(false)
        setActiveIndex(-1)
        break
    }
  }

  function clearQuery() {
    setQuery('')
    setResults([])
    setIsOpen(false)
    setActiveIndex(-1)
    inputRef.current?.focus()
  }

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <form onSubmit={handleSubmit} className="flex">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setActiveIndex(-1)
          }}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (results.length > 0) setIsOpen(true)
          }}
          placeholder={placeholder}
          className="flex-1 border border-surface-border rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-brand pr-8 bg-white"
          autoComplete="off"
          aria-label="Search products"
          aria-autocomplete="list"
          aria-expanded={isOpen}
        />
        {query && (
          <button
            type="button"
            onClick={clearQuery}
            className="absolute right-9 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
        <button
          type="submit"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-brand transition-colors"
          aria-label="Search"
        >
          {isLoading ? (
            <div className="w-3.5 h-3.5 border border-brand border-t-transparent rounded-full animate-spin" />
          ) : (
            <Search className="w-3.5 h-3.5" />
          )}
        </button>
      </form>

      {/* Dropdown results */}
      {isOpen && results.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-surface-border rounded shadow-lg z-50 overflow-hidden">
          {results.map((result, i) => (
            <button
              key={result.id}
              onClick={() => handleSelect(result)}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-left transition-colors ${
                i === activeIndex
                  ? 'bg-brand-muted'
                  : 'hover:bg-surface-hover'
              } ${i > 0 ? 'border-t border-surface-border' : ''}`}
            >
              {/* Product image */}
              <div className="w-9 h-9 flex-shrink-0 border border-surface-border rounded bg-white overflow-hidden">
                <Image
                  src={getProductImage([result.image])}
                  alt={result.name}
                  width={36}
                  height={36}
                  className="object-contain w-full h-full p-0.5"
                />
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-gray-900 truncate">
                  {result.name}
                </p>
                <p className="text-[10px] text-gray-400">{result.category.name}</p>
              </div>

              {/* Price */}
              <p className="text-xs font-bold text-brand flex-shrink-0">
                {formatPrice(result.price, PKR_CURRENCY)}
              </p>
            </button>
          ))}

          {/* View all results */}
          <button
            onClick={() => {
              setIsOpen(false)
              onClose?.()
              router.push(`/search?q=${encodeURIComponent(query)}`)
            }}
            className="w-full px-3 py-2 text-xs text-brand font-semibold hover:bg-brand-muted border-t border-surface-border transition-colors text-center"
          >
            View all results for &quot;{query}&quot;
          </button>
        </div>
      )}
    </div>
  )
}