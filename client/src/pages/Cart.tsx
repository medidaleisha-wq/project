import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { Loader2, ShoppingBag, User, LogOut, Trash2 } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { toast } from "sonner";

export default function Cart() {
  const [, navigate] = useLocation();
  const { user, isAuthenticated, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const { data: cartItems, isLoading, refetch } = trpc.cart.getItems.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  const removeItemMutation = trpc.cart.removeItem.useMutation({
    onSuccess: () => {
      refetch();
      toast.success("Item removed");
    },
  });

  const updateItemMutation = trpc.cart.updateItem.useMutation({
    onSuccess: () => {
      refetch();
    },
  });

  const clearCartMutation = trpc.cart.clear.useMutation({
    onSuccess: () => {
      refetch();
      toast.success("Cart cleared");
    },
  });

  const handleLogout = async () => {
    setIsLoggingOut(true);
    await logout();
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-white">
        {/* Navigation */}
        <nav className="sticky top-0 z-50 bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
            <button
              onClick={() => navigate("/")}
              className="flex items-center gap-2 hover:opacity-80 transition"
            >
              <ShoppingBag className="w-8 h-8 text-slate-900" />
              <h1 className="text-2xl font-bold text-slate-900">ClothHub</h1>
            </button>

            <div className="flex items-center gap-6">
              <button
                onClick={() => navigate("/catalog")}
                className="text-slate-700 hover:text-slate-900 font-medium transition"
              >
                Shop
              </button>
              <Button
                onClick={() => (window.location.href = getLoginUrl())}
                className="bg-slate-900 hover:bg-slate-800 text-white"
              >
                Sign In
              </Button>
            </div>
          </div>
        </nav>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <p className="text-slate-600 text-lg mb-6">
            Please sign in to view your cart
          </p>
          <Button
            onClick={() => (window.location.href = getLoginUrl())}
            className="bg-slate-900 hover:bg-slate-800 text-white"
          >
            Sign In to Continue
          </Button>
        </div>
      </div>
    );
  }

  const total = cartItems?.reduce(
    (sum, item) => sum + (item.quantity * parseFloat(item.product?.price || "0")),
    0
  ) || 0;

  const tax = total * 0.1;
  const shipping = total > 100 ? 0 : 10;
  const grandTotal = total + tax + shipping;

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 hover:opacity-80 transition"
          >
            <ShoppingBag className="w-8 h-8 text-slate-900" />
            <h1 className="text-2xl font-bold text-slate-900">ClothHub</h1>
          </button>

          <div className="flex items-center gap-6">
            <button
              onClick={() => navigate("/catalog")}
              className="text-slate-700 hover:text-slate-900 font-medium transition"
            >
              Shop
            </button>
            <button className="text-slate-700 hover:text-slate-900 font-medium transition">
              Cart
            </button>

            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate("/account")}
                className="text-slate-700 hover:text-slate-900 transition"
              >
                <User className="w-5 h-5" />
              </button>
              <button
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="text-slate-700 hover:text-slate-900 transition disabled:opacity-50"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h2 className="text-3xl font-bold text-slate-900 mb-8">Shopping Cart</h2>

        {isLoading ? (
          <div className="flex justify-center items-center h-96">
            <Loader2 className="w-8 h-8 animate-spin text-slate-900" />
          </div>
        ) : !cartItems || cartItems.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-slate-600 text-lg mb-6">Your cart is empty</p>
            <Button
              onClick={() => navigate("/catalog")}
              className="bg-slate-900 hover:bg-slate-800 text-white"
            >
              Continue Shopping
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2">
              <div className="space-y-4">
                {cartItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-4 p-4 bg-slate-50 rounded-lg border border-slate-200"
                  >
                    <div className="w-24 h-24 bg-slate-200 rounded-lg flex-shrink-0 overflow-hidden">
                      {item.product?.images && item.product.images.length > 0 ? (
                        <img
                          src={item.product.images[0]}
                          alt={item.product.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-400">
                          No Image
                        </div>
                      )}
                    </div>

                    <div className="flex-1">
                      <h4 className="font-semibold text-slate-900 mb-2">
                        {item.product?.name || "Product"}
                      </h4>
                      {item.selectedSize && (
                        <p className="text-sm text-slate-600">
                          Size: {item.selectedSize}
                        </p>
                      )}
                      {item.selectedColor && (
                        <p className="text-sm text-slate-600">
                          Color: {item.selectedColor}
                        </p>
                      )}
                      <p className="text-lg font-bold text-slate-900 mt-2">
                        ${(item.quantity * parseFloat(item.product?.price || "0")).toFixed(2)}
                      </p>
                    </div>

                    <div className="flex flex-col items-end gap-4">
                      <button
                        onClick={() =>
                          removeItemMutation.mutate({ cartItemId: item.id })
                        }
                        disabled={removeItemMutation.isPending}
                        className="text-red-600 hover:text-red-700 transition disabled:opacity-50"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            updateItemMutation.mutate({
                              cartItemId: item.id,
                              quantity: Math.max(1, item.quantity - 1),
                            })
                          }
                          disabled={updateItemMutation.isPending}
                          className="px-2 py-1 border border-slate-300 rounded hover:border-slate-900 transition disabled:opacity-50"
                        >
                          −
                        </button>
                        <span className="w-8 text-center font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            updateItemMutation.mutate({
                              cartItemId: item.id,
                              quantity: item.quantity + 1,
                            })
                          }
                          disabled={updateItemMutation.isPending}
                          className="px-2 py-1 border border-slate-300 rounded hover:border-slate-900 transition disabled:opacity-50"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <Button
                onClick={() => clearCartMutation.mutate()}
                disabled={clearCartMutation.isPending}
                variant="outline"
                className="mt-6 w-full border-red-300 text-red-600 hover:bg-red-50"
              >
                Clear Cart
              </Button>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-slate-50 rounded-lg p-6 border border-slate-200 sticky top-24">
                <h3 className="text-xl font-bold text-slate-900 mb-6">
                  Order Summary
                </h3>

                <div className="space-y-3 mb-6 pb-6 border-b border-slate-200">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal</span>
                    <span>${total.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Tax (10%)</span>
                    <span>${tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Shipping</span>
                    <span>
                      {shipping === 0 ? (
                        <span className="text-green-600 font-medium">Free</span>
                      ) : (
                        `$${shipping.toFixed(2)}`
                      )}
                    </span>
                  </div>
                </div>

                <div className="flex justify-between mb-6">
                  <span className="text-lg font-bold text-slate-900">Total</span>
                  <span className="text-2xl font-bold text-slate-900">
                    ${grandTotal.toFixed(2)}
                  </span>
                </div>

                <Button
                  onClick={() => toast.info("Checkout coming soon!")}
                  size="lg"
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold"
                >
                  Proceed to Checkout
                </Button>

                <Button
                  onClick={() => navigate("/catalog")}
                  variant="outline"
                  className="w-full mt-3"
                >
                  Continue Shopping
                </Button>

                {total > 100 && (
                  <p className="text-sm text-green-600 mt-4 text-center font-medium">
                    ✓ Free shipping on this order!
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
