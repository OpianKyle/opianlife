import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";

export default function Navbar() {
  const [location] = useLocation();
  const { user, logout, isAuthenticated } = useAuth();

  const isActive = (path: string) => location === path;

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Link href="/">
                <h1 className="text-2xl font-bold text-primary cursor-pointer">LifeGuard Pro</h1>
              </Link>
            </div>
            <nav className="hidden md:ml-6 md:flex md:space-x-8">
              <Link href="/">
                <a className={`px-3 py-2 text-sm font-medium ${
                  isActive('/') ? 'text-text' : 'text-neutral hover:text-text'
                }`}>
                  Home
                </a>
              </Link>
              <Link href="/#lifestyle-products">
                <a className="text-neutral hover:text-text px-3 py-2 text-sm font-medium">
                  Lifestyle Products
                </a>
              </Link>
              <Link href="/#digital-products">
                <a className="text-neutral hover:text-text px-3 py-2 text-sm font-medium">
                  Digital Products
                </a>
              </Link>
            </nav>
          </div>
          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                <Link href={user?.role === 'admin' ? '/admin' : '/dashboard'}>
                  <Button variant="ghost" size="sm">
                    Dashboard
                  </Button>
                </Link>
                <Button variant="ghost" size="sm" onClick={logout}>
                  Sign Out
                </Button>
              </>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="ghost" size="sm">
                    Sign In
                  </Button>
                </Link>
                <Link href="/signup">
                  <Button size="sm">
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
