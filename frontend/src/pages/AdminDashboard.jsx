import React, { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../contex/AuthContex";
import { apiRequest, formatPrice } from "../utils/api";

const emptyForm = {
  name: "",
  description: "",
  price: "",
  category: "",
  stock: "",
  imageUrl: "",
  image: null,
};

const getFirstImage = (product) => {
  if (Array.isArray(product.imageUrl)) {
    return product.imageUrl[0] || "";
  }

  return product.imageUrl || "";
};

const AdminDashboard = () => {
  const { user } = useContext(AuthContext);
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const isAdmin = user?.role === "admin";

  const stats = useMemo(
    () => ({
      products: products.length,
      users: users.length,
      orders: orders.length,
      revenue: orders.reduce((total, order) => total + Number(order.totalAmount || 0), 0),
    }),
    [orders, products, users]
  );

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;

    setMessage("Loading admin data...");
    const [productResult, userResult, orderResult] = await Promise.allSettled([
      apiRequest("/api/products"),
      apiRequest("/api/auth/users"),
      apiRequest("/api/orders"),
    ]);

    setProducts(productResult.status === "fulfilled" ? productResult.value : []);
    setUsers(userResult.status === "fulfilled" ? userResult.value : []);
    setOrders(orderResult.status === "fulfilled" ? orderResult.value : []);
    setMessage("Admin data ready.");
  }, [isAdmin]);

  useEffect(() => {
    if (!isAdmin) {
      setMessage("Login as admin to manage ShopNest.");
      return;
    }

    loadAdminData();
  }, [isAdmin, loadAdminData]);

  const handleChange = (event) => {
    const { name, value, files } = event.target;
    setForm((current) => ({
      ...current,
      [name]: files ? files[0] : value,
    }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const startEdit = (product) => {
    setEditingId(product._id);
    setForm({
      name: product.name || "",
      description: product.description || "",
      price: product.price || "",
      category: product.category || "",
      stock: product.stock || "",
      imageUrl: getFirstImage(product),
      image: null,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const buildProductPayload = () => {
    const payload = new FormData();
    payload.append("name", form.name);
    payload.append("description", form.description);
    payload.append("price", form.price);
    payload.append("category", form.category);
    payload.append("stock", form.stock);

    if (form.imageUrl) {
      payload.append("imageUrl", form.imageUrl);
    }

    if (form.image) {
      payload.append("image", form.image);
    }

    return payload;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage(editingId ? "Updating product..." : "Adding product...");

    try {
      await apiRequest(editingId ? `/api/products/${editingId}` : "/api/products", {
        method: editingId ? "PUT" : "POST",
        body: buildProductPayload(),
      });
      resetForm();
      await loadAdminData();
      setMessage(editingId ? "Product updated successfully." : "Product added successfully.");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (productId) => {
    const confirmed = window.confirm("Delete this product?");
    if (!confirmed) return;

    setMessage("Deleting product...");

    try {
      await apiRequest(`/api/products/${productId}`, { method: "DELETE" });
      await loadAdminData();
      setMessage("Product deleted successfully.");
    } catch (error) {
      setMessage(error.message);
    }
  };

  if (!isAdmin) {
    return (
      <main className="page">
        <section className="empty-state">
          <h1>Admin Access</h1>
          <p>{message}</p>
          <Link to="/login" className="primary-button">Login as Admin</Link>
        </section>
      </main>
    );
  }

  return (
    <main className="page">
      <section className="section-heading admin-heading">
        <div>
          <p className="eyebrow">Control center</p>
          <h1>Admin Dashboard</h1>
          <p className="muted-text">{message}</p>
        </div>
        <Link to="/shop" className="secondary-button">View Shop</Link>
      </section>

      <section className="stats-grid">
        <div><span>Products</span><strong>{stats.products}</strong></div>
        <div><span>Users</span><strong>{stats.users}</strong></div>
        <div><span>Orders</span><strong>{stats.orders}</strong></div>
        <div><span>Revenue</span><strong>{formatPrice(stats.revenue)}</strong></div>
      </section>

      <section className="admin-layout">
        <form className="admin-form" onSubmit={handleSubmit}>
          <div>
            <p className="eyebrow">{editingId ? "Edit product" : "New product"}</p>
            <h2>{editingId ? "Update Product" : "Add Product"}</h2>
          </div>

          <label>
            Product Name
            <input name="name" value={form.name} onChange={handleChange} required />
          </label>

          <label>
            Description
            <textarea
              name="description"
              rows="4"
              value={form.description}
              onChange={handleChange}
              required
            />
          </label>

          <div className="form-grid">
            <label>
              Price
              <input type="number" name="price" min="0" value={form.price} onChange={handleChange} required />
            </label>
            <label>
              Stock
              <input type="number" name="stock" min="0" value={form.stock} onChange={handleChange} required />
            </label>
          </div>

          <label>
            Category
            <input name="category" value={form.category} onChange={handleChange} required />
          </label>

          <label>
            Image URL
            <input name="imageUrl" value={form.imageUrl} onChange={handleChange} placeholder="https://..." />
          </label>

          <label>
            Upload Image
            <input type="file" name="image" accept="image/*" onChange={handleChange} />
          </label>

          <div className="admin-form-actions">
            <button type="submit" className="primary-button" disabled={loading}>
              {editingId ? "Update Product" : "Add Product"}
            </button>
            {editingId && (
              <button type="button" className="secondary-button" onClick={resetForm}>
                Cancel
              </button>
            )}
          </div>
        </form>

        <section className="table-panel product-manager">
          <h2>Product Inventory</h2>
          {products.length ? (
            products.map((product) => (
              <article className="admin-product-row" key={product._id}>
                <img src={getFirstImage(product) || "/shopnest_logo.png.jpeg"} alt={product.name} />
                <div>
                  <strong>{product.name}</strong>
                  <p>{product.category || "Uncategorized"} - {product.stock || 0} stock</p>
                </div>
                <strong>{formatPrice(product.price)}</strong>
                <div className="row-actions">
                  <button type="button" className="secondary-button" onClick={() => startEdit(product)}>
                    Edit
                  </button>
                  <button type="button" className="danger-button" onClick={() => handleDelete(product._id)}>
                    Delete
                  </button>
                </div>
              </article>
            ))
          ) : (
            <div className="empty-inline">
              <h3>No products yet</h3>
              <p>Add your first product using the form.</p>
            </div>
          )}
        </section>
      </section>
    </main>
  );
};

export default AdminDashboard;
