import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ProductCard from "../components/ProductCard";
import { apiRequest } from "../utils/api";

const Home = () => {
    const [products, setProducts] = useState([]);

    useEffect(() => {
        apiRequest("/api/products")
            .then((data) => setProducts(Array.isArray(data) ? data.slice(0, 4) : []))
            .catch(() => setProducts([]));
    }, []);

    return (
        <>
            <section className="hero-section">
                <div className="hero-content">
                    <p className="eyebrow">Fresh deals every day</p>
                    <h1>Welcome to ShopNest</h1>
                    <p>
                        Discover useful products, easy checkout, and a smoother shopping
                        experience for everyday needs.
                    </p>
                    <div className="hero-actions">
                        <Link to="/shop" className="primary-button">Shop Now</Link>
                        <Link to="/deals" className="secondary-button">View Deals</Link>
                    </div>
                </div>
            </section>

            <section className="page-section">
                <div className="section-heading">
                    <p className="eyebrow">Popular picks</p>
                    <h2>Featured Products</h2>
                </div>
                {products.length ? (
                    <div className="product-grid">
                        {products.map((product) => (
                            <ProductCard key={product._id || product.id} product={product} />
                        ))}
                    </div>
                ) : (
                    <div className="empty-state">
                        <h2>No featured products yet</h2>
                        <p>Add products from the admin dashboard to show them here.</p>
                    </div>
                )}
            </section>
        </>
    );
};

export default Home;
