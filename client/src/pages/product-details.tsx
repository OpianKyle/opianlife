import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Check, ArrowLeft, Shield, Heart, Phone, Users } from "lucide-react";
import type { LifestyleProduct, DigitalProduct } from "@shared/schema";

export default function ProductDetails() {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  
  // Try to fetch as lifestyle product first
  const { data: lifestyleProduct, isLoading: loadingLifestyle, error: lifestyleError } = useQuery<LifestyleProduct>({
    queryKey: ['/api/lifestyle-products', id],
    retry: false,
  });

  // If lifestyle product fails, try digital product
  const { data: digitalProduct, isLoading: loadingDigital, error: digitalError } = useQuery<DigitalProduct>({
    queryKey: ['/api/digital-products', id],
    enabled: !!lifestyleError,
    retry: false,
  });

  const isLoading = loadingLifestyle || loadingDigital;
  const product = lifestyleProduct || digitalProduct;
  const isLifestyleProduct = !!lifestyleProduct;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="space-y-6">
              <Skeleton className="h-8 w-24" />
              <Skeleton className="h-12 w-3/4" />
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
            <div>
              <Skeleton className="h-96 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-text mb-4">Product Not Found</h1>
            <p className="text-neutral mb-8">The product you're looking for doesn't exist.</p>
            <Link href="/">
              <Button>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Home
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Link href="/">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Products
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <Badge variant="secondary" className="mb-4">
                {isLifestyleProduct ? 'Lifestyle Protection' : (digitalProduct as DigitalProduct).category}
              </Badge>
              <h1 className="text-4xl font-bold text-text mb-4">{product.name}</h1>
              <div className="flex items-baseline space-x-2 mb-6">
                <span className="text-4xl font-bold text-text">
                  R{product.price}
                </span>
                <span className="text-lg text-neutral">
                  {isLifestyleProduct ? '/month' : 'one-time'}
                </span>
              </div>
              {isLifestyleProduct && (
                <p className="text-sm text-neutral">
                  Activation Points: {(lifestyleProduct as LifestyleProduct).activationPoints.toLocaleString()}
                </p>
              )}
            </div>

            <div>
              <p className="text-lg text-neutral leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Features for Lifestyle Products */}
            {isLifestyleProduct && (
              <div>
                <h3 className="text-lg font-semibold text-text mb-4">What's Included</h3>
                <div className="space-y-3">
                  {(lifestyleProduct as LifestyleProduct).features.map((feature, index) => (
                    <div key={index} className="flex items-start space-x-3">
                      <Check className="text-green-500 w-5 h-5 mt-0.5 flex-shrink-0" />
                      <span className="text-neutral">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Coverage Details for Lifestyle Products */}
            {isLifestyleProduct && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-text">Coverage Details</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {(lifestyleProduct as LifestyleProduct).funeralCover && (
                    <Card>
                      <CardContent className="p-4">
                        <div className="flex items-center space-x-3">
                          <Heart className="text-primary w-5 h-5" />
                          <div>
                            <p className="text-sm font-medium text-text">Funeral Cover</p>
                            <p className="text-sm text-neutral">R{(lifestyleProduct as LifestyleProduct).funeralCover}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                  
                  {(lifestyleProduct as LifestyleProduct).accidentalDeathCover && (
                    <Card>
                      <CardContent className="p-4">
                        <div className="flex items-center space-x-3">
                          <Shield className="text-primary w-5 h-5" />
                          <div>
                            <p className="text-sm font-medium text-text">Accidental Death</p>
                            <p className="text-sm text-neutral">R{(lifestyleProduct as LifestyleProduct).accidentalDeathCover}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                  
                  {(lifestyleProduct as LifestyleProduct).familyIncomeBenefit && (
                    <Card>
                      <CardContent className="p-4">
                        <div className="flex items-center space-x-3">
                          <Users className="text-primary w-5 h-5" />
                          <div>
                            <p className="text-sm font-medium text-text">Family Income Benefit</p>
                            <p className="text-sm text-neutral">
                              R{(lifestyleProduct as LifestyleProduct).familyIncomeBenefit} x{(lifestyleProduct as LifestyleProduct).familyIncomeMonths}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                  
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center space-x-3">
                        <Phone className="text-primary w-5 h-5" />
                        <div>
                          <p className="text-sm font-medium text-text">24/7 Support</p>
                          <p className="text-sm text-neutral">Always available</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            )}

            {/* Action Button */}
            <div className="pt-6">
              {isAuthenticated ? (
                <Link href={isLifestyleProduct ? `/subscribe/${id}` : `/checkout/${id}`}>
                  <Button size="lg" className="w-full">
                    {isLifestyleProduct ? 'Subscribe Now' : 'Buy Now'}
                  </Button>
                </Link>
              ) : (
                <Link href="/login">
                  <Button size="lg" className="w-full">
                    Login to {isLifestyleProduct ? 'Subscribe' : 'Purchase'}
                  </Button>
                </Link>
              )}
            </div>
          </div>

          {/* Product Image/Visual */}
          <div className="flex items-center justify-center">
            {isLifestyleProduct ? (
              <Card className="w-full">
                <CardHeader>
                  <CardTitle className="text-center">Premium Protection</CardTitle>
                </CardHeader>
                <CardContent className="p-8">
                  <div className="text-center space-y-6">
                    <div className="w-32 h-32 mx-auto bg-primary/10 rounded-full flex items-center justify-center">
                      <Shield className="w-16 h-16 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-text mb-2">Comprehensive Coverage</h3>
                      <p className="text-neutral">
                        Protection that adapts to your lifestyle with emergency services, 
                        legal assistance, and financial benefits when you need them most.
                      </p>
                    </div>
                    <div className="space-y-4">
                      <div className="flex items-center justify-center space-x-4 text-sm text-neutral">
                        <div className="flex items-center space-x-2">
                          <Check className="w-4 h-4 text-green-500" />
                          <span>Instant Activation</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Check className="w-4 h-4 text-green-500" />
                          <span>24/7 Support</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="w-full">
                {(digitalProduct as DigitalProduct).imageUrl ? (
                  <img 
                    src={(digitalProduct as DigitalProduct).imageUrl}
                    alt={product.name}
                    className="w-full h-96 object-cover rounded-lg shadow-lg"
                  />
                ) : (
                  <Card className="w-full h-96">
                    <CardContent className="p-8 h-full flex items-center justify-center">
                      <div className="text-center">
                        <div className="w-24 h-24 mx-auto bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                          <svg className="w-12 h-12 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                          </svg>
                        </div>
                        <h3 className="text-lg font-semibold text-text">Digital Product</h3>
                        <p className="text-neutral">Ready for instant download</p>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
