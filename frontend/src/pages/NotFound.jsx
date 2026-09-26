import React from "react";
import { Link } from "react-router-dom";

const NotFound = () => {
  return (
    <main className="page">
      <section className="empty-state">
        <h1>Page not found</h1>
        <p>The page you opened is not available.</p>
        <Link to="/" className="primary-button">Go Home</Link>
      </section>
    </main>
  );
};

export default NotFound;
