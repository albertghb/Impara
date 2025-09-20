import { Bell, Search } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'

export const Header = () => {
  const { user } = useAuth()

  return (
    <header className="h-16 glassmorphism border-b border-border/50 px-6 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <h2 className="text-xl font-semibold text-foreground">
          Welcome back, {user?.firstName || user?.username}!
        </h2>
      </div>

      <div className="flex items-center gap-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search..."
            className="admin-input pl-10 w-64"
          />
        </div>

        {/* Notifications */}
        <button className="relative p-2 text-muted-foreground hover:text-foreground transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></span>
        </button>
      </div>
    </header>
  )
}
