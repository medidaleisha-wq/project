import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { Loader2, ShoppingBag, User, LogOut } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";

export default function Account() {
  const [, navigate] = useLocation();
  const { user, isAuthenticated, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const { data: orders, isLoading } = trpc.orders.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const handleLogout = async () => {
    setIsLoggingOut(true);
    await logout();
    navigate("/");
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
            </div>
          </div>
        </nav>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <p className="text-slate-600 text-lg mb-6">
            Please sign in to view your account
          </p>
          <Button
            onClick={() => navigate("/")}
            className="bg-slate-900 hover:bg-slate-800 text-white"
          >
            Go to Home
          </Button>
        </div>
      </div>
    );
  }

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
            <button
              onClick={() => navigate("/cart")}
              className="text-slate-700 hover:text-slate-900 font-medium transition"
            >
              Cart
            </button>

            <div className="flex items-center gap-3">
              <button className="text-slate-700 hover:text-slate-900 transition">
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
        {/* Profile Section */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-slate-900 mb-6">My Account</h2>

          <div className="bg-slate-50 rounded-lg p-6 border border-slate-200">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 bg-slate-900 rounded-full flex items-center justify-center">
                <User className="w-8 h-8 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  {user?.name || "User"}
                </h3>
                <p className="text-slate-600">{user?.email || "No email"}</p>
              </div>
            </div>

            <Button
              onClick={handleLogout}
              disabled={isLoggingOut}
              variant="outline"
              className="border-red-300 text-red-600 hover:bg-red-50"
            >
              {isLoggingOut ? "Logging out..." : "Sign Out"}
            </Button>
          </div>
        </div>

        {/* Order History Section */}
        <div>
          <h3 className="text-2xl font-bold text-slate-900 mb-6">Order History</h3>

          {isLoading ? (
            <div className="flex justify-center items-center h-96">
              <Loader2 className="w-8 h-8 animate-spin text-slate-900" />
            </div>
          ) : !orders || orders.length === 0 ? (
            <div className="text-center py-12 bg-slate-50 rounded-lg border border-slate-200">
              <p className="text-slate-600 text-lg mb-6">No orders yet</p>
              <Button
                onClick={() => navigate("/catalog")}
                className="bg-slate-900 hover:bg-slate-800 text-white"
              >
                Start Shopping
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-slate-50 rounded-lg p-6 border border-slate-200 hover:shadow-md transition"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                      <h4 className="font-bold text-slate-900 mb-2">
                        Order #{order.id}
                      </h4>
                      <p className="text-sm text-slate-600">
                        {new Date(order.createdAt).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-lg font-bold text-slate-900">
                        ${parseFloat(order.totalAmount).toFixed(2)}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                            order.status === "delivered"
                              ? "bg-green-100 text-green-700"
                              : order.status === "shipped"
                              ? "bg-blue-100 text-blue-700"
                              : order.status === "processing"
                              ? "bg-yellow-100 text-yellow-700"
                              : order.status === "cancelled"
                              ? "bg-red-100 text-red-700"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {order.status.charAt(0).toUpperCase() +
                            order.status.slice(1)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {order.shippingAddress && (
                    <p className="text-sm text-slate-600 mt-4">
                      Shipping: {order.shippingAddress}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
