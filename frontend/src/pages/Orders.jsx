import React, { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../contex/AuthContex";
import { apiRequest, formatPrice } from "../utils/api";

const Orders = () => {
  const { user } = useContext(AuthContext);
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState("Loading orders...");

  useEffect(() => {
    if (!user) {
      setMessage("Login to see your orders.");
      return;
    }

    apiRequest("/api/orders/myorders")
      .then((data) => {
        setOrders(data);
        setMessage(data.length ? "" : "No orders yet.");
      })
      .catch((error) => setMessage(error.message));
  }, [user]);

  return (
    <main className="page">
      <section className="section-heading">
        <p className="eyebrow">Purchase history</p>
        <h1>My Orders</h1>
        {message && <p className="muted-text">{message}</p>}
      </section>

      {!user ? (
        <Link to="/login" className="primary-button">Login</Link>
      ) : (
        <section className="table-panel">
          {orders.map((order) => (
            <article className="order-row" key={order._id}>
              <div>
                <strong>Order #{order._id.slice(-6)}</strong>
                <p>{new Date(order.createdAt || Date.now()).toLocaleDateString()}</p>
              </div>
              <span className="status-pill">{order.status}</span>
              <strong>{formatPrice(order.totalAmount)}</strong>
            </article>
          ))}
        </section>
      )}
    </main>
  );
};

export default Orders;
