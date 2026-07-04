import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import {
  getProducts,
  getProductById,
  getFeaturedProducts,
  getCartItems,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  createOrder,
  getUserOrders,
  getOrderById,
  getOrderItems,
  addOrderItem,
} from "./db";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Product procedures
  products: router({
    list: publicProcedure
      .input(
        z.object({
          category: z.string().optional(),
          minPrice: z.number().optional(),
          maxPrice: z.number().optional(),
          search: z.string().optional(),
          sortBy: z.enum(["price", "newest", "name"]).optional(),
        })
      )
      .query(({ input }) =>
        getProducts({
          category: input.category,
          minPrice: input.minPrice,
          maxPrice: input.maxPrice,
          search: input.search,
          sortBy: input.sortBy,
        })
      ),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(({ input }) => getProductById(input.id)),

    featured: publicProcedure.query(() => getFeaturedProducts()),
  }),

  // Cart procedures
  cart: router({
    getItems: protectedProcedure.query(({ ctx }) =>
      getCartItems(ctx.user.id)
    ),

    addItem: protectedProcedure
      .input(
        z.object({
          productId: z.number(),
          quantity: z.number().min(1),
          selectedSize: z.string().optional(),
          selectedColor: z.string().optional(),
        })
      )
      .mutation(({ ctx, input }) =>
        addToCart(
          ctx.user.id,
          input.productId,
          input.quantity,
          input.selectedSize,
          input.selectedColor
        )
      ),

    updateItem: protectedProcedure
      .input(
        z.object({
          cartItemId: z.number(),
          quantity: z.number().min(0),
        })
      )
      .mutation(({ input }) => updateCartItem(input.cartItemId, input.quantity)),

    removeItem: protectedProcedure
      .input(z.object({ cartItemId: z.number() }))
      .mutation(({ input }) => removeFromCart(input.cartItemId)),

    clear: protectedProcedure.mutation(({ ctx }) => clearCart(ctx.user.id)),
  }),

  // Order procedures
  orders: router({
    create: protectedProcedure
      .input(
        z.object({
          totalAmount: z.number(),
          shippingAddress: z.string().optional(),
          items: z.array(
            z.object({
              productId: z.number(),
              quantity: z.number(),
              price: z.number(),
              selectedSize: z.string().optional(),
              selectedColor: z.string().optional(),
            })
          ),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const orderResult = await createOrder(
          ctx.user.id,
          input.totalAmount,
          input.shippingAddress
        );

        // Get the order ID from the result
        const orderId = (orderResult as any).insertId;

        // Add items to the order
        for (const item of input.items) {
          await addOrderItem(
            orderId,
            item.productId,
            item.quantity,
            item.price,
            item.selectedSize,
            item.selectedColor
          );
        }

        // Clear the cart
        await clearCart(ctx.user.id);

        return { orderId, success: true };
      }),

    list: protectedProcedure.query(({ ctx }) => getUserOrders(ctx.user.id)),

    getById: protectedProcedure
      .input(z.object({ orderId: z.number() }))
      .query(({ input }) => getOrderById(input.orderId)),

    getItems: protectedProcedure
      .input(z.object({ orderId: z.number() }))
      .query(({ input }) => getOrderItems(input.orderId)),
  }),
});

export type AppRouter = typeof appRouter;
