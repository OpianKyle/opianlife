import { 
  users, lifestyleProducts, digitalProducts, subscriptions, purchases, transactions,
  type User, type InsertUser, type LifestyleProduct, type InsertLifestyleProduct,
  type DigitalProduct, type InsertDigitalProduct, type Subscription, type InsertSubscription,
  type Purchase, type InsertPurchase, type Transaction, type InsertTransaction
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User>;
  updateUserStripeInfo(id: string, customerId: string, subscriptionId?: string): Promise<User>;

  // Lifestyle Products
  getLifestyleProducts(): Promise<LifestyleProduct[]>;
  getLifestyleProduct(id: string): Promise<LifestyleProduct | undefined>;
  createLifestyleProduct(product: InsertLifestyleProduct): Promise<LifestyleProduct>;
  updateLifestyleProduct(id: string, updates: Partial<LifestyleProduct>): Promise<LifestyleProduct>;
  deleteLifestyleProduct(id: string): Promise<void>;

  // Digital Products
  getDigitalProducts(): Promise<DigitalProduct[]>;
  getDigitalProduct(id: string): Promise<DigitalProduct | undefined>;
  createDigitalProduct(product: InsertDigitalProduct): Promise<DigitalProduct>;
  updateDigitalProduct(id: string, updates: Partial<DigitalProduct>): Promise<DigitalProduct>;
  deleteDigitalProduct(id: string): Promise<void>;

  // Subscriptions
  getUserSubscriptions(userId: string): Promise<(Subscription & { lifestyleProduct: LifestyleProduct })[]>;
  createSubscription(subscription: InsertSubscription): Promise<Subscription>;
  updateSubscription(id: string, updates: Partial<Subscription>): Promise<Subscription>;
  cancelSubscription(id: string): Promise<Subscription>;

  // Purchases
  getUserPurchases(userId: string): Promise<(Purchase & { digitalProduct: DigitalProduct })[]>;
  createPurchase(purchase: InsertPurchase): Promise<Purchase>;
  getUserPurchase(userId: string, digitalProductId: string): Promise<Purchase | undefined>;

  // Transactions
  getUserTransactions(userId: string): Promise<Transaction[]>;
  getAllTransactions(): Promise<Transaction[]>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;

  // Admin
  getAllUsers(): Promise<User[]>;
  getUserStats(): Promise<{ totalUsers: number; activeSubscriptions: number; totalRevenue: string }>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User> {
    const [user] = await db.update(users).set(updates).where(eq(users.id, id)).returning();
    return user;
  }

  async updateUserStripeInfo(id: string, customerId: string, subscriptionId?: string): Promise<User> {
    const updates: Partial<User> = { stripeCustomerId: customerId };
    if (subscriptionId) {
      updates.stripeSubscriptionId = subscriptionId;
    }
    const [user] = await db.update(users).set(updates).where(eq(users.id, id)).returning();
    return user;
  }

  // Lifestyle Products
  async getLifestyleProducts(): Promise<LifestyleProduct[]> {
    return db.select().from(lifestyleProducts).where(eq(lifestyleProducts.isActive, true));
  }

  async getLifestyleProduct(id: string): Promise<LifestyleProduct | undefined> {
    const [product] = await db.select().from(lifestyleProducts).where(eq(lifestyleProducts.id, id));
    return product || undefined;
  }

  async createLifestyleProduct(product: InsertLifestyleProduct): Promise<LifestyleProduct> {
    const [newProduct] = await db.insert(lifestyleProducts).values(product).returning();
    return newProduct;
  }

  async updateLifestyleProduct(id: string, updates: Partial<LifestyleProduct>): Promise<LifestyleProduct> {
    const [product] = await db.update(lifestyleProducts).set(updates).where(eq(lifestyleProducts.id, id)).returning();
    return product;
  }

  async deleteLifestyleProduct(id: string): Promise<void> {
    await db.update(lifestyleProducts).set({ isActive: false }).where(eq(lifestyleProducts.id, id));
  }

  // Digital Products
  async getDigitalProducts(): Promise<DigitalProduct[]> {
    return db.select().from(digitalProducts).where(eq(digitalProducts.isActive, true));
  }

  async getDigitalProduct(id: string): Promise<DigitalProduct | undefined> {
    const [product] = await db.select().from(digitalProducts).where(eq(digitalProducts.id, id));
    return product || undefined;
  }

  async createDigitalProduct(product: InsertDigitalProduct): Promise<DigitalProduct> {
    const [newProduct] = await db.insert(digitalProducts).values(product).returning();
    return newProduct;
  }

  async updateDigitalProduct(id: string, updates: Partial<DigitalProduct>): Promise<DigitalProduct> {
    const [product] = await db.update(digitalProducts).set(updates).where(eq(digitalProducts.id, id)).returning();
    return product;
  }

  async deleteDigitalProduct(id: string): Promise<void> {
    await db.update(digitalProducts).set({ isActive: false }).where(eq(digitalProducts.id, id));
  }

  // Subscriptions
  async getUserSubscriptions(userId: string): Promise<(Subscription & { lifestyleProduct: LifestyleProduct })[]> {
    return db.select().from(subscriptions)
      .leftJoin(lifestyleProducts, eq(subscriptions.lifestyleProductId, lifestyleProducts.id))
      .where(eq(subscriptions.userId, userId))
      .then(results => results.map(row => ({
        ...row.subscriptions,
        lifestyleProduct: row.lifestyle_products!
      })));
  }

  async createSubscription(subscription: InsertSubscription): Promise<Subscription> {
    const [newSubscription] = await db.insert(subscriptions).values(subscription).returning();
    return newSubscription;
  }

  async updateSubscription(id: string, updates: Partial<Subscription>): Promise<Subscription> {
    const [subscription] = await db.update(subscriptions).set(updates).where(eq(subscriptions.id, id)).returning();
    return subscription;
  }

  async cancelSubscription(id: string): Promise<Subscription> {
    const [subscription] = await db.update(subscriptions)
      .set({ status: "cancelled", cancelledAt: new Date() })
      .where(eq(subscriptions.id, id))
      .returning();
    return subscription;
  }

  // Purchases
  async getUserPurchases(userId: string): Promise<(Purchase & { digitalProduct: DigitalProduct })[]> {
    return db.select().from(purchases)
      .leftJoin(digitalProducts, eq(purchases.digitalProductId, digitalProducts.id))
      .where(eq(purchases.userId, userId))
      .then(results => results.map(row => ({
        ...row.purchases,
        digitalProduct: row.digital_products!
      })));
  }

  async createPurchase(purchase: InsertPurchase): Promise<Purchase> {
    const [newPurchase] = await db.insert(purchases).values(purchase).returning();
    return newPurchase;
  }

  async getUserPurchase(userId: string, digitalProductId: string): Promise<Purchase | undefined> {
    const [purchase] = await db.select().from(purchases)
      .where(and(eq(purchases.userId, userId), eq(purchases.digitalProductId, digitalProductId)));
    return purchase || undefined;
  }

  // Transactions
  async getUserTransactions(userId: string): Promise<Transaction[]> {
    return db.select().from(transactions)
      .where(eq(transactions.userId, userId))
      .orderBy(desc(transactions.createdAt));
  }

  async getAllTransactions(): Promise<Transaction[]> {
    return db.select().from(transactions).orderBy(desc(transactions.createdAt));
  }

  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const [newTransaction] = await db.insert(transactions).values(transaction).returning();
    return newTransaction;
  }

  // Admin
  async getAllUsers(): Promise<User[]> {
    return db.select().from(users).orderBy(desc(users.createdAt));
  }

  async getUserStats(): Promise<{ totalUsers: number; activeSubscriptions: number; totalRevenue: string }> {
    // This would need more complex queries in a real implementation
    const allUsers = await db.select().from(users);
    const activeSubscriptions = await db.select().from(subscriptions).where(eq(subscriptions.status, "active"));
    const allTransactions = await db.select().from(transactions).where(eq(transactions.status, "completed"));
    
    const totalRevenue = allTransactions.reduce((sum, t) => sum + parseFloat(t.amount), 0).toFixed(2);
    
    return {
      totalUsers: allUsers.length,
      activeSubscriptions: activeSubscriptions.length,
      totalRevenue
    };
  }
}

export const storage = new DatabaseStorage();
