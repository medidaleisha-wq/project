import { describe, expect, it, beforeAll, afterAll } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import type { User } from "../drizzle/schema";

// Mock context for testing
function createMockContext(userId: number = 1): TrpcContext {
  const user: User = {
    id: userId,
    openId: `test-user-${userId}`,
    email: `test${userId}@example.com`,
    name: `Test User ${userId}`,
    loginMethod: "test",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe("ClothHub Fashion Store", () => {
  describe("Products", () => {
    it("should fetch all products", async () => {
      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);

      const products = await caller.products.list({});

      expect(Array.isArray(products)).toBe(true);
      expect(products.length).toBeGreaterThan(0);
    });

    it("should filter products by category", async () => {
      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);

      const menProducts = await caller.products.list({ category: "Men" });

      expect(Array.isArray(menProducts)).toBe(true);
      menProducts.forEach((product) => {
        expect(product.category).toBe("Men");
      });
    });

    it("should get featured products", async () => {
      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);

      const featured = await caller.products.featured({});

      expect(Array.isArray(featured)).toBe(true);
      featured.forEach((product) => {
        expect(product.featured).toBe(true);
      });
    });

    it("should get a product by ID", async () => {
      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);

      // First get a product
      const products = await caller.products.list({});
      if (products.length > 0) {
        const productId = products[0].id;
        const product = await caller.products.getById({ id: productId });

        expect(product).toBeDefined();
        expect(product?.id).toBe(productId);
        expect(product?.name).toBeDefined();
        expect(product?.price).toBeDefined();
      }
    });

    it("should search products by name", async () => {
      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);

      const results = await caller.products.list({ search: "shirt" });

      expect(Array.isArray(results)).toBe(true);
      results.forEach((product) => {
        expect(
          product.name.toLowerCase().includes("shirt") ||
          product.description?.toLowerCase().includes("shirt")
        ).toBe(true);
      });
    });

    it("should filter by price range", async () => {
      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);

      const affordable = await caller.products.list({
        minPrice: 0,
        maxPrice: 50,
      });

      expect(Array.isArray(affordable)).toBe(true);
      affordable.forEach((product) => {
        const price = parseFloat(product.price);
        expect(price).toBeLessThanOrEqual(50);
      });
    });
  });

  describe("Cart Operations", () => {
    it("should add item to cart", async () => {
      const ctx = createMockContext(1);
      const caller = appRouter.createCaller(ctx);

      // Get a product first
      const products = await caller.products.list({});
      if (products.length > 0) {
        const productId = products[0].id;

        await caller.cart.addItem({
          productId,
          quantity: 1,
          selectedSize: "M",
          selectedColor: "Black",
        });

        const cartItems = await caller.cart.getItems({});
        expect(cartItems.length).toBeGreaterThan(0);

        const addedItem = cartItems.find((item) => item.productId === productId);
        expect(addedItem).toBeDefined();
        expect(addedItem?.quantity).toBe(1);
      }
    });

    it("should get cart items", async () => {
      const ctx = createMockContext(2);
      const caller = appRouter.createCaller(ctx);

      const cartItems = await caller.cart.getItems({});

      expect(Array.isArray(cartItems)).toBe(true);
    });

    it("should update cart item quantity", async () => {
      const ctx = createMockContext(3);
      const caller = appRouter.createCaller(ctx);

      // Add item first
      const products = await caller.products.list({});
      if (products.length > 0) {
        const productId = products[0].id;

        await caller.cart.addItem({
          productId,
          quantity: 1,
          selectedSize: "L",
          selectedColor: "White",
        });

        let cartItems = await caller.cart.getItems({});
        const cartItem = cartItems[0];

        if (cartItem) {
          await caller.cart.updateItem({
            cartItemId: cartItem.id,
            quantity: 3,
          });

          cartItems = await caller.cart.getItems({});
          const updatedItem = cartItems.find((item) => item.id === cartItem.id);
          expect(updatedItem?.quantity).toBe(3);
        }
      }
    });

    it("should remove item from cart", async () => {
      const ctx = createMockContext(4);
      const caller = appRouter.createCaller(ctx);

      // Add item first
      const products = await caller.products.list({});
      if (products.length > 0) {
        const productId = products[0].id;

        await caller.cart.addItem({
          productId,
          quantity: 1,
          selectedSize: "S",
          selectedColor: "Blue",
        });

        let cartItems = await caller.cart.getItems({});
        const cartItem = cartItems[0];

        if (cartItem) {
          await caller.cart.removeItem({ cartItemId: cartItem.id });

          cartItems = await caller.cart.getItems({});
          const removedItem = cartItems.find((item) => item.id === cartItem.id);
          expect(removedItem).toBeUndefined();
        }
      }
    });

    it("should clear entire cart", async () => {
      const ctx = createMockContext(5);
      const caller = appRouter.createCaller(ctx);

      // Add items first
      const products = await caller.products.list({});
      if (products.length > 1) {
        await caller.cart.addItem({
          productId: products[0].id,
          quantity: 1,
          selectedSize: "M",
          selectedColor: "Black",
        });

        await caller.cart.addItem({
          productId: products[1].id,
          quantity: 2,
          selectedSize: "L",
          selectedColor: "White",
        });

        await caller.cart.clear({});

        const cartItems = await caller.cart.getItems({});
        expect(cartItems.length).toBe(0);
      }
    });
  });

  describe("Authentication", () => {
    it("should get current user", async () => {
      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);

      const user = await caller.auth.me({});

      expect(user).toBeDefined();
      expect(user?.openId).toBe(ctx.user?.openId);
      expect(user?.email).toBe(ctx.user?.email);
    });

    it("should logout user", async () => {
      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.auth.logout({});

      expect(result.success).toBe(true);
    });
  });

  describe("Orders", () => {
    it("should get user orders", async () => {
      const ctx = createMockContext(6);
      const caller = appRouter.createCaller(ctx);

      const orders = await caller.orders.list({});

      expect(Array.isArray(orders)).toBe(true);
    });
  });

  describe("Product Categories", () => {
    it("should have all required categories", async () => {
      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);

      const categories = ["Men", "Women", "Kids", "Accessories"];

      for (const category of categories) {
        const products = await caller.products.list({ category });
        expect(Array.isArray(products)).toBe(true);
      }
    });
  });
});
