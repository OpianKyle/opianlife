import { useQuery } from "@tanstack/react-query";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Sidebar from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Download, ShoppingBag } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import type { Purchase, DigitalProduct } from "@shared/schema";

export default function CustomerDigitalProducts() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: purchases, isLoading: loadingPurchases } = useQuery<(Purchase & { digitalProduct: DigitalProduct })[]>({
    queryKey: ['/api/customer/purchases'],
  });

  const { data: allProducts, isLoading: loadingProducts } = useQuery<DigitalProduct[]>({
    queryKey: ['/api/digital-products'],
  });

  const downloadMutation = useMutation({
    mutationFn: async (productId: string) => {
      const res = await apiRequest("GET", `/api/download/${productId}`);
      return res.json();
    },
    onSuccess: (data) => {
      // Create a temporary link to download the file
      const link = document.createElement('a');
      link.href = data.downloadUrl;
      link.download = data.fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast({
        title: "Download started",
        description: "Your file download has begun.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Download failed",
        description: error.message || "Unable to download file.",
        variant: "destructive",
      });
    },
  });

  const purchasedProductIds = purchases?.map(p => p.digitalProductId) || [];
  const categories = [...new Set(allProducts?.map(p => p.category) || [])];

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 overflow-y-auto">
        <div className="p-8">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-text">My Digital Products</h1>
            <p className="text-neutral">Download and manage your purchased digital products</p>
          </div>

          {/* Purchased Products */}
          <div className="mb-8">
            <h2 className="text-lg font-semibold text-text mb-4">Your Purchases</h2>
            
            {loadingPurchases ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Card key={i}>
                    <CardHeader>
                      <Skeleton className="h-32 w-full" />
                      <Skeleton className="h-6 w-3/4" />
                      <Skeleton className="h-4 w-1/2" />
                    </CardHeader>
                    <CardContent>
                      <Skeleton className="h-10 w-full" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : purchases?.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <div className="text-neutral mb-4">
                    <ShoppingBag className="w-12 h-12 mx-auto mb-4" />
                    <p className="text-lg">No purchases yet</p>
                    <p className="text-sm">Browse our digital products to get started</p>
                  </div>
                  <Button>Browse Products</Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {purchases?.map((purchase) => (
                  <Card key={purchase.id}>
                    <CardHeader>
                      {purchase.digitalProduct.imageUrl && (
                        <img 
                          src={purchase.digitalProduct.imageUrl}
                          alt={purchase.digitalProduct.name}
                          className="w-full h-32 object-cover rounded-lg mb-4"
                        />
                      )}
                      <CardTitle className="text-lg">
                        {purchase.digitalProduct.name}
                      </CardTitle>
                      <p className="text-sm text-neutral">
                        {purchase.digitalProduct.description}
                      </p>
                      <Badge variant="secondary" className="w-fit">
                        {purchase.digitalProduct.category}
                      </Badge>
                    </CardHeader>
                    
                    <CardContent>
                      <div className="space-y-2 mb-4">
                        <p className="text-xs text-neutral">
                          Purchased: {new Date(purchase.purchasedAt).toLocaleDateString()}
                        </p>
                        <p className="text-sm font-medium">R{purchase.amount}</p>
                      </div>
                      
                      <Button 
                        onClick={() => downloadMutation.mutate(purchase.digitalProductId)}
                        disabled={downloadMutation.isPending}
                        className="w-full"
                      >
                        <Download className="w-4 h-4 mr-2" />
                        {downloadMutation.isPending ? "Preparing..." : "Download"}
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Available Products */}
          <div>
            <h2 className="text-lg font-semibold text-text mb-4">Available Products</h2>
            
            {loadingProducts ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Card key={i}>
                    <CardHeader>
                      <Skeleton className="h-32 w-full" />
                      <Skeleton className="h-6 w-3/4" />
                      <Skeleton className="h-4 w-1/2" />
                    </CardHeader>
                    <CardContent>
                      <Skeleton className="h-10 w-full" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {allProducts?.filter(product => !purchasedProductIds.includes(product.id))
                  .map((product) => (
                    <Card key={product.id} className="opacity-75">
                      <CardHeader>
                        {product.imageUrl && (
                          <img 
                            src={product.imageUrl}
                            alt={product.name}
                            className="w-full h-32 object-cover rounded-lg mb-4"
                          />
                        )}
                        <CardTitle className="text-lg">{product.name}</CardTitle>
                        <p className="text-sm text-neutral">{product.description}</p>
                        <Badge variant="outline" className="w-fit">
                          {product.category}
                        </Badge>
                      </CardHeader>
                      
                      <CardContent>
                        <div className="flex items-center justify-between">
                          <span className="text-xl font-bold text-text">R{product.price}</span>
                          <Button>Buy Now</Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
