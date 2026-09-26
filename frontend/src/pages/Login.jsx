import React, { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../contex/AuthContex";
import { apiRequest } from "../utils/api";

const Login = () => {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [message, setMessage] = useState("");

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("Signing in...");

    try {
      const userData = await apiRequest("/api/auth/login", {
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
        <p className="eyebrow">Welcome back</p>
        <h1>Login</h1>
        <form onSubmit={handleSubmit} className="form-stack">
          <label>
            Email
            <input type="email" name="email" value={form.email} onChange={handleChange} required />
          </label>
          <label>
            Password
            <input type="password" name="password" value={form.password} onChange={handleChange} required />
          </label>
          {message && <p className="form-message">{message}</p>}
          <button type="submit" className="primary-button full-width">Login</button>
        </form>

        <p className="muted-text">
          New here? <Link to="/signup">Create an account</Link>
        </p>
        <p className="helper-text">
          Seed admin: admin@shopnest.com / admin123
        </p>
      </section>
    </main>
  );
};

export default Login;
