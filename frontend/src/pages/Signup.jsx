import React, { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../contex/AuthContex";
import { apiRequest } from "../utils/api";

const Signup = () => {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [message, setMessage] = useState("");

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("Creating your account...");

    try {
      const userData = await apiRequest("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(form),
      });
      login(userData);
      navigate("/profile");
    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <main className="page auth-page">
      <section className="auth-card">
        <p className="eyebrow">Join ShopNest</p>
        <h1>Create Account</h1>
        <form onSubmit={handleSubmit} className="form-stack">
          <label>
            Name
            <input name="name" value={form.name} onChange={handleChange} required />
          </label>
          <label>
            Email
            <input type="email" name="email" value={form.email} onChange={handleChange} required />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              value={form.password}
              minLength="6"
              onChange={handleChange}
              required
            />
          </label>
          {message && <p className="form-message">{message}</p>}
          <button type="submit" className="primary-button full-width">Sign Up</button>
        </form>
        <p className="muted-text">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </section>
    </main>
  );
};

export default Signup;
