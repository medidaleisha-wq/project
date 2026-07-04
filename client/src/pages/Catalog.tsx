import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useState, useMemo } from "react";
import { Loader2, ShoppingBag, User, LogOut, ChevronDown } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";

export default function Catalog() {
  const [, navigate] = useLocation();
  const { user, isAuthenticated, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [minPrice, setMinPrice] = useState<number>(0);
  const [maxPrice, setMaxPrice] = useState<number>(1000);
  const [sortBy, setSortBy] = useState<"price" | "newest" | "name">("newest");
  const [searchTerm, setSearchTerm] = useState<string>("");

  const { data: products, isLoading } = trpc.products.list.useQuery({
    category: selectedCategory || undefined,
    minPrice: minPrice > 0 ? minPrice : undefined,
    maxPrice: maxPrice < 1000 ? maxPrice : undefined,
    search: searchTerm || undefined,
    sortBy,
  });

  const handleLogout = async () => {
    setIsLoggingOut(true);
    await logout();
  };

  const categories = ["Men", "Women", "Kids", "Accessories"];
  const sizes = ["XS", "S", "M", "L", "XL", "XXL"];
  const colors = ["Black", "White", "Blue", "Red", "Green", "Gray"];

  // Filter products by size and color on client side
  const filteredProducts = useMemo(() => {
    if (!products) return [];
    return products.filter((product) => {
      if (selectedSize && !product.sizes.includes(selectedSize)) return false;
      if (selectedColor && !product.colors.some((c) => c.name === selectedColor))
        return false;
      return true;
    });
  }, [products, selectedSize, selectedColor]);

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
            <button className="text-slate-700 hover:text-slate-900 font-medium transition">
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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h2 className="text-3xl font-bold text-slate-900 mb-8">Shop All</h2>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Filters */}
          <div className="lg:col-span-1">
            <div className="bg-slate-50 rounded-lg p-6 space-y-6">
              {/* Search */}
              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-3">
                  Search
                </label>
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>

              {/* Category Filter */}
              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-3">
                  Category
                </label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                >
                  <option value="">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Size Filter */}
              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-3">
                  Size
                </label>
                <select
                  value={selectedSize}
                  onChange={(e) => setSelectedSize(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                >
                  <option value="">All Sizes</option>
                  {sizes.map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </div>

              {/* Color Filter */}
              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-3">
                  Color
                </label>
                <select
                  value={selectedColor}
                  onChange={(e) => setSelectedColor(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                >
                  <option value="">All Colors</option>
                  {colors.map((color) => (
                    <option key={color} value={color}>
                      {color}
                    </option>
                  ))}
                </select>
              </div>

              {/* Price Range Filter */}
              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-3">
                  Price Range
                </label>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-slate-600">Min: ${minPrice}</label>
                    <input
                      type="range"
                      min="0"
                      max="1000"
                      value={minPrice}
                      onChange={(e) => setMinPrice(Number(e.target.value))}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-600">Max: ${maxPrice}</label>
                    <input
                      type="range"
                      min="0"
                      max="1000"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(Number(e.target.value))}
                      className="w-full"
                    />
                  </div>
                </div>
              </div>

              {/* Sort */}
              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-3">
                  Sort By
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
                >
                  <option value="newest">Newest</option>
                  <option value="price">Price: Low to High</option>
                  <option value="name">Name: A to Z</option>
                </select>
              </div>

              {/* Reset Filters */}
              <Button
                onClick={() => {
                  setSelectedCategory("");
                  setSelectedSize("");
                  setSelectedColor("");
                  setMinPrice(0);
                  setMaxPrice(1000);
                  setSortBy("newest");
                  setSearchTerm("");
                }}
                variant="outline"
                className="w-full"
              >
                Reset Filters
              </Button>
            </div>
          </div>

          {/* Products Grid */}
          <div className="lg:col-span-3">
            {isLoading ? (
              <div className="flex justify-center items-center h-96">
                <Loader2 className="w-8 h-8 animate-spin text-slate-900" />
              </div>
            ) : filteredProducts && filteredProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((product) => (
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
                      <p className="text-sm text-slate-600 text-left mb-2">
                        {product.category}
                      </p>
                      <p className="text-lg font-bold text-slate-900 text-left">
                        ${parseFloat(product.price).toFixed(2)}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-96 text-center">
                <p className="text-slate-600 text-lg mb-4">No products found</p>
                <Button
                  onClick={() => {
                    setSelectedCategory("");
                    setSelectedSize("");
                    setSelectedColor("");
                    setMinPrice(0);
                    setMaxPrice(1000);
                    setSortBy("newest");
                    setSearchTerm("");
                  }}
                  className="bg-slate-900 hover:bg-slate-800 text-white"
                >
                  Clear Filters
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
