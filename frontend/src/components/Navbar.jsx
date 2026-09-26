import React, { useContext } from "react";
import { Link, NavLink } from "react-router-dom";
import { AuthContext } from "../contex/AuthContex";
import { useCart } from "../contex/CartContext";
import "../styles/navbar.css";

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const { cartSummary } = useCart();

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/" className="brand-link">
          <img src="/shopnest_logo.png.jpeg" alt="ShopNest Logo" className="navbar-logo" />
          <div className="brand-text">
            <span className="brand-name">ShopNest</span>
            <span className="brand-tagline">Smart shopping starts here</span>
          </div>
        </Link>
      </div>

      <ul className="navbar-links">
        <li><NavLink to="/">Home</NavLink></li>
        <li><NavLink to="/shop">Shop</NavLink></li>
        <li><NavLink to="/deals">Deals</NavLink></li>
        <li><NavLink to="/orders">Orders</NavLink></li>
        <li><NavLink to="/profile">Profile</NavLink></li>
        <li><NavLink to="/admin">Admin</NavLink></li>
        <li><NavLink to="/contact">Contact</NavLink></li>
      </ul>

      <div className="navbar-actions">
        <Link to="/cart" className="cart-link">
          Cart
          <span className="cart-count">{cartSummary.count}</span>
        </Link>

        {user ? (
          <>
            <Link to="/profile" className="profile-link">
              Hi, {user.name || "User"}
            </Link>
            <Link to="/admin" className="admin-link">
              Dashboard
            </Link>
            <button type="button" className="logout-button" onClick={logout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="login-link">Login</Link>
            <Link to="/signup" className="signup-link">Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
