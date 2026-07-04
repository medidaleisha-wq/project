import { eq, and, gte, lte, inArray, like } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, products, cartItems, orders, orderItems } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Product queries
export async function getProducts(filters?: {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  sortBy?: 'price' | 'newest' | 'name';
}) {
  const db = await getDb();
  if (!db) return [];

  const conditions = [];

  if (filters?.category) {
    conditions.push(eq(products.category, filters.category as any));
  }

  if (filters?.minPrice !== undefined) {
    conditions.push(gte(products.price, filters.minPrice.toString()));
  }

  if (filters?.maxPrice !== undefined) {
    conditions.push(lte(products.price, filters.maxPrice.toString()));
  }

  if (filters?.search) {
    conditions.push(like(products.name, `%${filters.search}%`));
  }

  let baseQuery = db.select().from(products);
  if (conditions.length > 0) {
    const result = await baseQuery.where(and(...conditions));
    // Sort results
    if (filters?.sortBy === 'price') {
      return result.sort((a, b) => parseFloat(a.price) - parseFloat(b.price));
    } else if (filters?.sortBy === 'newest') {
      return result.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    } else if (filters?.sortBy === 'name') {
      return result.sort((a, b) => a.name.localeCompare(b.name));
    }
    return result;
  }

  const result = await baseQuery;

  // Sort results
  if (filters?.sortBy === 'price') {
    return result.sort((a, b) => parseFloat(a.price) - parseFloat(b.price));
  } else if (filters?.sortBy === 'newest') {
    return result.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  } else if (filters?.sortBy === 'name') {
    return result.sort((a, b) => a.name.localeCompare(b.name));
  }

  return result;
}

export async function getProductById(id: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db.select().from(products).where(eq(products.id, id)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function getFeaturedProducts() {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(products).where(eq(products.featured, true)).limit(8);
}

// Cart queries
export async function getCartItems(userId: number) {
  const db = await getDb();
  if (!db) return [];

  const cartItemsData = await db.select().from(cartItems).where(eq(cartItems.userId, userId));
  
  // Fetch product details for each cart item
  const enrichedItems = await Promise.all(
    cartItemsData.map(async (item) => {
      const product = await getProductById(item.productId);
      return {
        ...item,
        product: product || { name: "Product Not Found", price: "0", images: [] }
      };
    })
  );
  
  return enrichedItems;
}

export async function addToCart(userId: number, productId: number, quantity: number, selectedSize?: string, selectedColor?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const existing = await db
    .select()
    .from(cartItems)
    .where(
      and(
        eq(cartItems.userId, userId),
        eq(cartItems.productId, productId),
        eq(cartItems.selectedSize, selectedSize || ''),
        eq(cartItems.selectedColor, selectedColor || '')
      )
    )
    .limit(1);

  if (existing.length > 0) {
    await db
      .update(cartItems)
      .set({ quantity: existing[0].quantity + quantity })
      .where(eq(cartItems.id, existing[0].id));
  } else {
    await db.insert(cartItems).values({
      userId,
      productId,
      quantity,
      selectedSize,
      selectedColor,
    });
  }
}

export async function updateCartItem(cartItemId: number, quantity: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  if (quantity <= 0) {
    await db.delete(cartItems).where(eq(cartItems.id, cartItemId));
  } else {
    await db.update(cartItems).set({ quantity }).where(eq(cartItems.id, cartItemId));
  }
}

export async function removeFromCart(cartItemId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(cartItems).where(eq(cartItems.id, cartItemId));
}

export async function clearCart(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(cartItems).where(eq(cartItems.userId, userId));
}

// Order queries
export async function createOrder(userId: number, totalAmount: number, shippingAddress?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(orders).values({
    userId,
    totalAmount: totalAmount.toString(),
    shippingAddress,
  });

  return result;
}

export async function getUserOrders(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(orders).where(eq(orders.userId, userId));
}

export async function getOrderById(orderId: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function getOrderItems(orderId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(orderItems).where(eq(orderItems.orderId, orderId));
}

export async function addOrderItem(orderId: number, productId: number, quantity: number, price: number, selectedSize?: string, selectedColor?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(orderItems).values({
    orderId,
    productId,
    quantity,
    price: price.toString(),
    selectedSize,
    selectedColor,
  });
}
