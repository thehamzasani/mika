// src/components/admin/AdminSidebar.tsx
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Layers,
  Tag,
  Users,
  Ticket,
  Star,
  Truck,
  DollarSign,
  Bell,
  LogOut,
  ShoppingCart,
  TrendingUp,
  CreditCard,
  BarChart2,
  ChevronDown,
  ChevronRight,
  Menu,
  X,
} from 'lucide-react'
import { Sheet, SheetContent } from '@/components/ui/sheet'

interface AdminUser {
  id?: string
  name?: string | null
  email?: string | null
  role?: string
  image?: string | null
}

interface AdminSidebarProps {
  user: AdminUser
}

interface NavItem {
  href?: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  children?: { href: string; label: string; icon: React.ComponentType<{ className?: string }> }[]
}

const NAV_SECTIONS: { title: string; items: NavItem[] }[] = [
  {
    title: 'STORE',
    items: [
      { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
      { href: '/admin/orders', label: 'Orders', icon: ShoppingBag },
      { href: '/admin/products', label: 'Products', icon: Package },
      { href: '/admin/categories', label: 'Categories', icon: Layers },
      { href: '/admin/brands', label: 'Brands', icon: Tag },
      { href: '/admin/customers', label: 'Customers', icon: Users },
    ],
  },
  {
    title: 'MARKETING',
    items: [
      { href: '/admin/coupons', label: 'Coupons', icon: Ticket },
      { href: '/admin/reviews', label: 'Reviews', icon: Star },
    ],
  },
  {
    title: 'ANALYTICS',
    items: [
      {
        label: 'Reports',
        icon: BarChart2,
        children: [
          { href: '/admin/reports/sales', label: 'Sales', icon: TrendingUp },
          { href: '/admin/reports/payment', label: 'Payments', icon: CreditCard },
          { href: '/admin/reports/customer', label: 'Customers', icon: Users },
          { href: '/admin/reports/product', label: 'Products', icon: Package },
        ],
      },
    ],
  },
  {
    title: 'SETTINGS',
    items: [
      { href: '/admin/delivery', label: 'Delivery', icon: Truck },
      { href: '/admin/currencies', label: 'Exchange Rates', icon: DollarSign },
      { href: '/admin/notices', label: 'Notices', icon: Bell },
    ],
  },
]

function SidebarContent({ user, onClose }: { user: AdminUser; onClose?: () => void }) {
  const pathname = usePathname()
  const [expandedItems, setExpandedItems] = useState<Set<string>>(
    new Set(pathname.startsWith('/admin/reports') ? ['Reports'] : [])
  )

  function toggleExpand(label: string) {
    setExpandedItems((prev) => {
      const next = new Set(prev)
      if (next.has(label)) next.delete(label)
      else next.add(label)
      return next
    })
  }

  function isActive(href: string) {
    if (href === '/admin') return pathname === '/admin'
    return pathname.startsWith(href)
  }

  const initial = user.name?.[0]?.toUpperCase() ?? user.email?.[0]?.toUpperCase() ?? 'A'

  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-2 px-4 h-14 border-b border-surface-border flex-shrink-0">
        <div className="w-7 h-7 bg-brand rounded flex items-center justify-center">
          <ShoppingCart className="w-4 h-4 text-white" />
        </div>
        <div>
          <p className="text-sm font-bold text-brand leading-none">TechBazaar</p>
          <p className="text-[9px] text-gray-400 font-medium">Admin Panel</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-2">
        {NAV_SECTIONS.map((section) => (
          <div key={section.title} className="mb-4">
            <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest px-2 mb-1.5">
              {section.title}
            </p>
            {section.items.map((item) => {
              const Icon = item.icon

              // Item with children (expandable)
              if (item.children) {
                const isExpanded = expandedItems.has(item.label)
                const isChildActive = item.children.some((c) => isActive(c.href))

                return (
                  <div key={item.label}>
                    <button
                      onClick={() => toggleExpand(item.label)}
                      className={`w-full flex items-center gap-2 px-2 py-2 rounded text-xs font-semibold transition-colors mb-0.5 ${
                        isChildActive
                          ? 'bg-brand-muted text-brand'
                          : 'text-gray-600 hover:bg-surface-hover hover:text-gray-900'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                      <span className="flex-1 text-left">{item.label}</span>
                      {isExpanded ? (
                        <ChevronDown className="w-3 h-3" />
                      ) : (
                        <ChevronRight className="w-3 h-3" />
                      )}
                    </button>
                    {isExpanded && (
                      <div className="ml-5 space-y-0.5 mb-1">
                        {item.children.map((child) => {
                          const ChildIcon = child.icon
                          const active = isActive(child.href)
                          return (
                            <Link
                              key={child.href}
                              href={child.href}
                              onClick={onClose}
                              className={`flex items-center gap-2 px-2 py-1.5 rounded text-xs transition-colors border-r-2 ${
                                active
                                  ? 'bg-brand-muted text-brand border-brand font-semibold'
                                  : 'text-gray-500 hover:bg-surface-hover hover:text-gray-900 border-transparent'
                              }`}
                            >
                              <ChildIcon className="w-3 h-3 flex-shrink-0" />
                              {child.label}
                            </Link>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              }

              // Regular item
              const active = isActive(item.href!)
              return (
                <Link
                  key={item.href}
                  href={item.href!}
                  onClick={onClose}
                  className={`flex items-center gap-2 px-2 py-2 rounded text-xs font-semibold transition-colors mb-0.5 border-r-2 ${
                    active
                      ? 'bg-brand-muted text-brand border-brand'
                      : 'text-gray-600 hover:bg-surface-hover hover:text-gray-900 border-transparent'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                  {item.label}
                </Link>
              )
            })}
          </div>
        ))}
      </nav>

      {/* User + Logout */}
      <div className="flex-shrink-0 border-t border-surface-border p-3">
        <div className="flex items-center gap-2.5 mb-2">
          <div className="w-7 h-7 bg-brand rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            {initial}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-gray-900 truncate">
              {user.name ?? 'Admin'}
            </p>
            <p className="text-[10px] text-gray-400 truncate">{user.email}</p>
          </div>
        </div>
        <button
          onClick={() => signOut({ callbackUrl: '/' })}
          className="flex items-center gap-2 w-full px-2 py-1.5 text-xs text-red-600 hover:bg-red-50 rounded transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign out
        </button>
      </div>
    </div>
  )
}

export function AdminSidebar({ user }: AdminSidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <>
      {/* Mobile hamburger button */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-30 h-14 bg-white border-b border-surface-border flex items-center px-4 gap-3">
        <button
          onClick={() => setMobileOpen(true)}
          className="p-1.5 text-gray-600 hover:text-brand transition-colors"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-brand rounded flex items-center justify-center">
            <ShoppingCart className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="text-sm font-bold text-brand">TechBazaar Admin</span>
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:flex fixed left-0 top-0 bottom-0 w-56 bg-white border-r border-surface-border flex-col z-20">
        <SidebarContent user={user} />
      </div>

      {/* Mobile sidebar sheet */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-56 p-0">
          <SidebarContent user={user} onClose={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>
    </>
  )
}