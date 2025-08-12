import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, Heart, Download, CreditCard, Settings, 
  Users, Package, Upload, BarChart3
} from "lucide-react";

interface SidebarProps {
  className?: string;
}

export default function Sidebar({ className }: SidebarProps) {
  const [location] = useLocation();
  const { isAdmin } = useAuth();

  const customerNavItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
    { icon: Heart, label: "My Lifestyle Products", href: "/dashboard/lifestyle-products" },
    { icon: Download, label: "My Digital Products", href: "/dashboard/digital-products" },
    { icon: CreditCard, label: "Transactions", href: "/dashboard/transactions" },
    { icon: Settings, label: "Account Settings", href: "/dashboard/settings" },
  ];

  const adminNavItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/admin" },
    { icon: Users, label: "Users", href: "/admin/users" },
    { icon: CreditCard, label: "Transactions", href: "/admin/transactions" },
    { icon: Package, label: "Products", href: "/admin/products" },
    { icon: Upload, label: "Upload New Product", href: "/admin/upload-product" },
  ];

  const navItems = isAdmin ? adminNavItems : customerNavItems;

  return (
    <div className={cn("w-64 bg-white shadow-sm border-r border-gray-200", className)}>
      <div className="p-6">
        <Link href="/">
          <h2 className="text-xl font-bold text-primary cursor-pointer">
            {isAdmin ? "Admin Panel" : "LifeGuard Pro"}
          </h2>
        </Link>
      </div>
      <nav className="mt-6">
        {navItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <a className={cn(
                "flex items-center px-6 py-3 text-sm font-medium transition-colors",
                isActive
                  ? "text-text bg-blue-50 border-r-2 border-primary"
                  : "text-neutral hover:text-text hover:bg-gray-50"
              )}>
                <item.icon className="w-5 h-5 mr-3" />
                {item.label}
              </a>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
