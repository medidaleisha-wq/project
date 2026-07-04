import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const products = [
  {
    name: "Classic Oxford Shirt",
    description: "Timeless oxford cloth button-up shirt",
    category: "Men",
    price: "79.99",
    images: JSON.stringify(["https://images.unsplash.com/photo-1596362051990-b3f0f2e7c6f7?w=500"]),
    sizes: JSON.stringify(["XS", "S", "M", "L", "XL", "XXL"]),
    colors: JSON.stringify([
      { name: "White", hex: "#FFFFFF" },
      { name: "Blue", hex: "#0066CC" },
      { name: "Black", hex: "#000000" }
    ]),
    stock: 50,
    featured: 1
  },
  {
    name: "Premium Denim Jeans",
    description: "High-quality denim with perfect fit",
    category: "Men",
    price: "89.99",
    images: JSON.stringify(["https://images.unsplash.com/photo-1542272604-787c62d465d1?w=500"]),
    sizes: JSON.stringify(["28", "30", "32", "34", "36", "38"]),
    colors: JSON.stringify([
      { name: "Dark Blue", hex: "#1a3a52" },
      { name: "Light Blue", hex: "#6b9bd1" },
      { name: "Black", hex: "#000000" }
    ]),
    stock: 45,
    featured: 1
  },
  {
    name: "Elegant Silk Blouse",
    description: "Luxurious silk blouse with delicate draping",
    category: "Women",
    price: "119.99",
    images: JSON.stringify(["https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=500"]),
    sizes: JSON.stringify(["XS", "S", "M", "L", "XL"]),
    colors: JSON.stringify([
      { name: "Blush", hex: "#FFB6C1" },
      { name: "White", hex: "#FFFFFF" },
      { name: "Black", hex: "#000000" }
    ]),
    stock: 40,
    featured: 1
  },
  {
    name: "High-Waist Trousers",
    description: "Modern high-waist trousers with perfect tailoring",
    category: "Women",
    price: "99.99",
    images: JSON.stringify(["https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=500"]),
    sizes: JSON.stringify(["XS", "S", "M", "L", "XL"]),
    colors: JSON.stringify([
      { name: "Black", hex: "#000000" },
      { name: "Beige", hex: "#F5F5DC" },
      { name: "Gray", hex: "#808080" }
    ]),
    stock: 35,
    featured: 1
  },
  {
    name: "Colorful Kids T-Shirt",
    description: "Fun and colorful t-shirt designed for kids",
    category: "Kids",
    price: "24.99",
    images: JSON.stringify(["https://images.unsplash.com/photo-1503919545889-48854d7ee213?w=500"]),
    sizes: JSON.stringify(["2T", "3T", "4T", "5T", "6T"]),
    colors: JSON.stringify([
      { name: "Red", hex: "#FF0000" },
      { name: "Blue", hex: "#0066CC" },
      { name: "Yellow", hex: "#FFFF00" }
    ]),
    stock: 80,
    featured: 0
  },
  {
    name: "Durable Kids Jeans",
    description: "Tough and comfortable jeans for active kids",
    category: "Kids",
    price: "44.99",
    images: JSON.stringify(["https://images.unsplash.com/photo-1503919545889-48854d7ee213?w=500"]),
    sizes: JSON.stringify(["2T", "3T", "4T", "5T", "6T"]),
    colors: JSON.stringify([
      { name: "Dark Blue", hex: "#1a3a52" },
      { name: "Light Blue", hex: "#6b9bd1" }
    ]),
    stock: 60,
    featured: 1
  },
  {
    name: "Leather Crossbody Bag",
    description: "Stylish leather crossbody bag for everyday use",
    category: "Accessories",
    price: "129.99",
    images: JSON.stringify(["https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=500"]),
    sizes: JSON.stringify(["One Size"]),
    colors: JSON.stringify([
      { name: "Black", hex: "#000000" },
      { name: "Brown", hex: "#8B4513" },
      { name: "Cognac", hex: "#D2691E" }
    ]),
    stock: 35,
    featured: 1
  },
  {
    name: "Classic Wool Scarf",
    description: "Timeless wool scarf in neutral tones",
    category: "Accessories",
    price: "59.99",
    images: JSON.stringify(["https://images.unsplash.com/photo-1520763185298-1b434c919eba?w=500"]),
    sizes: JSON.stringify(["One Size"]),
    colors: JSON.stringify([
      { name: "Cream", hex: "#FFFDD0" },
      { name: "Gray", hex: "#808080" },
      { name: "Navy", hex: "#001f3f" }
    ]),
    stock: 50,
    featured: 0
  }
];

async function seedDatabase() {
  try {
    const connection = await mysql.createConnection(process.env.DATABASE_URL);
    
    console.log("Connected to database. Inserting sample products...");
    
    for (const product of products) {
      const query = `
        INSERT INTO products (
          name, description, category, price, 
          images, sizes, colors, stock, featured
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;
      
      const values = [
        product.name,
        product.description,
        product.category,
        product.price,
        product.images,
        product.sizes,
        product.colors,
        product.stock,
        product.featured
      ];
      
      await connection.execute(query, values);
      console.log(`✓ Inserted: ${product.name}`);
    }
    
    console.log("\n✓ Sample products added successfully!");
    await connection.end();
  } catch (error) {
    console.error("Error:", error.message);
    process.exit(1);
  }
}

seedDatabase();
