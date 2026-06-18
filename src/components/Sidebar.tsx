import React, { useState } from 'react';
import { useLocation, Link } from 'wouter';
import { 
  LayoutDashboard, 
  CalendarDays, 
  AppWindow, 
  BarChart3, 
  Bell, 
  ChevronLeft, 
  ChevronRight,
  Sun,
  Moon,
  LogOut
} from 'lucide-react';
import { useStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export function Sidebar() {
  const [location] = useLocation();
  const { notificacoes } = useStore();
  const [collapsed, setCollapsed] = useState(false);
  
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
  });

  const unreadCount = notificacoes.filter(n => !n.lida).length;

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const navItems = [
    { href: '/', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/agenda', label: 'Agenda Inteligente', icon: CalendarDays },
    { href: '/sistemas', label: 'Hub de Sistemas', icon: AppWindow },
    { href: '/analytics', label: 'Analytics', icon: BarChart3 },
    { href: '/notificacoes', label: 'Notificações', icon: Bell, badge: unreadCount },
  ];

  return (
    <div className={cn(
      "flex flex-col h-screen bg-sidebar border-r border-sidebar-border transition-all duration-300",
      collapsed ? "w-16" : "w-64"
    )}>
      {/* Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-sidebar-border">
        {!collapsed && (
          <div className="font-bold text-xl tracking-tight text-sidebar-foreground flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded flex items-center justify-center text-primary-foreground">
              S
            </div>
            SAP Hub
          </div>
        )}
        {collapsed && (
           <div className="w-8 h-8 mx-auto bg-primary rounded flex items-center justify-center text-primary-foreground font-bold">
             S
           </div>
        )}
        <Button 
          variant="ghost" 
          size="icon" 
          className="text-sidebar-foreground hover:bg-sidebar-accent"
          onClick={() => setCollapsed(!collapsed)}
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </Button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 flex flex-col gap-1 overflow-y-auto px-2">
        {navItems.map((item) => {
          const active = location === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <div className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-md cursor-pointer transition-colors relative group",
                active 
                  ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium" 
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
              )}>
                <item.icon size={20} className={cn(active ? "text-primary" : "")} />
                {!collapsed && <span>{item.label}</span>}
                
                {item.badge > 0 && !collapsed && (
                  <span className="ml-auto bg-destructive text-destructive-foreground text-xs font-bold px-2 py-0.5 rounded-full">
                    {item.badge}
                  </span>
                )}
                {item.badge > 0 && collapsed && (
                  <span className="absolute top-2 right-2 w-2 h-2 bg-destructive rounded-full" />
                )}
                
                {collapsed && (
                  <div className="absolute left-full ml-2 px-2 py-1 bg-popover text-popover-foreground text-sm rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible whitespace-nowrap z-50 pointer-events-none">
                    {item.label}
                  </div>
                )}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-sidebar-border">
        <div className={cn("flex items-center gap-3", collapsed ? "justify-center" : "")}>
          <div className="w-9 h-9 rounded-full bg-secondary text-secondary-foreground flex items-center justify-center flex-shrink-0 font-bold">
            JD
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0 overflow-hidden">
              <p className="text-sm font-medium text-sidebar-foreground truncate">João Diretor</p>
              <p className="text-xs text-sidebar-foreground/60 truncate">Operações</p>
            </div>
          )}
        </div>
        
        <div className={cn("mt-4 flex gap-1", collapsed ? "flex-col" : "")}>
          <Button 
            variant="ghost" 
            size={collapsed ? "icon" : "sm"} 
            className="flex-1 text-sidebar-foreground hover:bg-sidebar-accent"
            onClick={toggleTheme}
            title="Alternar Tema"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            {!collapsed && <span className="ml-2">Tema</span>}
          </Button>
          <Button 
            variant="ghost" 
            size={collapsed ? "icon" : "sm"} 
            className="flex-1 text-sidebar-foreground hover:bg-sidebar-accent"
            title="Sair"
          >
            <LogOut size={18} />
            {!collapsed && <span className="ml-2">Sair</span>}
          </Button>
        </div>
      </div>
    </div>
  );
}
