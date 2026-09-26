const path = require("path");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");

const connectDB = require("./config/db");
const User = require("./model/User");
const Product = require("./model/Product");
const Order = require("./model/Order");

dotenv.config({ path: path.join(__dirname, ".env") });

const seedUsers = [
    {
        name: "Admin User",
        email: "admin@shopnest.com",
        password: "admin123",
        role: "admin",
        verified: true
    },
    {
        name: "Rahul Sharma",
        email: "rahul@example.com",
        password: "user123",
        role: "user",
        verified: true
    },
    {
        name: "Priya Patel",
        email: "priya@example.com",
        password: "user123",
        role: "user",
        verified: true
    }
];

const seedProducts = [
    {
        name: "Wireless Bluetooth Headphones",
        description: "Comfortable over-ear headphones with clear sound and long battery life.",
        price: 2499,
        category: "Electronics",
        stock: 35,
        imageUrl: [
            "https://images.unsplash.com/photo-1505740420928-5e560c06d30e"
        ],
        rating: 4.5,
        numReviwes: 18
    },
    {
        name: "Cotton Casual T-Shirt",
        description: "Soft cotton t-shirt for everyday comfort.",
        price: 699,
        category: "Fashion",
        stock: 80,
        imageUrl: [
            "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab"
        ],
        rating: 4.2,
        numReviwes: 31
    },
    {
        name: "Smart Fitness Watch",
        description: "Track steps, heart rate, workouts, and notifications.",
        price: 3999,
        category: "Electronics",
        stock: 22,
        imageUrl: [
            "https://images.unsplash.com/photo-1523275335684-37898b6baf30"
        ],
        rating: 4.7,
        numReviwes: 44
    },
    {
        name: "Ceramic Coffee Mug",
        description: "Minimal ceramic mug for hot coffee, tea, and cocoa.",
        price: 299,
        category: "Home",
        stock: 120,
        imageUrl: [
            "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d"
        ],
        rating: 4.1,
        numReviwes: 12
    },
    {
        name: "Leather Office Backpack",
        description: "Durable backpack with laptop compartment and daily storage.",
        price: 1899,
        category: "Bags",
        stock: 26,
        imageUrl: [
            "https://images.unsplash.com/photo-1553062407-98eeb64c6a62"
        ],
        rating: 4.4,
        numReviwes: 27
    }
];

const seedDatabase = async () => {
    try {
        await connectDB();

        const hashedUsers = await Promise.all(
            seedUsers.map(async (user) => ({
                ...user,
                password: await bcrypt.hash(user.password, 10)
            }))
        );

        await Promise.all(
            hashedUsers.map((user) =>
                User.findOneAndUpdate(
                    { email: user.email },
                    user,
                    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
                )
            )
        );

        await Promise.all(
            seedProducts.map((product) =>
                Product.findOneAndUpdate(
                    { name: product.name },
                    product,
                    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
                )
            )
        );

        const users = await User.find({ email: { $in: seedUsers.map((user) => user.email) } });
        const products = await Product.find({ name: { $in: seedProducts.map((product) => product.name) } });

        const userByEmail = Object.fromEntries(users.map((user) => [user.email, user]));
        const productByName = Object.fromEntries(products.map((product) => [product.name, product]));

        await Order.deleteMany({ paymentId: /^seed_/ });

        const seedOrders = [
            {
                user: userByEmail["rahul@example.com"]._id,
                items: [
                    {
                        product: productByName["Wireless Bluetooth Headphones"]._id,
                        quantity: 1
                    },
                    {
                        product: productByName["Ceramic Coffee Mug"]._id,
                        quantity: 2
                    }
                ],
                totalAmount: 3097,
                address: {
                    fullName: "Rahul Sharma",
                    street: "12 MG Road",
                    city: "Pune",
                    postalCode: "411001",
                    country: "India"
                },
                paymentId: "seed_payment_001",
                status: "delivered"
            },
            {
                user: userByEmail["priya@example.com"]._id,
                items: [
                    {
                        product: productByName["Smart Fitness Watch"]._id,
                        quantity: 1
                    },
                    {
                        product: productByName["Cotton Casual T-Shirt"]._id,
                        quantity: 2
                    }
                ],
                totalAmount: 5397,
                address: {
                    fullName: "Priya Patel",
                    street: "45 Station Road",
                    city: "Ahmedabad",
                    postalCode: "380001",
                    country: "India"
                },
                paymentId: "seed_payment_002",
                status: "processing"
            },
            {
                user: userByEmail["rahul@example.com"]._id,
                items: [
                    {
                        product: productByName["Leather Office Backpack"]._id,
                        quantity: 1
                    }
                ],
                totalAmount: 1899,
                address: {
                    fullName: "Rahul Sharma",
                    street: "12 MG Road",
                    city: "Pune",
                    postalCode: "411001",
                    country: "India"
                },
                paymentId: "seed_payment_003",
                status: "shipped"
            }
        ];

        await Order.insertMany(seedOrders);

        console.log("Dummy data seeded successfully");
        console.log("Admin login: admin@shopnest.com / admin123");
        console.log("User login: rahul@example.com / user123");
    } catch (error) {
        console.error("Seed failed:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

seedDatabase();
