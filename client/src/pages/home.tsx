import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import { LifestyleProductCard, DigitalProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { LifestyleProduct, DigitalProduct } from "@shared/schema";

export default function Home() {
  const { data: lifestyleProducts, isLoading: loadingLifestyle } = useQuery<LifestyleProduct[]>({
    queryKey: ['/api/lifestyle-products'],
  });

  const { data: digitalProducts, isLoading: loadingDigital } = useQuery<DigitalProduct[]>({
    queryKey: ['/api/digital-products'],
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="relative z-10 pb-8 bg-white sm:pb-16 md:pb-20 lg:max-w-2xl lg:w-full lg:pb-28 xl:pb-32">
            <main className="mt-10 mx-auto max-w-7xl px-4 sm:mt-12 sm:px-6 md:mt-16 lg:mt-20 lg:px-8 xl:mt-28">
              <div className="sm:text-center lg:text-left">
                <h1 className="text-4xl tracking-tight font-bold text-text sm:text-5xl md:text-6xl">
                  <span className="block xl:inline">Comprehensive Lifestyle</span>
                  <span className="block text-primary xl:inline"> Protection Plans</span>
                </h1>
                <p className="mt-3 text-base text-neutral sm:mt-5 sm:text-lg sm:max-w-xl sm:mx-auto md:mt-5 md:text-xl lg:mx-0">
                  From emergency medical services to legal assistance, our lifestyle protection plans provide comprehensive coverage for life's unexpected moments.
                </p>
                <div className="mt-5 sm:mt-8 sm:flex sm:justify-center lg:justify-start">
                  <div className="rounded-md shadow">
                    <Button size="lg" asChild>
                      <a href="#lifestyle-products">Browse Lifestyle Products</a>
                    </Button>
                  </div>
                  <div className="mt-3 sm:mt-0 sm:ml-3">
                    <Button variant="outline" size="lg" asChild>
                      <a href="#digital-products">Explore Digital Products</a>
                    </Button>
                  </div>
                </div>
              </div>
            </main>
          </div>
        </div>
        <div className="lg:absolute lg:inset-y-0 lg:right-0 lg:w-1/2">
          <img 
            className="h-56 w-full object-cover sm:h-72 md:h-96 lg:w-full lg:h-full" 
            src="https://images.unsplash.com/photo-1559526324-4b87b5e36e44?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&h=800" 
            alt="Happy family representing comprehensive lifestyle protection"
          />
        </div>
      </section>

      {/* Lifestyle Products Section */}
      <section id="lifestyle-products" className="py-16 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:text-center">
            <h2 className="text-base text-primary font-semibold tracking-wide uppercase">Lifestyle Protection</h2>
            <p className="mt-2 text-3xl leading-8 font-bold tracking-tight text-text sm:text-4xl">
              Choose Your Protection Level
            </p>
            <p className="mt-4 max-w-2xl text-xl text-neutral lg:mx-auto">
              From basic coverage to comprehensive protection, find the plan that fits your lifestyle and budget.
            </p>
          </div>

          <div className="mt-16">
            {loadingLifestyle ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="space-y-4">
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-32 w-full" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                {lifestyleProducts?.map((product, index) => (
                  <LifestyleProductCard 
                    key={product.id} 
                    product={product}
                    isPopular={index === 2} // Make middle product popular
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Digital Products Section */}
      <section id="digital-products" className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:text-center">
            <h2 className="text-base text-primary font-semibold tracking-wide uppercase">Digital Products</h2>
            <p className="mt-2 text-3xl leading-8 font-bold tracking-tight text-text sm:text-4xl">
              Done-For-You Solutions
            </p>
            <p className="mt-4 max-w-2xl text-xl text-neutral lg:mx-auto">
              Ready-to-use digital products to accelerate your business and personal growth.
            </p>
          </div>

          <div className="mt-16">
            {loadingDigital ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="space-y-4">
                    <Skeleton className="h-48 w-full" />
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {digitalProducts?.slice(0, 3).map((product) => (
                  <DigitalProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
