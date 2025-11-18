import { Link, Outlet, useLocation } from 'react-router-dom';
import { MessageSquare, FolderTree, Clock, Terminal, Settings, Zap } from 'lucide-react';
import { cn } from '../lib/utils';

export function Layout() {
  const location = useLocation();

  const navItems = [
    { path: '/', icon: MessageSquare, label: 'Chat' },
    { path: '/workspace', icon: FolderTree, label: 'Workspace' },
    { path: '/checkpoints', icon: Clock, label: 'Checkpoints' },
    { path: '/logs', icon: Terminal, label: 'Logs' },
    { path: '/settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <div className="flex h-screen bg-background">
      <aside className="w-16 bg-secondary border-r border-border flex flex-col items-center py-4 space-y-4">
        <div className="mb-4">
          <Zap className="w-8 h-8 text-primary" />
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                'w-12 h-12 rounded-lg flex items-center justify-center transition-colors',
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              )}
              title={item.label}
            >
              <Icon className="w-5 h-5" />
            </Link>
          );
        })}
      </aside>
      <main className="flex-1 overflow-hidden">
        <Outlet />
      </main>
    </div>
  );
}
