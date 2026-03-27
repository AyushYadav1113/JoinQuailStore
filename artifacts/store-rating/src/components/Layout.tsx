import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { Link, useLocation } from 'wouter';
import { 
  Store, 
  Users, 
  LayoutDashboard, 
  LogOut, 
  Menu,
  Star
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { motion } from 'framer-motion';

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const [location] = useLocation();

  const adminNav = [
    { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Users', href: '/admin/users', icon: Users },
    { name: 'Stores', href: '/admin/stores', icon: Store },
  ];

  const ownerNav = [
    { name: 'Dashboard', href: '/owner/dashboard', icon: LayoutDashboard },
  ];

  const userNav = [
    { name: 'Stores', href: '/stores', icon: Store },
  ];

  const navItems = user?.role === 'admin' 
    ? adminNav 
    : user?.role === 'store_owner' 
      ? ownerNav 
      : userNav;

  const NavLinks = () => (
    <>
      {navItems.map((item) => {
        const isActive = location === item.href || location.startsWith(`${item.href}/`);
        return (
          <Link key={item.name} href={item.href}>
            <div className={`
              flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 group cursor-pointer
              ${isActive 
                ? 'bg-primary/10 text-primary font-medium' 
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              }
            `}>
              <item.icon className={`w-5 h-5 ${isActive ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground'}`} />
              <span>{item.name}</span>
            </div>
          </Link>
        );
      })}
    </>
  );

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 border-b bg-card sticky top-0 z-50">
        <div className="flex items-center space-x-2 text-primary">
          <Star className="w-6 h-6 fill-current" />
          <span className="font-display font-bold text-lg text-foreground">RateApp</span>
        </div>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon">
              <Menu className="w-6 h-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72 flex flex-col">
            <div className="flex items-center space-x-2 text-primary mb-8 mt-4">
              <Star className="w-8 h-8 fill-current" />
              <span className="font-display font-bold text-2xl text-foreground">RateApp</span>
            </div>
            <nav className="flex-1 space-y-2">
              <NavLinks />
            </nav>
            <div className="pt-6 border-t mt-auto">
              <Button variant="ghost" className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10" onClick={logout}>
                <LogOut className="w-5 h-5 mr-3" />
                Sign Out
              </Button>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-72 flex-col bg-card border-r fixed h-screen sticky top-0">
        <div className="p-6 flex items-center space-x-3 text-primary">
          <div className="bg-primary/10 p-2 rounded-xl">
            <Star className="w-8 h-8 fill-current" />
          </div>
          <span className="font-display font-bold text-2xl text-foreground tracking-tight">RateApp</span>
        </div>

        <div className="px-6 py-4">
          <div className="flex items-center space-x-3 bg-muted/50 p-3 rounded-xl border border-border/50">
            <Avatar className="h-10 w-10 border border-background">
              <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                {user?.name.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="overflow-hidden">
              <p className="text-sm font-semibold truncate text-foreground">{user?.name}</p>
              <p className="text-xs text-muted-foreground capitalize truncate">{user?.role.replace('_', ' ')}</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-2 overflow-y-auto">
          <p className="px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4">Navigation</p>
          <NavLinks />
        </nav>

        <div className="p-4 border-t">
          <Button 
            variant="ghost" 
            className="w-full justify-start text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors rounded-xl h-12" 
            onClick={logout}
          >
            <LogOut className="w-5 h-5 mr-3" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-x-hidden relative">
        <div className="absolute top-0 left-0 right-0 h-64 bg-primary/5 -z-10 rounded-b-[3rem]"></div>
        <motion.div 
          initial={{ opacity: 0, y: 10 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.3 }}
          className="p-4 md:p-8 lg:p-10 max-w-7xl mx-auto min-h-full"
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
