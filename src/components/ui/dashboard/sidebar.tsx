'use client'

import { useState } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { 
  LayoutDashboard, 
  MessageSquare, 
  FileText, 
  Settings,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'
import Logo from '@/components/ui/logo'

const navigation = [
  {
    name: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
    description: 'Overview and analytics'
  },
  {
    name: 'AI Chat',
    href: '/dashboard/chat',
    icon: MessageSquare,
    description: 'Chat with AI assistant'
  },
  {
    name: 'Reports',
    href: '/dashboard/reports',
    icon: FileText,
    description: 'Daily reports and documents'
  },
  {
    name: 'Settings',
    href: '/dashboard/settings',
    icon: Settings,
    description: 'Account and preferences'
  }
]

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const pathname = usePathname()

  return (
    <aside className="w-64 min-h-screen bg-slate-800/70 backdrop-blur border-r border-slate-700 shadow-lg flex flex-col p-6">
      {/* Logo and Toggle */}
      <div className="mb-8">
        <img src="/classsight-logo.svg" alt="ClassSight" className="h-10 mx-auto" />
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-4">
        {navigation.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors group',
                isActive
                  ? 'bg-blue-50 text-blue-700 border border-blue-200'
                  : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
              )}
            >
              <item.icon
                className={cn(
                  'mr-3 h-5 w-5 transition-colors',
                  isActive
                    ? 'text-blue-700'
                    : 'text-gray-400 group-hover:text-gray-500'
                )}
              />
              <div className="flex-1">
                <div>{item.name}</div>
                <div className="text-xs text-gray-500 mt-0.5">
                  {item.description}
                </div>
              </div>
            </Link>
          )
        })}
      </nav>

      {/* User Section at Bottom */}
      <nav className="flex flex-col gap-4 mt-auto">
        <Link href="/auth/logout" className="text-gray-400 hover:text-red-400 transition">
          Logout
        </Link>
      </nav>
    </aside>
  )
}