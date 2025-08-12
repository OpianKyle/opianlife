import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Sidebar from "@/components/layout/sidebar";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Heart, Package, Search, Edit, Trash2, Plus, Eye } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { Link } from "wouter";
import type { LifestyleProduct, DigitalProduct } from "@shared/schema";

export default function AdminProducts() {
  const { user: currentUser } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedLifestyleProduct, setSelectedLifestyleProduct] = useState<LifestyleProduct | null>(null);
  const [selectedDigitalProduct, setSelectedDigitalProduct] = useState<DigitalProduct | null>(null);

  const { data: lifestyleProducts, isLoading: loadingLifestyle } = useQuery<LifestyleProduct[]>({
    queryKey: ['/api/lifestyle-products'],
  });

  const { data: digitalProducts, isLoading: loadingDigital } = useQuery<DigitalProduct[]>({
    queryKey: ['/api/digital-products'],
  });

  const deleteProductMutation = useMutation({
    mutationFn: async ({ id, type }: { id: string; type: 'lifestyle' | 'digital' }) => {
      const endpoint = type === 'lifestyle' 
        ? `/api/admin/lifestyle-products/${id}` 
        : `/api/admin/digital-products/${id}`;
      await apiRequest("DELETE", endpoint);
    },
    onSuccess: (_, variables) => {
      toast({
        title: "Product deleted",
        description: "Product has been removed successfully.",
      });
      if (variables.type === 'lifestyle') {
        queryClient.invalidateQueries({ queryKey: ['/api/lifestyle-products'] });
      } else {
        queryClient.invalidateQueries({ queryKey: ['/api/digital-products'] });
      }
    },
    onError: (error: any) => {
      toast({
        title: "Delete failed",
        description: error.message || "Failed to delete product.",
        variant: "destructive",
      });
    },
  });

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-text mb-2">Access Denied</h1>
          <p className="text-neutral">You don't have permission to access this page.</p>
        </div>
      </div>
    );
  }

  const filteredLifestyleProducts = lifestyleProducts?.filter(product =>
    searchTerm === "" || 
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.description.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const filteredDigitalProducts = digitalProducts?.filter(product =>
    searchTerm === "" || 
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.category.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const handleDeleteProduct = async (id: string, type: 'lifestyle' | 'digital') => {
    if (window.confirm(`Are you sure you want to delete this ${type} product? This action cannot be undone.`)) {
      await deleteProductMutation.mutateAsync({ id, type });
    }
  };

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 overflow-y-auto">
        <div className="p-8">
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-text">Product Management</h1>
                <p className="text-neutral">Manage lifestyle and digital products</p>
              </div>
              <Link href="/admin/upload-product">
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Product
                </Button>
              </Link>
            </div>
          </div>

          {/* Search */}
          <Card className="mb-6">
            <CardContent className="p-6">
              <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral w-4 h-4" />
                <Input
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </CardContent>
          </Card>

          <Tabs defaultValue="lifestyle" className="space-y-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="lifestyle" className="flex items-center space-x-2">
                <Heart className="w-4 h-4" />
                <span>Lifestyle Products ({filteredLifestyleProducts.length})</span>
              </TabsTrigger>
              <TabsTrigger value="digital" className="flex items-center space-x-2">
                <Package className="w-4 h-4" />
                <span>Digital Products ({filteredDigitalProducts.length})</span>
              </TabsTrigger>
            </TabsList>

            {/* Lifestyle Products */}
            <TabsContent value="lifestyle">
              <Card>
                <CardHeader>
                  <CardTitle>Lifestyle Protection Plans</CardTitle>
                </CardHeader>
                <CardContent>
                  {loadingLifestyle ? (
                    <div className="space-y-4">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <div key={i} className="flex items-center space-x-4">
                          <Skeleton className="h-4 w-48" />
                          <Skeleton className="h-4 w-20" />
                          <Skeleton className="h-4 w-24" />
                          <Skeleton className="h-8 w-32" />
                        </div>
                      ))}
                    </div>
                  ) : filteredLifestyleProducts.length === 0 ? (
                    <div className="text-center py-12">
                      <Heart className="w-12 h-12 mx-auto text-neutral mb-4" />
                      <p className="text-lg text-neutral">No lifestyle products found</p>
                      <p className="text-sm text-neutral">
                        {searchTerm ? "Try adjusting your search" : "Create your first lifestyle product"}
                      </p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Product</TableHead>
                            <TableHead>Price</TableHead>
                            <TableHead>Activation Points</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filteredLifestyleProducts.map((product) => (
                            <TableRow key={product.id}>
                              <TableCell>
                                <div>
                                  <div className="font-medium text-text">{product.name}</div>
                                  <div className="text-sm text-neutral truncate max-w-xs">
                                    {product.description}
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell className="font-medium">
                                R{product.price}/month
                              </TableCell>
                              <TableCell>
                                {product.activationPoints.toLocaleString()}
                              </TableCell>
                              <TableCell>
                                <Badge variant={product.isActive ? "default" : "secondary"}>
                                  {product.isActive ? "Active" : "Inactive"}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <div className="flex space-x-2">
                                  <Dialog>
                                    <DialogTrigger asChild>
                                      <Button 
                                        variant="ghost" 
                                        size="sm"
                                        onClick={() => setSelectedLifestyleProduct(product)}
                                      >
                                        <Eye className="w-4 h-4" />
                                      </Button>
                                    </DialogTrigger>
                                    <DialogContent className="max-w-2xl">
                                      <DialogHeader>
                                        <DialogTitle>Lifestyle Product Details</DialogTitle>
                                      </DialogHeader>
                                      {selectedLifestyleProduct && (
                                        <div className="space-y-4">
                                          <div>
                                            <h3 className="font-semibold text-text">{selectedLifestyleProduct.name}</h3>
                                            <p className="text-neutral">{selectedLifestyleProduct.description}</p>
                                          </div>
                                          
                                          <div className="grid grid-cols-2 gap-4">
                                            <div>
                                              <label className="text-sm font-medium text-neutral">Price</label>
                                              <p className="text-text">R{selectedLifestyleProduct.price}/month</p>
                                            </div>
                                            <div>
                                              <label className="text-sm font-medium text-neutral">Activation Points</label>
                                              <p className="text-text">{selectedLifestyleProduct.activationPoints.toLocaleString()}</p>
                                            </div>
                                            {selectedLifestyleProduct.funeralCover && (
                                              <div>
                                                <label className="text-sm font-medium text-neutral">Funeral Cover</label>
                                                <p className="text-text">R{selectedLifestyleProduct.funeralCover}</p>
                                              </div>
                                            )}
                                            {selectedLifestyleProduct.accidentalDeathCover && (
                                              <div>
                                                <label className="text-sm font-medium text-neutral">Accidental Death Cover</label>
                                                <p className="text-text">R{selectedLifestyleProduct.accidentalDeathCover}</p>
                                              </div>
                                            )}
                                          </div>
                                          
                                          <div>
                                            <label className="text-sm font-medium text-neutral">Features</label>
                                            <ul className="text-sm text-neutral mt-1 space-y-1">
                                              {selectedLifestyleProduct.features.map((feature, index) => (
                                                <li key={index}>• {feature}</li>
                                              ))}
                                            </ul>
                                          </div>
                                        </div>
                                      )}
                                    </DialogContent>
                                  </Dialog>
                                  
                                  <Button variant="ghost" size="sm">
                                    <Edit className="w-4 h-4" />
                                  </Button>
                                  
                                  <Button 
                                    variant="ghost" 
                                    size="sm"
                                    className="text-red-600 hover:text-red-700"
                                    onClick={() => handleDeleteProduct(product.id, 'lifestyle')}
                                    disabled={deleteProductMutation.isPending}
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Digital Products */}
            <TabsContent value="digital">
              <Card>
                <CardHeader>
                  <CardTitle>Digital Products</CardTitle>
                </CardHeader>
                <CardContent>
                  {loadingDigital ? (
                    <div className="space-y-4">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <div key={i} className="flex items-center space-x-4">
                          <Skeleton className="h-16 w-16" />
                          <div className="flex-1 space-y-2">
                            <Skeleton className="h-4 w-48" />
                            <Skeleton className="h-3 w-32" />
                          </div>
                          <Skeleton className="h-4 w-20" />
                          <Skeleton className="h-8 w-32" />
                        </div>
                      ))}
                    </div>
                  ) : filteredDigitalProducts.length === 0 ? (
                    <div className="text-center py-12">
                      <Package className="w-12 h-12 mx-auto text-neutral mb-4" />
                      <p className="text-lg text-neutral">No digital products found</p>
                      <p className="text-sm text-neutral">
                        {searchTerm ? "Try adjusting your search" : "Upload your first digital product"}
                      </p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Product</TableHead>
                            <TableHead>Category</TableHead>
                            <TableHead>Price</TableHead>
                            <TableHead>File Size</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filteredDigitalProducts.map((product) => (
                            <TableRow key={product.id}>
                              <TableCell>
                                <div className="flex items-center space-x-3">
                                  {product.imageUrl ? (
                                    <img 
                                      src={product.imageUrl}
                                      alt={product.name}
                                      className="w-12 h-12 object-cover rounded"
                                    />
                                  ) : (
                                    <div className="w-12 h-12 bg-gray-200 rounded flex items-center justify-center">
                                      <Package className="w-6 h-6 text-gray-400" />
                                    </div>
                                  )}
                                  <div>
                                    <div className="font-medium text-text">{product.name}</div>
                                    <div className="text-sm text-neutral truncate max-w-xs">
                                      {product.description}
                                    </div>
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell>
                                <Badge variant="outline">{product.category}</Badge>
                              </TableCell>
                              <TableCell className="font-medium">
                                R{product.price}
                              </TableCell>
                              <TableCell className="text-sm text-neutral">
                                {product.fileSize 
                                  ? `${(product.fileSize / 1024 / 1024).toFixed(1)} MB`
                                  : "—"
                                }
                              </TableCell>
                              <TableCell>
                                <Badge variant={product.isActive ? "default" : "secondary"}>
                                  {product.isActive ? "Active" : "Inactive"}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <div className="flex space-x-2">
                                  <Dialog>
                                    <DialogTrigger asChild>
                                      <Button 
                                        variant="ghost" 
                                        size="sm"
                                        onClick={() => setSelectedDigitalProduct(product)}
                                      >
                                        <Eye className="w-4 h-4" />
                                      </Button>
                                    </DialogTrigger>
                                    <DialogContent className="max-w-md">
                                      <DialogHeader>
                                        <DialogTitle>Digital Product Details</DialogTitle>
                                      </DialogHeader>
                                      {selectedDigitalProduct && (
                                        <div className="space-y-4">
                                          {selectedDigitalProduct.imageUrl && (
                                            <img 
                                              src={selectedDigitalProduct.imageUrl}
                                              alt={selectedDigitalProduct.name}
                                              className="w-full h-32 object-cover rounded"
                                            />
                                          )}
                                          <div>
                                            <h3 className="font-semibold text-text">{selectedDigitalProduct.name}</h3>
                                            <p className="text-neutral">{selectedDigitalProduct.description}</p>
                                          </div>
                                          
                                          <div className="grid grid-cols-2 gap-4">
                                            <div>
                                              <label className="text-sm font-medium text-neutral">Category</label>
                                              <p className="text-text">{selectedDigitalProduct.category}</p>
                                            </div>
                                            <div>
                                              <label className="text-sm font-medium text-neutral">Price</label>
                                              <p className="text-text">R{selectedDigitalProduct.price}</p>
                                            </div>
                                            <div>
                                              <label className="text-sm font-medium text-neutral">File Name</label>
                                              <p className="text-text text-xs">{selectedDigitalProduct.fileName}</p>
                                            </div>
                                            <div>
                                              <label className="text-sm font-medium text-neutral">File Size</label>
                                              <p className="text-text">
                                                {selectedDigitalProduct.fileSize 
                                                  ? `${(selectedDigitalProduct.fileSize / 1024 / 1024).toFixed(1)} MB`
                                                  : "Unknown"
                                                }
                                              </p>
                                            </div>
                                          </div>
                                        </div>
                                      )}
                                    </DialogContent>
                                  </Dialog>
                                  
                                  <Button variant="ghost" size="sm">
                                    <Edit className="w-4 h-4" />
                                  </Button>
                                  
                                  <Button 
                                    variant="ghost" 
                                    size="sm"
                                    className="text-red-600 hover:text-red-700"
                                    onClick={() => handleDeleteProduct(product.id, 'digital')}
                                    disabled={deleteProductMutation.isPending}
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
