import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import Sidebar from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, CreditCard, TrendingUp, Activity } from "lucide-react";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import type { User, Transaction } from "@shared/schema";

interface AdminStats {
  totalUsers: number;
  activeSubscriptions: number;
  totalRevenue: string;
}

export default function AdminDashboard() {
  const { user } = useAuth();

  const { data: stats, isLoading: loadingStats } = useQuery<AdminStats>({
    queryKey: ['/api/admin/stats'],
  });

  const { data: recentUsers, isLoading: loadingUsers } = useQuery<User[]>({
    queryKey: ['/api/admin/users'],
    select: (users) => users.slice(0, 5), // Get only first 5 for dashboard
  });

  const { data: recentTransactions, isLoading: loadingTransactions } = useQuery<Transaction[]>({
    queryKey: ['/api/admin/transactions'],
    select: (transactions) => transactions.slice(0, 10), // Get only first 10 for dashboard
  });

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-text mb-2">Access Denied</h1>
          <p className="text-neutral">You don't have permission to access this page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 overflow-y-auto">
        <div className="p-8">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-text">Admin Dashboard</h1>
            <p className="text-neutral">Manage users, products, and transactions</p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-3 rounded-full bg-blue-100 mr-4">
                    <Users className="text-primary w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm text-neutral">Total Users</p>
                    <p className="text-2xl font-bold text-text">
                      {loadingStats ? <Skeleton className="h-8 w-12" /> : stats?.totalUsers || 0}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-3 rounded-full bg-green-100 mr-4">
                    <Activity className="text-green-600 w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm text-neutral">Active Subscriptions</p>
                    <p className="text-2xl font-bold text-text">
                      {loadingStats ? <Skeleton className="h-8 w-12" /> : stats?.activeSubscriptions || 0}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-3 rounded-full bg-yellow-100 mr-4">
                    <TrendingUp className="text-yellow-600 w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm text-neutral">Total Revenue</p>
                    <p className="text-2xl font-bold text-text">
                      {loadingStats ? <Skeleton className="h-8 w-16" /> : `R${stats?.totalRevenue || '0'}`}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-3 rounded-full bg-purple-100 mr-4">
                    <CreditCard className="text-purple-600 w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm text-neutral">This Month</p>
                    <p className="text-2xl font-bold text-text">
                      {loadingTransactions ? <Skeleton className="h-8 w-16" /> : 
                        `R${recentTransactions?.reduce((sum, t) => sum + parseFloat(t.amount), 0).toFixed(2) || '0'}`
                      }
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Users */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Users</CardTitle>
              </CardHeader>
              <CardContent>
                {loadingUsers ? (
                  <div className="space-y-4">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <div key={i} className="flex items-center space-x-4">
                        <Skeleton className="h-10 w-10 rounded-full" />
                        <div className="flex-1 space-y-2">
                          <Skeleton className="h-4 w-3/4" />
                          <Skeleton className="h-3 w-1/2" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {recentUsers?.map((user) => (
                      <div key={user.id} className="flex items-center">
                        <div className="h-10 w-10 rounded-full bg-primary text-white flex items-center justify-center text-sm font-medium mr-4">
                          {user.firstName?.[0] || user.username[0]}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-text">
                            {user.firstName && user.lastName ? `${user.firstName} ${user.lastName}` : user.username}
                          </p>
                          <p className="text-xs text-neutral">{user.email}</p>
                        </div>
                        <Badge 
                          variant={user.role === 'admin' ? 'default' : 'secondary'}
                          className="text-xs"
                        >
                          {user.role}
                        </Badge>
                      </div>
                    )) || (
                      <p className="text-neutral text-center py-4">No users found</p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Recent Transactions */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Transactions</CardTitle>
              </CardHeader>
              <CardContent>
                {loadingTransactions ? (
                  <div className="space-y-2">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <div key={i} className="flex justify-between items-center">
                        <div className="space-y-1">
                          <Skeleton className="h-4 w-32" />
                          <Skeleton className="h-3 w-20" />
                        </div>
                        <Skeleton className="h-6 w-16" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {recentTransactions?.map((transaction) => (
                      <div key={transaction.id} className="flex items-center justify-between">
                        <div className="flex-1">
                          <p className="text-sm font-medium text-text">
                            {transaction.description}
                          </p>
                          <p className="text-xs text-neutral">
                            {new Date(transaction.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-sm font-medium text-text">
                            R{transaction.amount}
                          </span>
                          <Badge 
                            variant={transaction.status === 'completed' ? 'default' : 'secondary'}
                            className="text-xs"
                          >
                            {transaction.status}
                          </Badge>
                        </div>
                      </div>
                    )) || (
                      <p className="text-neutral text-center py-4">No transactions found</p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
