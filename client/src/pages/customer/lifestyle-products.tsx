import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar, CreditCard } from "lucide-react";
import type { Subscription, LifestyleProduct } from "@shared/schema";

export default function CustomerLifestyleProducts() {
  const { data: subscriptions, isLoading } = useQuery<(Subscription & { lifestyleProduct: LifestyleProduct })[]>({
    queryKey: ['/api/customer/subscriptions'],
  });

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 overflow-y-auto">
        <div className="p-8">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-text">My Lifestyle Products</h1>
            <p className="text-neutral">Manage your active subscriptions and coverage</p>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 3 }).map((_, i) => (
                <Card key={i}>
                  <CardHeader>
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-10 w-full" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : subscriptions?.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <div className="text-neutral mb-4">
                  <Calendar className="w-12 h-12 mx-auto mb-4" />
                  <p className="text-lg">No active subscriptions</p>
                  <p className="text-sm">Browse our lifestyle protection plans to get started</p>
                </div>
                <Button>Browse Plans</Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {subscriptions?.map((subscription) => (
                <Card key={subscription.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">
                        {subscription.lifestyleProduct.name}
                      </CardTitle>
                      <Badge 
                        variant={subscription.status === 'active' ? 'default' : 'secondary'}
                      >
                        {subscription.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-neutral">
                      R{subscription.lifestyleProduct.price}/month
                    </p>
                  </CardHeader>
                  
                  <CardContent className="space-y-4">
                    <div className="flex items-center text-sm text-neutral">
                      <Calendar className="w-4 h-4 mr-2" />
                      <span>
                        Next billing: {new Date(subscription.nextBillingDate).toLocaleDateString()}
                      </span>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-text mb-2">Coverage includes:</p>
                      <ul className="text-sm text-neutral space-y-1">
                        {subscription.lifestyleProduct.features.slice(0, 3).map((feature, index) => (
                          <li key={index}>• {feature}</li>
                        ))}
                        {subscription.lifestyleProduct.features.length > 3 && (
                          <li>• +{subscription.lifestyleProduct.features.length - 3} more</li>
                        )}
                      </ul>
                    </div>

                    {subscription.status === 'active' ? (
                      <Button variant="outline" size="sm" className="w-full">
                        Manage Subscription
                      </Button>
                    ) : (
                      <Button size="sm" className="w-full">
                        <CreditCard className="w-4 h-4 mr-2" />
                        Pay Now
                      </Button>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
