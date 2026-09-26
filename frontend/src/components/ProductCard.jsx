import React from "react";
import { Link } from "react-router-dom";
import { useCart } from "../contex/CartContext";
import { formatPrice } from "../utils/api";
import "../styles/product.css";

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();

  if (!product) {
    return null;
  }

  const productId = product._id || product.id;
  const imageUrl = Array.isArray(product.imageUrl)
    ? product.imageUrl[0]
    : product.imageUrl;
  const price = formatPrice(product.price);

  return (
    <div className="product-card">
      <Link to={`/product/${productId}`} className="product-image-link">
        <img
          src={imageUrl || product.image || "/shopnest_logo.png.jpeg"}
          alt={product.name}
          className="product-image"
        />
      </Link>
      <div className="product-info">
        <span className="product-category">{product.category || "ShopNest"}</span>
        <h3 className="product-name">{product.name}</h3>
        <p className="product-price">{price}</p>
        <div className="product-actions">
          <button
            type="button"
            className="add-cart-button"
            onClick={() => addToCart(product)}
          >
            Add to Cart
          </button>
          <Link to={`/product/${productId}`} className="view-details-button">
            Details
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
