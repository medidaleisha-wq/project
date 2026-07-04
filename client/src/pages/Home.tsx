import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { Loader2, ShoppingBag, User, LogOut } from "lucide-react";
import { useState } from "react";

export default function Home() {
  const [, navigate] = useLocation();
  const { user, loading, isAuthenticated, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const { data: featuredProducts } = trpc.products.featured.useQuery();

  const handleLogout = async () => {
    setIsLoggingOut(true);
    await logout();
  };

  const categories = [
    { name: "Men", image: "👔", color: "from-slate-900 to-slate-700" },
    { name: "Women", image: "👗", color: "from-rose-900 to-rose-700" },
    { name: "Kids", image: "👕", color: "from-blue-900 to-blue-700" },
    { name: "Accessories", image: "👜", color: "from-amber-900 to-amber-700" },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <Loader2 className="w-8 h-8 animate-spin text-slate-900" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-8 h-8 text-slate-900" />
            <h1 className="text-2xl font-bold text-slate-900">ClothHub</h1>
          </div>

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

            {isAuthenticated ? (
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
            ) : (
              <Button
                onClick={() => (window.location.href = getLoginUrl())}
                className="bg-slate-900 hover:bg-slate-800 text-white"
              >
                Sign In
              </Button>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white py-20 sm:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
              Elevate Your Style
            </h2>
            <p className="text-lg sm:text-xl text-slate-300 mb-8">
              Discover curated collections of premium fashion for every occasion. From timeless classics to contemporary trends.
            </p>
            <Button
              onClick={() => navigate("/catalog")}
              size="lg"
              className="bg-white text-slate-900 hover:bg-slate-100 font-semibold"
            >
              Explore Collection
            </Button>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h3 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-12 text-center">
            Shop by Category
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((category) => (
              <button
                key={category.name}
                onClick={() => navigate(`/catalog?category=${category.name}`)}
                className={`group relative h-64 rounded-lg overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 bg-gradient-to-br ${category.color}`}
              >
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors" />
                <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
                  <span className="text-6xl mb-4">{category.image}</span>
                  <h4 className="text-2xl font-bold">{category.name}</h4>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      {featuredProducts && featuredProducts.length > 0 && (
        <section className="py-16 sm:py-24 bg-slate-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h3 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-12 text-center">
              Featured Picks
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.slice(0, 4).map((product) => (
                <button
                  key={product.id}
                  onClick={() => navigate(`/product/${product.id}`)}
                  className="group bg-white rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-all duration-300"
                >
                  <div className="aspect-square bg-slate-200 overflow-hidden">
                    {product.images && product.images.length > 0 ? (
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-400">
                        No Image
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <h4 className="font-semibold text-slate-900 text-left mb-2 line-clamp-2">
                      {product.name}
                    </h4>
                    <p className="text-lg font-bold text-slate-900 text-left">
                      ${parseFloat(product.price).toFixed(2)}
                    </p>
                  </div>
                </button>
              ))}
            </div>

            <div className="flex justify-center mt-12">
              <Button
                onClick={() => navigate("/catalog")}
                variant="outline"
                size="lg"
                className="border-slate-900 text-slate-900 hover:bg-slate-50"
              >
                View All Products
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* Promotional Section */}
      <section className="py-16 sm:py-24 bg-gradient-to-r from-slate-900 to-slate-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h3 className="text-3xl sm:text-4xl font-bold mb-6">
            Premium Quality, Exceptional Value
          </h3>
          <p className="text-lg text-slate-300 mb-8 max-w-2xl mx-auto">
            Every piece in our collection is carefully selected for quality, style, and comfort. Enjoy free shipping on orders over $100.
          </p>
          <Button
            onClick={() => navigate("/catalog")}
            size="lg"
            className="bg-white text-slate-900 hover:bg-slate-100 font-semibold"
          >
            Start Shopping
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-300 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
            <div>
              <h4 className="font-bold text-white mb-4">About ClothHub</h4>
              <p className="text-sm">Premium fashion for every lifestyle.</p>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4">Customer Service</h4>
              <ul className="text-sm space-y-2">
                <li><a href="#" className="hover:text-white transition">Contact Us</a></li>
                <li><a href="#" className="hover:text-white transition">Shipping Info</a></li>
                <li><a href="#" className="hover:text-white transition">Returns</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4">Company</h4>
              <ul className="text-sm space-y-2">
                <li><a href="#" className="hover:text-white transition">About</a></li>
                <li><a href="#" className="hover:text-white transition">Blog</a></li>
                <li><a href="#" className="hover:text-white transition">Careers</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4">Legal</h4>
              <ul className="text-sm space-y-2">
                <li><a href="#" className="hover:text-white transition">Privacy</a></li>
                <li><a href="#" className="hover:text-white transition">Terms</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-800 pt-8 text-center text-sm">
            <p>&copy; 2026 ClothHub. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
