import React, { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../contex/AuthContex";
import { useCart } from "../contex/CartContext";
import { apiRequest, formatPrice } from "../utils/api";

const emptyAddress = {
  fullName: "",
  street: "",
  city: "",
  postalCode: "",
  country: "India",
};

const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

const Cart = () => {
  const { cartItems, cartSummary, updateQuantity, removeFromCart, clearCart } = useCart();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [address, setAddress] = useState(emptyAddress);
  const [message, setMessage] = useState("");
  const [placingOrder, setPlacingOrder] = useState(false);

  const handleAddressChange = (event) => {
    setAddress({ ...address, [event.target.name]: event.target.value });
  };

  const createShopNestOrder = async (paymentId) => {
    await apiRequest("/api/orders", {
      method: "POST",
      body: JSON.stringify({
        items: cartItems.map((item) => ({
          product: item.id,
          quantity: item.quantity,
        })),
        totalAmount: cartSummary.total,
        address,
        paymentId,
      }),
    });

    clearCart();
    navigate("/orders");
  };

  const startPayment = async () => {
    const scriptLoaded = await loadRazorpayScript();

    if (!scriptLoaded) {
      throw new Error("Unable to load Razorpay checkout. Check your internet connection.");
    }

    const paymentConfig = await apiRequest("/api/payments/config");
    const paymentOrder = await apiRequest("/api/payments/order", {
      method: "POST",
      body: JSON.stringify({ amount: cartSummary.total }),
    });

    return new Promise((resolve, reject) => {
      const razorpay = new window.Razorpay({
        key: paymentConfig.keyId,
        amount: paymentOrder.order.amount,
        currency: paymentOrder.order.currency,
        name: "ShopNest",
        description: "ShopNest order payment",
        order_id: paymentOrder.order.id,
        prefill: {
          name: address.fullName || user?.name || "",
          email: user?.email || "",
        },
        notes: {
          city: address.city,
          postalCode: address.postalCode,
        },
        theme: {
          color: "#f97316",
        },
        handler: async (response) => {
          try {
            await apiRequest("/api/payments/verify", {
              method: "POST",
              body: JSON.stringify(response),
            });
            resolve(response.razorpay_payment_id);
          } catch (error) {
            reject(error);
          }
        },
        modal: {
          ondismiss: () => reject(new Error("Payment was cancelled.")),
        },
      });

      razorpay.open();
    });
  };

  const placeOrder = async (event) => {
    event.preventDefault();

    if (!user) {
      navigate("/login");
      return;
    }

    if (user.token === "demo-token") {
      setMessage("This saved session cannot create backend orders. Please login again with a real account.");
      return;
    }

    const hasInvalidProduct = cartItems.some((item) => !/^[a-f\d]{24}$/i.test(item.id));
    if (hasInvalidProduct) {
      setMessage("Your cart has old demo items. Remove them and add products from the shop again.");
      return;
    }

    setPlacingOrder(true);
    setMessage("Starting secure payment...");

    try {
      const paymentId = await startPayment();
      setMessage("Payment successful. Creating order...");
      await createShopNestOrder(paymentId);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setPlacingOrder(false);
    }
  };

  if (!cartItems.length) {
    return (
      <main className="page">
        <section className="empty-state">
          <h1>Your cart is empty</h1>
          <p>Add products to your cart and they will appear here.</p>
          <Link to="/shop" className="primary-button">Start Shopping</Link>
        </section>
      </main>
    );
  }

  return (
    <main className="page">
      <section className="section-heading">
        <p className="eyebrow">Checkout</p>
        <h1>Your Cart</h1>
      </section>

      <section className="cart-layout">
        <div className="cart-list">
          {cartItems.map((item) => (
            <article className="cart-item" key={item.id}>
              <img src={item.imageUrl} alt={item.name} />
              <div>
                <h3>{item.name}</h3>
                <p>{formatPrice(item.price)}</p>
              </div>
              <input
                type="number"
                min="1"
                value={item.quantity}
                onChange={(event) => updateQuantity(item.id, Number(event.target.value))}
              />
              <strong>{formatPrice(item.price * item.quantity)}</strong>
              <button type="button" className="text-button" onClick={() => removeFromCart(item.id)}>
                Remove
              </button>
            </article>
          ))}
        </div>

        <aside className="summary-panel">
          <h2>Order Summary</h2>
          <div className="summary-row">
            <span>Items</span>
            <strong>{cartSummary.count}</strong>
          </div>
          <div className="summary-row">
            <span>Total</span>
            <strong>{formatPrice(cartSummary.total)}</strong>
          </div>
          {message && <p className="form-message">{message}</p>}

          {user ? (
            <form className="checkout-form" onSubmit={placeOrder}>
              <h3>Delivery Address</h3>
              <input
                name="fullName"
                placeholder="Full name"
                value={address.fullName}
                onChange={handleAddressChange}
                required
              />
              <input
                name="street"
                placeholder="Street address"
                value={address.street}
                onChange={handleAddressChange}
                required
              />
              <div className="form-grid">
                <input
                  name="city"
                  placeholder="City"
                  value={address.city}
                  onChange={handleAddressChange}
                  required
                />
                <input
                  name="postalCode"
                  placeholder="Postal code"
                  value={address.postalCode}
                  onChange={handleAddressChange}
                  required
                />
              </div>
              <input
                name="country"
                placeholder="Country"
                value={address.country}
                onChange={handleAddressChange}
                required
              />
              <p className="payment-note">
                Payment will open in Razorpay. Add keys in backend .env before testing live checkout.
              </p>
              <button type="submit" className="primary-button full-width" disabled={placingOrder}>
                {placingOrder ? "Processing..." : "Pay & Place Order"}
              </button>
            </form>
          ) : (
            <Link to="/login" className="primary-button full-width">Login to Checkout</Link>
          )}

          <button type="button" className="secondary-button full-width" onClick={clearCart}>
            Clear Cart
          </button>
        </aside>
      </section>
    </main>
  );
};

export default Cart;
