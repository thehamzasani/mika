// src/components/shared/SearchBar.tsx
'use client'

import { useState, useEffect, useRef } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { Search, X } from 'lucide-react'
import { useDebounce } from '@/hooks/useDebounce'
import { getProductImage, formatPrice } from '@/lib/utils'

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
  autoFocus?: boolean
}

export function SearchBar({
  placeholder = 'Search frocks and dresses...',
  className = '',
  onClose,
  autoFocus = false,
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

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus()
  }, [autoFocus])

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
    <div ref={containerRef} className={`relative w-full ${className}`}>
      <form onSubmit={handleSubmit} className="relative">
        <Search
          className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-outline"
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          type="search"
          role="combobox"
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
          className="w-full rounded-full border border-outline-variant bg-white py-2.5 pl-11 pr-11 text-body-md text-plum placeholder:text-outline focus:border-rose-deep focus:outline-none focus:ring-2 focus:ring-blush focus:ring-offset-2 focus:ring-offset-cream"
          autoComplete="off"
          aria-label="Search frocks"
          aria-autocomplete="list"
          aria-expanded={isOpen}
          aria-controls="search-results-listbox"
        />
        {query && (
          <button
            type="button"
            onClick={clearQuery}
            aria-label="Clear search"
            className="absolute right-10 top-1/2 -translate-y-1/2 text-outline transition-colors hover:text-plum"
          >
            <X className="size-4" />
          </button>
        )}
        <button
          type="submit"
          className="absolute right-3 top-1/2 -translate-y-1/2 text-plum transition-colors hover:text-rose-deep"
          aria-label="Search"
        >
          {isLoading ? (
            <span className="block size-4 animate-spin rounded-full border-2 border-rose-deep border-t-transparent" />
          ) : (
            <Search className="size-4" />
          )}
        </button>
      </form>

      {/* Dropdown results */}
      {isOpen && results.length > 0 && (
        <div id="search-results-listbox" role="listbox" className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-outline-variant bg-white shadow-soft-lg">
          {results.map((result, i) => (
            <button
              key={result.id}
              type="button"
              onClick={() => handleSelect(result)}
              className={`flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors ${
                i === activeIndex ? 'bg-blush-tint' : 'hover:bg-blush-tint/60'
              }`}
            >
              <div className="relative size-11 flex-shrink-0 overflow-hidden rounded-xl bg-blush-tint">
                <Image
                  src={getProductImage([result.image])}
                  alt={result.name}
                  fill
                  sizes="44px"
                  className="object-cover"
                />
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-plum">
                  {result.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {result.category.name}
                </p>
              </div>

              <p className="flex-shrink-0 text-sm font-bold text-plum tabular-nums">
                {formatPrice(result.price)}
              </p>
            </button>
          ))}

          <button
            type="button"
            onClick={() => {
              setIsOpen(false)
              onClose?.()
              router.push(`/search?q=${encodeURIComponent(query)}`)
            }}
            className="w-full border-t border-outline-variant bg-blush-tint/40 px-3 py-2.5 text-center text-xs font-bold text-rose-deep transition-colors hover:bg-blush-tint"
          >
            View all results for &quot;{query}&quot;
          </button>
        </div>
      )}
    </div>
  )
}
