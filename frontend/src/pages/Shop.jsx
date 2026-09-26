import React, { useEffect, useMemo, useState } from "react";
import ProductCard from "../components/ProductCard";
import { apiRequest } from "../utils/api";

const Shop = ({ dealsOnly = false }) => {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("Loading products...");

  useEffect(() => {
    let mounted = true;

    apiRequest("/api/products")
      .then((data) => {
        if (!mounted) return;
        setProducts(Array.isArray(data) ? data : []);
        setStatus(data.length ? "" : "No products added yet. Admin can add products from the dashboard.");
      })
      .catch(() => {
        if (!mounted) return;
        setProducts([]);
        setStatus("Backend is not connected. Start the backend server to load products.");
      });

    return () => {
      mounted = false;
    };
  }, []);

  const categories = useMemo(
    () => ["All", ...new Set(products.map((product) => product.category).filter(Boolean))],
    [products]
  );

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchesCategory = category === "All" || product.category === category;
    const matchesDeals = !dealsOnly || Number(product.price) < 2500;

    return matchesSearch && matchesCategory && matchesDeals;
  });

  return (
    <main className="page">
      <section className="shop-toolbar">
        <div>
          <p className="eyebrow">{dealsOnly ? "Limited offers" : "All products"}</p>
          <h1>{dealsOnly ? "Today's Deals" : "Shop Products"}</h1>
          <p className="muted-text">{status || "Browse products from your ShopNest catalog."}</p>
        </div>

        <div className="shop-controls">
          <input
            type="search"
            placeholder="Search products"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            {categories.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </div>
      </section>

      {filteredProducts.length ? (
        <section className="product-grid">
          {filteredProducts.map((product) => (
            <ProductCard key={product._id || product.id} product={product} />
          ))}
        </section>
      ) : (
        <section className="empty-state">
          <h2>No products found</h2>
          <p>{status || "Try another search or category."}</p>
        </section>
      )}
    </main>
  );
};

export default Shop;
