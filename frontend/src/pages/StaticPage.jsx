import React from "react";

const content = {
  privacy: {
    title: "Privacy Policy",
    text: "ShopNest keeps account and order information only for shopping, delivery, and support. Do not share passwords or payment details in chat or contact forms.",
  },
  terms: {
    title: "Terms of Service",
    text: "Use ShopNest responsibly. Product prices, stock, and delivery details may change before checkout. Orders are confirmed only after successful payment.",
  },
};

const StaticPage = ({ type }) => {
  const page = content[type] || content.privacy;

  return (
    <main className="page">
      <section className="profile-panel">
        <p className="eyebrow">ShopNest</p>
        <h1>{page.title}</h1>
        <p className="muted-text">{page.text}</p>
      </section>
    </main>
  );
};

export default StaticPage;
