import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check } from "lucide-react";
import { Link } from "wouter";
import type { LifestyleProduct, DigitalProduct } from "@shared/schema";

interface LifestyleProductCardProps {
  product: LifestyleProduct;
  isPopular?: boolean;
}

export function LifestyleProductCard({ product, isPopular = false }: LifestyleProductCardProps) {
  return (
    <Card className={`relative ${isPopular ? 'border-2 border-primary shadow-md transform scale-105' : 'border border-gray-200 shadow-sm'}`}>
      {isPopular && (
        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
          <Badge className="bg-primary text-white">Most Popular</Badge>
        </div>
      )}
      <CardContent className="p-6">
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-text">{product.name}</h3>
          <div className="mt-2">
            <span className="text-3xl font-bold text-text">R{product.price}</span>
            <span className="text-neutral text-sm">/month</span>
          </div>
          <p className="text-sm text-neutral mt-1">
            Activation Points: {product.activationPoints.toLocaleString()}
          </p>
        </div>
        
        <ul className="space-y-2 mb-6">
          {product.features.slice(0, 5).map((feature, index) => (
            <li key={index} className="flex items-center text-sm text-neutral">
              <Check className="text-green-500 w-4 h-4 mr-2 flex-shrink-0" />
              <span>{feature}</span>
            </li>
          ))}
          {product.features.length > 5 && (
            <li className="text-xs text-neutral">+{product.features.length - 5} more features</li>
          )}
        </ul>
        
        <Link href={`/subscribe/${product.id}`}>
          <Button className="w-full">Select Plan</Button>
        </Link>
      </CardContent>
    </Card>
  );
}

interface DigitalProductCardProps {
  product: DigitalProduct;
}

export function DigitalProductCard({ product }: DigitalProductCardProps) {
  return (
    <Card className="bg-background border border-gray-200">
      <CardContent className="p-6">
        {product.imageUrl && (
          <img 
            src={product.imageUrl} 
            alt={product.name}
            className="w-full h-48 object-cover rounded-lg mb-4"
          />
        )}
        <h3 className="text-lg font-semibold text-text mb-2">{product.name}</h3>
        <p className="text-neutral mb-4">{product.description}</p>
        <div className="flex items-center justify-between">
          <span className="text-2xl font-bold text-text">R{product.price}</span>
          <Link href={`/checkout/${product.id}`}>
            <Button>Buy Now</Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
