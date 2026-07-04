import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const products = [
  // Men's Collection
  {
    name: "Classic Oxford Shirt",
    description: "Timeless oxford cloth button-up shirt perfect for any occasion",
    category: "Men",
    price: "79.99",
    originalPrice: "99.99",
    images: ["https://images.unsplash.com/photo-1596362051990-b3f0f2e7c6f7?w=500"],
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    colors: [
      { name: "White", hex: "#FFFFFF" },
      { name: "Blue", hex: "#0066CC" },
      { name: "Black", hex: "#000000" }
    ],
    stock: 50,
    featured: true
  },
  {
    name: "Premium Denim Jeans",
    description: "High-quality denim with perfect fit and comfort",
    category: "Men",
    price: "89.99",
    originalPrice: "129.99",
    images: ["https://images.unsplash.com/photo-1542272604-787c62d465d1?w=500"],
    sizes: ["28", "30", "32", "34", "36", "38"],
    colors: [
      { name: "Dark Blue", hex: "#1a3a52" },
      { name: "Light Blue", hex: "#6b9bd1" },
      { name: "Black", hex: "#000000" }
    ],
    stock: 45,
    featured: true
  },
  {
    name: "Casual Cotton T-Shirt",
    description: "Comfortable everyday t-shirt in premium cotton",
    category: "Men",
    price: "29.99",
    originalPrice: "39.99",
    images: ["https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500"],
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    colors: [
      { name: "White", hex: "#FFFFFF" },
      { name: "Black", hex: "#000000" },
      { name: "Gray", hex: "#808080" }
    ],
    stock: 100,
    featured: false
  },
  {
    name: "Wool Blazer",
    description: "Sophisticated wool blazer for professional settings",
    category: "Men",
    price: "199.99",
    originalPrice: "299.99",
    images: ["https://images.unsplash.com/photo-1591047990975-86b8b1a5f9c6?w=500"],
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Navy", hex: "#001f3f" },
      { name: "Charcoal", hex: "#36454F" },
      { name: "Black", hex: "#000000" }
    ],
    stock: 30,
    featured: true
  },

  // Women's Collection
  {
    name: "Elegant Silk Blouse",
    description: "Luxurious silk blouse with delicate draping",
    category: "Women",
    price: "119.99",
    originalPrice: "159.99",
    images: ["https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=500"],
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: [
      { name: "Blush", hex: "#FFB6C1" },
      { name: "White", hex: "#FFFFFF" },
      { name: "Black", hex: "#000000" }
    ],
    stock: 40,
    featured: true
  },
  {
    name: "High-Waist Trousers",
    description: "Modern high-waist trousers with perfect tailoring",
    category: "Women",
    price: "99.99",
    originalPrice: "149.99",
    images: ["https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=500"],
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: [
      { name: "Black", hex: "#000000" },
      { name: "Beige", hex: "#F5F5DC" },
      { name: "Gray", hex: "#808080" }
    ],
    stock: 35,
    featured: true
  },
  {
    name: "Flowy Midi Dress",
    description: "Comfortable and stylish midi dress for any season",
    category: "Women",
    price: "89.99",
    originalPrice: "129.99",
    images: ["https://images.unsplash.com/photo-1595777707802-221b42c0bbb2?w=500"],
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: [
      { name: "Navy", hex: "#001f3f" },
      { name: "White", hex: "#FFFFFF" },
      { name: "Burgundy", hex: "#800020" }
    ],
    stock: 50,
    featured: false
  },
  {
    name: "Cashmere Sweater",
    description: "Ultra-soft cashmere sweater for ultimate comfort",
    category: "Women",
    price: "179.99",
    originalPrice: "249.99",
    images: ["https://images.unsplash.com/photo-1591195853828-11db59a44f6b?w=500"],
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: [
      { name: "Cream", hex: "#FFFDD0" },
      { name: "Black", hex: "#000000" },
      { name: "Gray", hex: "#808080" }
    ],
    stock: 25,
    featured: true
  },

  // Kids Collection
  {
    name: "Colorful Kids T-Shirt",
    description: "Fun and colorful t-shirt designed for kids",
    category: "Kids",
    price: "24.99",
    originalPrice: "34.99",
    images: ["https://images.unsplash.com/photo-1503919545889-48854d7ee213?w=500"],
    sizes: ["2T", "3T", "4T", "5T", "6T"],
    colors: [
      { name: "Red", hex: "#FF0000" },
      { name: "Blue", hex: "#0066CC" },
      { name: "Yellow", hex: "#FFFF00" }
    ],
    stock: 80,
    featured: false
  },
  {
    name: "Durable Kids Jeans",
    description: "Tough and comfortable jeans for active kids",
    category: "Kids",
    price: "44.99",
    originalPrice: "64.99",
    images: ["https://images.unsplash.com/photo-1503919545889-48854d7ee213?w=500"],
    sizes: ["2T", "3T", "4T", "5T", "6T"],
    colors: [
      { name: "Dark Blue", hex: "#1a3a52" },
      { name: "Light Blue", hex: "#6b9bd1" }
    ],
    stock: 60,
    featured: true
  },
  {
    name: "Cozy Kids Hoodie",
    description: "Warm and cozy hoodie perfect for any season",
    category: "Kids",
    price: "49.99",
    originalPrice: "69.99",
    images: ["https://images.unsplash.com/photo-1503919545889-48854d7ee213?w=500"],
    sizes: ["2T", "3T", "4T", "5T", "6T"],
    colors: [
      { name: "Gray", hex: "#808080" },
      { name: "Navy", hex: "#001f3f" },
      { name: "Pink", hex: "#FFC0CB" }
    ],
    stock: 55,
    featured: false
  },

  // Accessories Collection
  {
    name: "Leather Crossbody Bag",
    description: "Stylish leather crossbody bag for everyday use",
    category: "Accessories",
    price: "129.99",
    originalPrice: "179.99",
    images: ["https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=500"],
    sizes: ["One Size"],
    colors: [
      { name: "Black", hex: "#000000" },
      { name: "Brown", hex: "#8B4513" },
      { name: "Cognac", hex: "#D2691E" }
    ],
    stock: 35,
    featured: true
  },
  {
    name: "Classic Wool Scarf",
    description: "Timeless wool scarf in neutral tones",
    category: "Accessories",
    price: "59.99",
    originalPrice: "79.99",
    images: ["https://images.unsplash.com/photo-1520763185298-1b434c919eba?w=500"],
    sizes: ["One Size"],
    colors: [
      { name: "Cream", hex: "#FFFDD0" },
      { name: "Gray", hex: "#808080" },
      { name: "Navy", hex: "#001f3f" }
    ],
    stock: 50,
    featured: false
  },
  {
    name: "Stainless Steel Watch",
    description: "Elegant stainless steel watch with premium movement",
    category: "Accessories",
    price: "199.99",
    originalPrice: "299.99",
    images: ["https://images.unsplash.com/photo-1523293182086-7651a899d37f?w=500"],
    sizes: ["One Size"],
    colors: [
      { name: "Silver", hex: "#C0C0C0" },
      { name: "Gold", hex: "#FFD700" },
      { name: "Rose Gold", hex: "#B76E79" }
    ],
    stock: 40,
    featured: true
  },
  {
    name: "Premium Leather Belt",
    description: "Versatile leather belt suitable for any outfit",
    category: "Accessories",
    price: "79.99",
    originalPrice: "99.99",
    images: ["https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500"],
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Black", hex: "#000000" },
      { name: "Brown", hex: "#8B4513" }
    ],
    stock: 45,
    featured: false
  }
];

async function seedDatabase() {
  try {
    const connection = await mysql.createConnection(process.env.DATABASE_URL);
    
    console.log("Connected to database. Seeding products...");
    
    for (const product of products) {
      const query = `
        INSERT INTO products (
          name, description, category, price, originalPrice, 
          images, sizes, colors, stock, featured
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;
      
      const values = [
        product.name,
        product.description,
        product.category,
        product.price,
        product.originalPrice,
        JSON.stringify(product.images),
        JSON.stringify(product.sizes),
        JSON.stringify(product.colors),
        product.stock,
        product.featured ? 1 : 0
      ];
      
      await connection.execute(query, values);
      console.log(`✓ Inserted: ${product.name}`);
    }
    
    console.log("\n✓ Database seeding completed successfully!");
    await connection.end();
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
}

seedDatabase();
