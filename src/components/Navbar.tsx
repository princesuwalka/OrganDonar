import { Button } from "@/components/ui/button";
import { Heart, User, LogOut, LayoutDashboard } from "lucide-react";
import { NotificationCenter } from "./NotificationCenter";
import { useStore } from "@/store/useStore";

export function Navbar() {
  const { user, logout, setCurrentPage } = useStore();

  return (
    <nav className="border-b bg-white/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div 
            className="flex items-center gap-2 cursor-pointer" 
            onClick={() => setCurrentPage('home')}
          >
            <Heart className="h-8 w-8 text-red-500 fill-red-500" />
            <span className="text-xl font-bold tracking-tight text-slate-900">LifeLink</span>
          </div>

          <div className="hidden md:flex items-center gap-6">
            <Button variant="ghost" onClick={() => setCurrentPage('home')}>Home</Button>
            {user?.role === 'admin' && (
              <Button variant="ghost" onClick={() => setCurrentPage('admin')}>
                <LayoutDashboard className="mr-2 h-4 w-4" />
                Admin Panel
              </Button>
            )}
            {user ? (
              <div className="flex items-center gap-4">
                <NotificationCenter user={user} />
                <div 
                  className="flex items-center gap-2 text-sm font-medium text-slate-600 cursor-pointer hover:text-red-600 transition-colors"
                  onClick={() => setCurrentPage('profile')}
                >
                  <User className="h-4 w-4" />
                  {user.name}
                </div>
                <Button variant="outline" size="sm" onClick={logout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </Button>
              </div>
            ) : (
              <Button onClick={() => setCurrentPage('auth')}>Sign In</Button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
