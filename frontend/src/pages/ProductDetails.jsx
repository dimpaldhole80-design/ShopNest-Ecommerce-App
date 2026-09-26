import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useCart } from "../contex/CartContext";
import { apiRequest, formatPrice } from "../utils/api";

const ProductDetails = () => {
  const { id } = useParams();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("Loading product...");

  useEffect(() => {
    apiRequest(`/api/products/${id}`)
      .then((data) => {
        setProduct(data);
        setMessage("");
      })
      .catch(() => {
        setMessage("Product not found. Return to shop and choose another item.");
      });
  }, [id]);

  if (!product) {
    return (
      <main className="page">
        <section className="empty-state">
          <h1>{message}</h1>
          <Link to="/shop" className="primary-button">Back to Shop</Link>
        </section>
      </main>
    );
  }

  const imageUrl = Array.isArray(product.imageUrl) ? product.imageUrl[0] : product.imageUrl;

  return (
    <main className="page">
      <section className="product-detail">
        <div className="product-detail-image">
          <img src={imageUrl || product.image || "/shopnest_logo.png.jpeg"} alt={product.name} />
        </div>
        <div className="product-detail-info">
          <p className="eyebrow">{product.category || "ShopNest product"}</p>
          <h1>{product.name}</h1>
          <p className="detail-price">{formatPrice(product.price)}</p>
          <p className="muted-text">{product.description || "A quality product from ShopNest."}</p>
          <p className="stock-text">
            {Number(product.stock || 0) > 0 ? `${product.stock} in stock` : "Available now"}
          </p>

          <div className="quantity-row">
            <label htmlFor="quantity">Quantity</label>
            <input
              id="quantity"
              type="number"
              min="1"
              value={quantity}
              onChange={(event) => setQuantity(Number(event.target.value || 1))}
            />
          </div>

          <div className="hero-actions">
            <button
              type="button"
              className="primary-button"
              onClick={() => addToCart(product, quantity)}
            >
              Add to Cart
            </button>
            <Link to="/cart" className="secondary-button">Go to Cart</Link>
          </div>
        </div>
      </section>
    </main>
  );
};

export default ProductDetails;
