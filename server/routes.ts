import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import Stripe from "stripe";
import { storage } from "./storage";
import { seedDatabase } from "./seed";
import { loginSchema, signupSchema, insertLifestyleProductSchema, insertDigitalProductSchema } from "@shared/schema";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";
const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY;

if (!STRIPE_SECRET_KEY) {
  console.warn("Warning: STRIPE_SECRET_KEY not found. Stripe functionality will not work.");
}

const stripe = STRIPE_SECRET_KEY ? new Stripe(STRIPE_SECRET_KEY, {
  apiVersion: "2023-10-16",
}) : null;

// Auth middleware
const authenticateToken = async (req: Request, res: Response, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.sendStatus(401);
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    const user = await storage.getUser(decoded.userId);
    if (!user) {
      return res.sendStatus(401);
    }
    req.user = user;
    next();
  } catch (error) {
    return res.sendStatus(403);
  }
};

const requireAdmin = (req: Request, res: Response, next: any) => {
  if (req.user?.role !== 'admin') {
    return res.sendStatus(403);
  }
  next();
};

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Seed database on startup
  setTimeout(async () => {
    try {
      await seedDatabase();
    } catch (error) {
      console.log("Database seeding skipped or failed:", error);
    }
  }, 2000);

  // Auth Routes
  app.post("/api/auth/signup", async (req, res) => {
    try {
      const userData = signupSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      
      // Create user
      const user = await storage.createUser({
        email: userData.email,
        username: userData.username,
        password: hashedPassword,
        firstName: userData.firstName,
        lastName: userData.lastName,
        role: "customer"
      });

      // Generate JWT
      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });
      
      res.json({ 
        token, 
        user: { 
          id: user.id, 
          email: user.email, 
          username: user.username, 
          firstName: user.firstName, 
          lastName: user.lastName, 
          role: user.role 
        } 
      });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = loginSchema.parse(req.body);
      
      // Find user
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(400).json({ message: "Invalid credentials" });
      }

      // Verify password
      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) {
        return res.status(400).json({ message: "Invalid credentials" });
      }

      // Generate JWT
      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });
      
      res.json({ 
        token, 
        user: { 
          id: user.id, 
          email: user.email, 
          username: user.username, 
          firstName: user.firstName, 
          lastName: user.lastName, 
          role: user.role 
        } 
      });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/auth/me", authenticateToken, async (req, res) => {
    const user = req.user;
    res.json({
      id: user.id,
      email: user.email,
      username: user.username,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role
    });
  });

  // Products Routes
  app.get("/api/lifestyle-products", async (req, res) => {
    try {
      const products = await storage.getLifestyleProducts();
      res.json(products);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/lifestyle-products/:id", async (req, res) => {
    try {
      const product = await storage.getLifestyleProduct(req.params.id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json(product);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/digital-products", async (req, res) => {
    try {
      const products = await storage.getDigitalProducts();
      res.json(products);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/digital-products/:id", async (req, res) => {
    try {
      const product = await storage.getDigitalProduct(req.params.id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json(product);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Customer Routes
  app.get("/api/customer/subscriptions", authenticateToken, async (req, res) => {
    try {
      const subscriptions = await storage.getUserSubscriptions(req.user.id);
      res.json(subscriptions);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/customer/purchases", authenticateToken, async (req, res) => {
    try {
      const purchases = await storage.getUserPurchases(req.user.id);
      res.json(purchases);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/customer/transactions", authenticateToken, async (req, res) => {
    try {
      const transactions = await storage.getUserTransactions(req.user.id);
      res.json(transactions);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Download Route
  app.get("/api/download/:productId", authenticateToken, async (req, res) => {
    try {
      const { productId } = req.params;
      
      // Check if user has purchased this product
      const purchase = await storage.getUserPurchase(req.user.id, productId);
      if (!purchase) {
        return res.status(403).json({ message: "Product not purchased" });
      }

      const product = await storage.getDigitalProduct(productId);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }

      // For now, return the direct file URL
      // In production, this should generate a signed S3 URL
      res.json({ downloadUrl: product.fileUrl, fileName: product.fileName });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Stripe Payment Routes
  app.post("/api/create-payment-intent", authenticateToken, async (req, res) => {
    if (!stripe) {
      return res.status(500).json({ message: "Stripe not configured" });
    }

    try {
      const { productId } = req.body;
      const product = await storage.getDigitalProduct(productId);
      
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }

      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(parseFloat(product.price) * 100), // Convert to cents
        currency: "zar",
        metadata: {
          productId,
          userId: req.user.id,
        },
      });

      res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error: any) {
      res.status(500).json({ message: "Error creating payment intent: " + error.message });
    }
  });

  app.post("/api/create-subscription", authenticateToken, async (req, res) => {
    if (!stripe) {
      return res.status(500).json({ message: "Stripe not configured" });
    }

    try {
      const { lifestyleProductId } = req.body;
      const product = await storage.getLifestyleProduct(lifestyleProductId);
      
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }

      let user = req.user;

      // Create or get Stripe customer
      let customerId = user.stripeCustomerId;
      if (!customerId) {
        const customer = await stripe.customers.create({
          email: user.email,
          name: `${user.firstName} ${user.lastName}`,
        });
        customerId = customer.id;
        user = await storage.updateUserStripeInfo(user.id, customerId);
      }

      // Create subscription
      const subscription = await stripe.subscriptions.create({
        customer: customerId,
        items: [{
          price_data: {
            currency: 'zar',
            product_data: {
              name: product.name,
            },
            unit_amount: Math.round(parseFloat(product.price) * 100),
            recurring: {
              interval: 'month',
            },
          },
          quantity: 1,
        }],
        payment_behavior: 'default_incomplete',
        payment_settings: { save_default_payment_method: 'on_subscription' },
        expand: ['latest_invoice.payment_intent'],
      });

      // Store subscription in database
      await storage.createSubscription({
        userId: user.id,
        lifestyleProductId: product.id,
        status: 'active',
        nextBillingDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        stripeSubscriptionId: subscription.id,
      });

      res.json({
        subscriptionId: subscription.id,
        clientSecret: (subscription.latest_invoice as any)?.payment_intent?.client_secret,
      });
    } catch (error: any) {
      res.status(500).json({ message: "Error creating subscription: " + error.message });
    }
  });

  // Webhook for Stripe
  app.post("/api/webhooks/stripe", async (req, res) => {
    try {
      // In a real implementation, verify the webhook signature
      const event = req.body;
      
      switch (event.type) {
        case 'payment_intent.succeeded':
          const paymentIntent = event.data.object;
          if (paymentIntent.metadata?.productId && paymentIntent.metadata?.userId) {
            // Create purchase record
            await storage.createPurchase({
              userId: paymentIntent.metadata.userId,
              digitalProductId: paymentIntent.metadata.productId,
              amount: (paymentIntent.amount / 100).toString(),
              status: 'completed',
              stripePaymentIntentId: paymentIntent.id,
            });
            
            // Create transaction record
            const product = await storage.getDigitalProduct(paymentIntent.metadata.productId);
            if (product) {
              await storage.createTransaction({
                userId: paymentIntent.metadata.userId,
                type: 'purchase',
                amount: (paymentIntent.amount / 100).toString(),
                status: 'completed',
                description: `Purchase of ${product.name}`,
                stripePaymentId: paymentIntent.id,
              });
            }
          }
          break;
          
        case 'invoice.payment_succeeded':
          const invoice = event.data.object;
          if (invoice.subscription) {
            // Update subscription and create transaction
            await storage.createTransaction({
              userId: invoice.customer_email, // This would need proper user lookup
              type: 'subscription',
              amount: (invoice.amount_paid / 100).toString(),
              status: 'completed',
              description: `Subscription payment`,
              stripePaymentId: invoice.payment_intent,
            });
          }
          break;
      }
      
      res.sendStatus(200);
    } catch (error: any) {
      console.error('Webhook error:', error);
      res.status(400).json({ message: error.message });
    }
  });

  // Admin Routes
  app.get("/api/admin/users", authenticateToken, requireAdmin, async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/transactions", authenticateToken, requireAdmin, async (req, res) => {
    try {
      const transactions = await storage.getAllTransactions();
      res.json(transactions);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/admin/stats", authenticateToken, requireAdmin, async (req, res) => {
    try {
      const stats = await storage.getUserStats();
      res.json(stats);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/admin/lifestyle-products", authenticateToken, requireAdmin, async (req, res) => {
    try {
      const productData = insertLifestyleProductSchema.parse(req.body);
      const product = await storage.createLifestyleProduct(productData);
      res.json(product);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/admin/digital-products", authenticateToken, requireAdmin, async (req, res) => {
    try {
      const productData = insertDigitalProductSchema.parse(req.body);
      const product = await storage.createDigitalProduct(productData);
      res.json(product);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put("/api/admin/users/:id", authenticateToken, requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const user = await storage.updateUser(id, updates);
      res.json(user);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete("/api/admin/lifestyle-products/:id", authenticateToken, requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteLifestyleProduct(id);
      res.json({ message: "Product deleted successfully" });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete("/api/admin/digital-products/:id", authenticateToken, requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteDigitalProduct(id);
      res.json({ message: "Product deleted successfully" });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
