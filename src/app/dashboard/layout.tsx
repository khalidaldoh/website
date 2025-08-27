import { Sidebar } from '@/components/ui/dashboard/sidebar'
import { Header } from '@/components/ui/dashboard/header'
import { requireAuth } from '@/lib/auth'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await requireAuth()
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#18181b] via-[#312e81] to-[#18181b]">
      <div className="flex">
        <Sidebar />
        <div className="flex-1 flex flex-col min-h-screen">
          <Header />
          <main className="flex-1 p-6 text-gray-200">
            {children}
          </main>
        </div>
      </div>
    </div>
  )
}