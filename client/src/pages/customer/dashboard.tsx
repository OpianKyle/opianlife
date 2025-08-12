import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import Sidebar from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Heart, Download, AlertTriangle, Check } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import type { Subscription, Purchase, Transaction, LifestyleProduct, DigitalProduct } from "@shared/schema";

export default function CustomerDashboard() {
  const { user } = useAuth();

  const { data: subscriptions, isLoading: loadingSubscriptions } = useQuery<(Subscription & { lifestyleProduct: LifestyleProduct })[]>({
    queryKey: ['/api/customer/subscriptions'],
  });

  const { data: purchases, isLoading: loadingPurchases } = useQuery<(Purchase & { digitalProduct: DigitalProduct })[]>({
    queryKey: ['/api/customer/purchases'],
  });

  const { data: transactions, isLoading: loadingTransactions } = useQuery<Transaction[]>({
    queryKey: ['/api/customer/transactions'],
  });

  const activeSubscriptions = subscriptions?.filter(s => s.status === 'active') || [];
  const pendingPayments = transactions?.filter(t => t.status === 'pending') || [];

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 overflow-y-auto">
        <div className="p-8">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-text">
              Welcome back, {user?.firstName || user?.username}
            </h1>
            <p className="text-neutral">Here's an overview of your account</p>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-3 rounded-full bg-blue-100 mr-4">
                    <Heart className="text-primary w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm text-neutral">Active Subscriptions</p>
                    <p className="text-2xl font-bold text-text">
                      {loadingSubscriptions ? <Skeleton className="h-8 w-8" /> : activeSubscriptions.length}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-3 rounded-full bg-green-100 mr-4">
                    <Download className="text-green-600 w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm text-neutral">Digital Products</p>
                    <p className="text-2xl font-bold text-text">
                      {loadingPurchases ? <Skeleton className="h-8 w-8" /> : purchases?.length || 0}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-3 rounded-full bg-yellow-100 mr-4">
                    <AlertTriangle className="text-yellow-600 w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm text-neutral">Pending Payments</p>
                    <p className="text-2xl font-bold text-text">
                      {loadingTransactions ? <Skeleton className="h-8 w-8" /> : pendingPayments.length}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              {loadingTransactions ? (
                <div className="space-y-4">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="flex items-center space-x-4">
                      <Skeleton className="h-10 w-10 rounded-full" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-3 w-1/2" />
                      </div>
                      <Skeleton className="h-4 w-16" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {transactions?.slice(0, 5).map((transaction) => (
                    <div key={transaction.id} className="flex items-center">
                      <div className="p-2 rounded-full bg-green-100 mr-4">
                        <Check className="text-green-600 text-sm w-4 h-4" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-text">{transaction.description}</p>
                        <p className="text-xs text-neutral">
                          {new Date(transaction.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-green-600 text-sm font-medium">
                          R{transaction.amount}
                        </span>
                        <Badge 
                          variant={transaction.status === 'completed' ? 'default' : 'secondary'}
                        >
                          {transaction.status}
                        </Badge>
                      </div>
                    </div>
                  )) || (
                    <p className="text-neutral text-center py-8">No recent activity</p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
