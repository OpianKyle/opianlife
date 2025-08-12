import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import Sidebar from "@/components/layout/sidebar";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { ArrowLeft, Heart, Package, Upload } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { Link } from "wouter";
import { z } from "zod";

const lifestyleProductSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().min(1, "Description is required"),
  price: z.string().min(1, "Price is required").regex(/^\d+(\.\d{1,2})?$/, "Invalid price format"),
  activationPoints: z.string().min(1, "Activation points is required").regex(/^\d+$/, "Must be a number"),
  features: z.string().min(1, "Features are required"),
  funeralCover: z.string().optional(),
  accidentalDeathCover: z.string().optional(),
  familyIncomeBenefit: z.string().optional(),
  familyIncomeMonths: z.string().optional(),
});

const digitalProductSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().min(1, "Description is required"),
  category: z.string().min(1, "Category is required"),
  price: z.string().min(1, "Price is required").regex(/^\d+(\.\d{1,2})?$/, "Invalid price format"),
  imageUrl: z.string().url().optional().or(z.literal("")),
  fileUrl: z.string().url("File URL is required"),
  fileName: z.string().min(1, "File name is required"),
});

type LifestyleProductData = z.infer<typeof lifestyleProductSchema>;
type DigitalProductData = z.infer<typeof digitalProductSchema>;

export default function AdminUploadProduct() {
  const { user: currentUser } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState<'lifestyle' | 'digital'>('lifestyle');

  const lifestyleForm = useForm<LifestyleProductData>({
    resolver: zodResolver(lifestyleProductSchema),
    defaultValues: {
      name: "",
      description: "",
      price: "",
      activationPoints: "",
      features: "",
      funeralCover: "",
      accidentalDeathCover: "",
      familyIncomeBenefit: "",
      familyIncomeMonths: "",
    },
  });

  const digitalForm = useForm<DigitalProductData>({
    resolver: zodResolver(digitalProductSchema),
    defaultValues: {
      name: "",
      description: "",
      category: "",
      price: "",
      imageUrl: "",
      fileUrl: "",
      fileName: "",
    },
  });

  const createLifestyleProductMutation = useMutation({
    mutationFn: async (data: LifestyleProductData) => {
      const productData = {
        name: data.name,
        description: data.description,
        price: data.price,
        activationPoints: parseInt(data.activationPoints),
        features: data.features.split('\n').filter(f => f.trim() !== ''),
        funeralCover: data.funeralCover ? data.funeralCover : undefined,
        accidentalDeathCover: data.accidentalDeathCover ? data.accidentalDeathCover : undefined,
        familyIncomeBenefit: data.familyIncomeBenefit ? data.familyIncomeBenefit : undefined,
        familyIncomeMonths: data.familyIncomeMonths ? parseInt(data.familyIncomeMonths) : undefined,
        isActive: true,
      };
      
      const res = await apiRequest("POST", "/api/admin/lifestyle-products", productData);
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Lifestyle product created",
        description: "The lifestyle product has been created successfully.",
      });
      setLocation("/admin/products");
    },
    onError: (error: any) => {
      toast({
        title: "Creation failed",
        description: error.message || "Failed to create lifestyle product.",
        variant: "destructive",
      });
    },
  });

  const createDigitalProductMutation = useMutation({
    mutationFn: async (data: DigitalProductData) => {
      const productData = {
        name: data.name,
        description: data.description,
        category: data.category,
        price: data.price,
        imageUrl: data.imageUrl || undefined,
        fileUrl: data.fileUrl,
        fileName: data.fileName,
        isActive: true,
      };
      
      const res = await apiRequest("POST", "/api/admin/digital-products", productData);
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Digital product created",
        description: "The digital product has been created successfully.",
      });
      setLocation("/admin/products");
    },
    onError: (error: any) => {
      toast({
        title: "Creation failed",
        description: error.message || "Failed to create digital product.",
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

  const onSubmitLifestyle = async (data: LifestyleProductData) => {
    await createLifestyleProductMutation.mutateAsync(data);
  };

  const onSubmitDigital = async (data: DigitalProductData) => {
    await createDigitalProductMutation.mutateAsync(data);
  };

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 overflow-y-auto">
        <div className="p-8">
          <div className="mb-8">
            <Link href="/admin/products">
              <Button variant="ghost" size="sm" className="mb-4">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Products
              </Button>
            </Link>
            <h1 className="text-2xl font-bold text-text">Add New Product</h1>
            <p className="text-neutral">Create a new lifestyle plan or digital product</p>
          </div>

          <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'lifestyle' | 'digital')}>
            <TabsList className="grid w-full grid-cols-2 mb-8">
              <TabsTrigger value="lifestyle" className="flex items-center space-x-2">
                <Heart className="w-4 h-4" />
                <span>Lifestyle Product</span>
              </TabsTrigger>
              <TabsTrigger value="digital" className="flex items-center space-x-2">
                <Package className="w-4 h-4" />
                <span>Digital Product</span>
              </TabsTrigger>
            </TabsList>

            {/* Lifestyle Product Form */}
            <TabsContent value="lifestyle">
              <Card>
                <CardHeader>
                  <CardTitle>Create Lifestyle Protection Plan</CardTitle>
                </CardHeader>
                <CardContent>
                  <Form {...lifestyleForm}>
                    <form onSubmit={lifestyleForm.handleSubmit(onSubmitLifestyle)} className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                          control={lifestyleForm.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Product Name</FormLabel>
                              <FormControl>
                                <Input placeholder="e.g., PROSPER" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={lifestyleForm.control}
                          name="price"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Monthly Price (R)</FormLabel>
                              <FormControl>
                                <Input placeholder="550.00" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={lifestyleForm.control}
                          name="activationPoints"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Activation Points</FormLabel>
                              <FormControl>
                                <Input placeholder="7500" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={lifestyleForm.control}
                          name="funeralCover"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Funeral Cover (R) - Optional</FormLabel>
                              <FormControl>
                                <Input placeholder="10000" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={lifestyleForm.control}
                          name="accidentalDeathCover"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Accidental Death Cover (R) - Optional</FormLabel>
                              <FormControl>
                                <Input placeholder="20000" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={lifestyleForm.control}
                          name="familyIncomeBenefit"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Family Income Benefit (R) - Optional</FormLabel>
                              <FormControl>
                                <Input placeholder="5000" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={lifestyleForm.control}
                          name="familyIncomeMonths"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Family Income Months - Optional</FormLabel>
                              <FormControl>
                                <Input placeholder="6" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={lifestyleForm.control}
                        name="description"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Description</FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="Describe the protection plan..."
                                className="min-h-[100px]"
                                {...field} 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={lifestyleForm.control}
                        name="features"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Features (one per line)</FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="EMS Assist&#10;Legal Assist&#10;24/7 Nurse On-Call&#10;Funeral Cover&#10;Virtual GP Assistant"
                                className="min-h-[150px]"
                                {...field} 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <Button 
                        type="submit" 
                        size="lg"
                        disabled={createLifestyleProductMutation.isPending}
                        className="w-full"
                      >
                        {createLifestyleProductMutation.isPending ? "Creating..." : "Create Lifestyle Product"}
                      </Button>
                    </form>
                  </Form>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Digital Product Form */}
            <TabsContent value="digital">
              <Card>
                <CardHeader>
                  <CardTitle>Create Digital Product</CardTitle>
                </CardHeader>
                <CardContent>
                  <Form {...digitalForm}>
                    <form onSubmit={digitalForm.handleSubmit(onSubmitDigital)} className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                          control={digitalForm.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Product Name</FormLabel>
                              <FormControl>
                                <Input placeholder="Business Planning Templates" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={digitalForm.control}
                          name="category"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Category</FormLabel>
                              <FormControl>
                                <Input placeholder="Business Templates" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={digitalForm.control}
                          name="price"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Price (R)</FormLabel>
                              <FormControl>
                                <Input placeholder="299.00" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={digitalForm.control}
                          name="fileName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>File Name</FormLabel>
                              <FormControl>
                                <Input placeholder="business-templates.zip" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={digitalForm.control}
                        name="description"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Description</FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="Describe the digital product..."
                                className="min-h-[100px]"
                                {...field} 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={digitalForm.control}
                        name="fileUrl"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>File URL</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="https://your-bucket.s3.amazonaws.com/products/file.zip" 
                                {...field} 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={digitalForm.control}
                        name="imageUrl"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Image URL (Optional)</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="https://images.unsplash.com/photo-xyz" 
                                {...field} 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="bg-blue-50 p-4 rounded-lg">
                        <div className="flex items-start space-x-3">
                          <Upload className="text-blue-600 w-5 h-5 mt-0.5" />
                          <div>
                            <h4 className="font-medium text-text">File Upload Instructions</h4>
                            <p className="text-sm text-neutral mt-1">
                              Upload your files to a cloud storage service (AWS S3, Google Cloud Storage, etc.) 
                              and provide the direct download URL. Ensure the file is accessible and the URL 
                              doesn't expire.
                            </p>
                          </div>
                        </div>
                      </div>

                      <Button 
                        type="submit" 
                        size="lg"
                        disabled={createDigitalProductMutation.isPending}
                        className="w-full"
                      >
                        {createDigitalProductMutation.isPending ? "Creating..." : "Create Digital Product"}
                      </Button>
                    </form>
                  </Form>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
