import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Check, Shield, Heart, Phone } from "lucide-react";
import { Link } from "wouter";
import type { LifestyleProduct } from "@shared/schema";

if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  throw new Error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY');
}

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

function SubscribeForm({ product }: { product: LifestyleProduct }) {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/dashboard/lifestyle-products`,
      },
    });

    if (error) {
      toast({
        title: "Subscription Failed",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Subscription Successful",
        description: "Welcome to your new protection plan! Your coverage is now active.",
      });
      setLocation("/dashboard/lifestyle-products");
    }

    setIsProcessing(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PaymentElement />
      <Button 
        type="submit" 
        disabled={!stripe || isProcessing} 
        size="lg" 
        className="w-full"
      >
        {isProcessing ? "Processing..." : `Subscribe for R${product.price}/month`}
      </Button>
    </form>
  );
}

export default function Subscribe() {
  const { productId } = useParams();
  const { isAuthenticated, user } = useAuth();
  const [, setLocation] = useLocation();
  const [clientSecret, setClientSecret] = useState("");

  // Redirect if not authenticated
  if (!isAuthenticated) {
    setLocation("/login");
    return null;
  }

  const { data: product, isLoading: loadingProduct } = useQuery<LifestyleProduct>({
    queryKey: ['/api/lifestyle-products', productId],
  });

  const createSubscriptionMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/create-subscription", { lifestyleProductId: productId });
      return res.json();
    },
    onSuccess: (data) => {
      setClientSecret(data.clientSecret);
    },
  });

  useEffect(() => {
    if (product && !clientSecret) {
      createSubscriptionMutation.mutate();
    }
  }, [product]);

  if (loadingProduct) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="max-w-4xl w-full mx-4">
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-48" />
            </CardHeader>
            <CardContent className="space-y-4">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-12 w-full" />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-text mb-4">Product Not Found</h1>
          <p className="text-neutral mb-8">The protection plan you're trying to subscribe to doesn't exist.</p>
          <Link href="/dashboard">
            <Button>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  if (!clientSecret) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-neutral">Preparing subscription...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <Link href={`/products/${productId}`}>
            <Button variant="ghost" size="sm" className="mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Product
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-text">Subscribe to {product.name}</h1>
          <p className="text-neutral mt-2">Start your comprehensive lifestyle protection today</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Plan Details */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-2xl">{product.name}</CardTitle>
                  <Badge className="bg-primary text-white">Monthly Plan</Badge>
                </div>
                <div className="flex items-baseline space-x-2">
                  <span className="text-4xl font-bold text-text">R{product.price}</span>
                  <span className="text-lg text-neutral">/month</span>
                </div>
                <p className="text-sm text-neutral">
                  Activation Points: {product.activationPoints.toLocaleString()}
                </p>
              </CardHeader>
              <CardContent>
                <p className="text-neutral mb-6">{product.description}</p>
                
                {/* Coverage Highlights */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                  {product.funeralCover && (
                    <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
                      <Heart className="text-primary w-5 h-5" />
                      <div>
                        <p className="text-sm font-medium text-text">Funeral Cover</p>
                        <p className="text-sm text-neutral">R{product.funeralCover}</p>
                      </div>
                    </div>
                  )}
                  
                  {product.accidentalDeathCover && (
                    <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
                      <Shield className="text-primary w-5 h-5" />
                      <div>
                        <p className="text-sm font-medium text-text">Accidental Death</p>
                        <p className="text-sm text-neutral">R{product.accidentalDeathCover}</p>
                      </div>
                    </div>
                  )}
                  
                  {product.familyIncomeBenefit && (
                    <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
                      <Phone className="text-primary w-5 h-5" />
                      <div>
                        <p className="text-sm font-medium text-text">Family Income</p>
                        <p className="text-sm text-neutral">R{product.familyIncomeBenefit} x{product.familyIncomeMonths}</p>
                      </div>
                    </div>
                  )}
                  
                  <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
                    <Phone className="text-primary w-5 h-5" />
                    <div>
                      <p className="text-sm font-medium text-text">24/7 Support</p>
                      <p className="text-sm text-neutral">Always available</p>
                    </div>
                  </div>
                </div>

                {/* Full Features List */}
                <div>
                  <h4 className="font-semibold text-text mb-3">Complete Coverage Includes:</h4>
                  <div className="space-y-2">
                    {product.features.map((feature, index) => (
                      <div key={index} className="flex items-start space-x-2">
                        <Check className="text-green-500 w-4 h-4 mt-0.5 flex-shrink-0" />
                        <span className="text-sm text-neutral">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Subscription Terms */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Subscription Terms</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Check className="text-green-500 w-4 h-4" />
                  <span className="text-sm text-neutral">Monthly billing starting today</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Check className="text-green-500 w-4 h-4" />
                  <span className="text-sm text-neutral">Cancel anytime with 30 days notice</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Check className="text-green-500 w-4 h-4" />
                  <span className="text-sm text-neutral">Coverage starts immediately upon payment</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Check className="text-green-500 w-4 h-4" />
                  <span className="text-sm text-neutral">Auto-renewal on the same date each month</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Payment Form */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Payment Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="mb-6">
                  <p className="text-sm text-neutral">
                    Subscribing as: <span className="font-medium text-text">{user?.email}</span>
                  </p>
                </div>
                
                <Elements stripe={stripePromise} options={{ clientSecret }}>
                  <SubscribeForm product={product} />
                </Elements>

                <div className="mt-6 text-center">
                  <p className="text-xs text-neutral">
                    Your payment information is secure and encrypted. We use Stripe for processing payments.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Billing Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Billing Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-neutral">Monthly subscription</span>
                  <span className="text-text">R{product.price}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral">VAT (15%)</span>
                  <span className="text-text">R{(parseFloat(product.price) * 0.15).toFixed(2)}</span>
                </div>
                <hr className="border-gray-200" />
                <div className="flex justify-between text-lg font-semibold">
                  <span className="text-text">Total monthly</span>
                  <span className="text-text">R{(parseFloat(product.price) * 1.15).toFixed(2)}</span>
                </div>
                <div className="bg-blue-50 p-3 rounded-lg mt-4">
                  <p className="text-xs text-neutral">
                    Your first payment will be charged today. Subsequent payments will be automatically 
                    charged on the same date each month. You can cancel anytime from your dashboard.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
