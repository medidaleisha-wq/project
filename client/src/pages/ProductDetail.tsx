import { Button } from "@/components/ui/button";
import { useLocation, useParams } from "wouter";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { Loader2, ShoppingBag, User, LogOut, ChevronLeft } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { toast } from "sonner";

export default function ProductDetail() {
  const [, navigate] = useLocation();
  const { id } = useParams();
  const { user, isAuthenticated, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const productId = parseInt(id || "0", 10);
  const { data: product, isLoading } = trpc.products.getById.useQuery({
    id: productId,
  });

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [quantity, setQuantity] = useState(1);

  const addToCartMutation = trpc.cart.addItem.useMutation({
    onSuccess: () => {
      toast.success("Added to cart!");
      setQuantity(1);
      setSelectedSize("");
      setSelectedColor("");
    },
    onError: (error) => {
      toast.error("Failed to add to cart");
    },
  });

  const handleLogout = async () => {
    setIsLoggingOut(true);
    await logout();
  };

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      window.location.href = getLoginUrl();
      return;
    }

    if (!selectedSize || !selectedColor) {
      toast.error("Please select size and color");
      return;
    }

    addToCartMutation.mutate({
      productId,
      quantity,
      selectedSize,
      selectedColor,
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <Loader2 className="w-8 h-8 animate-spin text-slate-900" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white">
        <p className="text-slate-600 text-lg mb-4">Product not found</p>
        <Button
          onClick={() => navigate("/catalog")}
          className="bg-slate-900 hover:bg-slate-800 text-white"
        >
          Back to Catalog
        </Button>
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
        <button
          onClick={() => navigate("/catalog")}
          className="flex items-center gap-2 text-slate-600 hover:text-slate-900 mb-8 transition"
        >
          <ChevronLeft className="w-5 h-5" />
          Back to Catalog
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Image Gallery */}
          <div>
            <div className="aspect-square bg-slate-200 rounded-lg overflow-hidden mb-4">
              {product.images && product.images.length > 0 ? (
                <img
                  src={product.images[selectedImage]}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400">
                  No Image
                </div>
              )}
            </div>

            {product.images && product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {product.images.map((image, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`aspect-square rounded-lg overflow-hidden border-2 transition ${
                      selectedImage === idx
                        ? "border-slate-900"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${product.name} ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">
              {product.name}
            </h1>

            <p className="text-slate-600 mb-6">{product.category}</p>

            <div className="mb-8">
              <p className="text-3xl font-bold text-slate-900">
                ${parseFloat(product.price).toFixed(2)}
              </p>
              {product.originalPrice && (
                <p className="text-lg text-slate-500 line-through">
                  ${parseFloat(product.originalPrice).toFixed(2)}
                </p>
              )}
            </div>

            {product.description && (
              <p className="text-slate-700 mb-8 leading-relaxed">
                {product.description}
              </p>
            )}

            {/* Size Selector */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-slate-900 mb-3">
                Size
              </label>
              <div className="grid grid-cols-4 gap-2">
                {product.sizes && product.sizes.length > 0 ? (
                  product.sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`py-2 px-3 rounded-lg border-2 font-medium transition ${
                        selectedSize === size
                          ? "border-slate-900 bg-slate-900 text-white"
                          : "border-slate-300 text-slate-900 hover:border-slate-900"
                      }`}
                    >
                      {size}
                    </button>
                  ))
                ) : (
                  <p className="text-slate-600">No sizes available</p>
                )}
              </div>
            </div>

            {/* Color Picker */}
            <div className="mb-8">
              <label className="block text-sm font-semibold text-slate-900 mb-3">
                Color
              </label>
              <div className="flex flex-wrap gap-3">
                {product.colors && product.colors.length > 0 ? (
                  product.colors.map((color) => (
                    <button
                      key={color.name}
                      onClick={() => setSelectedColor(color.name)}
                      className={`w-10 h-10 rounded-full border-2 transition ${
                        selectedColor === color.name
                          ? "border-slate-900 ring-2 ring-slate-900 ring-offset-2"
                          : "border-slate-300 hover:border-slate-900"
                      }`}
                      style={{ backgroundColor: color.hex }}
                      title={color.name}
                    />
                  ))
                ) : (
                  <p className="text-slate-600">No colors available</p>
                )}
              </div>
              {selectedColor && (
                <p className="text-sm text-slate-600 mt-2">Selected: {selectedColor}</p>
              )}
            </div>

            {/* Quantity */}
            <div className="mb-8">
              <label className="block text-sm font-semibold text-slate-900 mb-3">
                Quantity
              </label>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-3 py-2 border border-slate-300 rounded-lg hover:border-slate-900 transition"
                >
                  −
                </button>
                <span className="text-lg font-semibold w-8 text-center">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="px-3 py-2 border border-slate-300 rounded-lg hover:border-slate-900 transition"
                >
                  +
                </button>
              </div>
            </div>

            {/* Add to Cart Button */}
            <Button
              onClick={handleAddToCart}
              disabled={addToCartMutation.isPending}
              size="lg"
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-6 text-lg"
            >
              {addToCartMutation.isPending ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Adding...
                </>
              ) : (
                "Add to Cart"
              )}
            </Button>

            {/* Stock Info */}
            <p className="text-sm text-slate-600 mt-4 text-center">
              {product.stock > 0 ? (
                <span className="text-green-600 font-medium">{product.stock} in stock</span>
              ) : (
                <span className="text-red-600 font-medium">Out of stock</span>
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
