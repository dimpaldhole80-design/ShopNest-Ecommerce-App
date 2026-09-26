import React, { useContext } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../contex/AuthContex";

const Profile = () => {
  const { user, logout } = useContext(AuthContext);

  if (!user) {
    return (
      <main className="page">
        <section className="empty-state">
          <h1>Login to view your profile</h1>
          <p>Your profile, cart, and orders will be easier to manage after login.</p>
          <Link to="/login" className="primary-button">Login</Link>
        </section>
      </main>
    );
  }

  return (
    <main className="page">
      <section className="profile-panel">
        <p className="eyebrow">My account</p>
        <h1>{user.name}</h1>
        <div className="info-list">
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>Role:</strong> {user.role || "user"}</p>
        </div>
        <div className="hero-actions">
          <Link to="/orders" className="primary-button">My Orders</Link>
          {user.role === "admin" && <Link to="/admin" className="secondary-button">Admin Dashboard</Link>}
          <button type="button" className="secondary-button" onClick={logout}>Logout</button>
        </div>
      </section>
    </main>
  );
};

export default Profile;
