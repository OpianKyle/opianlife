import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/use-auth";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import ProductDetails from "@/pages/product-details";
import Login from "@/pages/login";
import Signup from "@/pages/signup";
import CustomerDashboard from "@/pages/customer/dashboard";
import CustomerLifestyleProducts from "@/pages/customer/lifestyle-products";
import CustomerDigitalProducts from "@/pages/customer/digital-products";
import CustomerTransactions from "@/pages/customer/transactions";
import CustomerSettings from "@/pages/customer/settings";
import AdminDashboard from "@/pages/admin/dashboard";
import AdminUsers from "@/pages/admin/users";
import AdminTransactions from "@/pages/admin/transactions";
import AdminProducts from "@/pages/admin/products";
import AdminUploadProduct from "@/pages/admin/upload-product";
import Checkout from "@/pages/checkout";
import Subscribe from "@/pages/subscribe";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/products/:id" component={ProductDetails} />
      <Route path="/login" component={Login} />
      <Route path="/signup" component={Signup} />
      <Route path="/checkout/:productId" component={Checkout} />
      <Route path="/subscribe/:productId" component={Subscribe} />
      
      {/* Customer Routes */}
      <Route path="/dashboard" component={CustomerDashboard} />
      <Route path="/dashboard/lifestyle-products" component={CustomerLifestyleProducts} />
      <Route path="/dashboard/digital-products" component={CustomerDigitalProducts} />
      <Route path="/dashboard/transactions" component={CustomerTransactions} />
      <Route path="/dashboard/settings" component={CustomerSettings} />
      
      {/* Admin Routes */}
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/users" component={AdminUsers} />
      <Route path="/admin/transactions" component={AdminTransactions} />
      <Route path="/admin/products" component={AdminProducts} />
      <Route path="/admin/upload-product" component={AdminUploadProduct} />
      
      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
