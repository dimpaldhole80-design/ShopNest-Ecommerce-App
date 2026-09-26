import React, { useState } from "react";

const Contact = () => {
  const [sent, setSent] = useState(false);

  return (
    <main className="page auth-page">
      <section className="auth-card wide-card">
        <p className="eyebrow">Need help?</p>
        <h1>Contact ShopNest</h1>
        <form
          className="form-stack"
          onSubmit={(event) => {
            event.preventDefault();
            setSent(true);
          }}
        >
          <label>
            Name
            <input required />
          </label>
          <label>
            Email
            <input type="email" required />
          </label>
          <label>
            Message
            <textarea rows="5" required />
          </label>
          {sent && <p className="form-message">Thanks. We will contact you soon.</p>}
          <button type="submit" className="primary-button full-width">Send Message</button>
        </form>
      </section>
    </main>
  );
};

export default Contact;
