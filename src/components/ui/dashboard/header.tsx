import { getUserProfile } from '@/lib/auth'
import { UserMenu } from '@/components/ui/dashboard/user-menu'
import { Bell, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export async function Header() {
  const user = await getUserProfile()
  
  return (
    <header className="bg-slate-800/70 backdrop-blur border-b border-slate-700 shadow-lg px-6 py-4">
      <div className="flex items-center justify-between">
        {/* Search */}
        <div className="flex-1 max-w-md">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              type="text"
              placeholder="Search rooms, reports..."
              className="pl-10 bg-slate-900/60 border-0 text-white placeholder-gray-400 focus:bg-slate-900 focus:ring-1 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Right side */}
        <div className="flex items-center space-x-4">
          {/* Notifications */}
          <Button variant="ghost" size="sm" className="relative text-white">
            <Bell className="h-5 w-5 text-white" />
            <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 rounded-full text-xs text-white flex items-center justify-center">
              3
            </span>
          </Button>

          {/* User Menu */}
          {user && <UserMenu user={user} />}
        </div>
      </div>
    </header>
  )
}