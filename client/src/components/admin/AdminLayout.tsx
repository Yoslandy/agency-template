/**
 * ADMIN LAYOUT
 * ============
 * Protected layout wrapper for admin dashboard pages.
 * Includes sidebar navigation and user role display.
 * 
 * To customize: Update sidebar links, logo, and brand name.
 */
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { LayoutDashboard, Package, MessageSquare, LogOut, Loader2, Sparkles, UserCircle, Users, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

interface AdminLayoutProps {
  children: React.ReactNode;
  requiredRole?: string[];
}

export function AdminLayout({ children, requiredRole }: AdminLayoutProps) {
  const [location] = useLocation();
  const { user, isLoading, logoutMutation } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    window.location.href = "/admin/login";
    return null;
  }

  const hasAccess = !requiredRole || requiredRole.includes(user.role);

  const links = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/products", label: "Products", icon: Package },
    { href: "/admin/contacts", label: "Inquiries", icon: MessageSquare },
    { href: "/admin/users", label: "Users", icon: Users },
    { href: "/admin/settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-muted/20 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-card border-r border-border flex flex-col admin-glass z-20">
        <div className="h-16 flex items-center px-6 border-b border-border">
          <Link href="/" className="flex items-center gap-2">
            {/* To customize: Replace with client logo */}
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Sparkles className="text-white w-4 h-4" />
            </div>
            <span className="font-display font-bold text-lg">Agency Admin</span>
          </Link>
        </div>

        <div className="flex-1 py-6 px-4 space-y-1">
          {links.map((link) => {
            const active = location === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
                data-testid={`nav-${link.label.toLowerCase()}`}
              >
                <link.icon className={`w-4 h-4 ${active ? "text-primary" : ""}`} />
                {link.label}
              </Link>
            );
          })}
        </div>

        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-3 px-3 py-3 mb-4 rounded-xl bg-muted/50">
            <UserCircle className="w-8 h-8 text-muted-foreground" />
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-semibold truncate">{user.username}</p>
              <p className="text-xs text-muted-foreground capitalize">{user.role}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            className="w-full justify-start text-muted-foreground"
            onClick={() => logoutMutation.mutate()}
            disabled={logoutMutation.isPending}
            data-testid="button-logout"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-h-screen overflow-hidden">
        <header className="h-16 flex items-center justify-between gap-4 px-8 border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
          <h2 className="font-display font-semibold text-lg">
            {links.find(l => l.href === location)?.label || "Dashboard"}
          </h2>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <span className="px-3 py-1 bg-primary/10 text-primary text-xs font-semibold rounded-full uppercase tracking-wider">
              {user.role}
            </span>
          </div>
        </header>
        <div className="flex-1 p-8 overflow-y-auto">
          {hasAccess ? children : (
            <div className="flex flex-col items-center justify-center h-64 text-center">
              <h2 className="text-xl font-bold mb-2">Access Restricted</h2>
              <p className="text-muted-foreground">You don't have permission to view this page.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
