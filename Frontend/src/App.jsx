import { useEffect, useRef, useState } from "react";
import UsersPage from "./pages/UsersPage";
import ProductsPage from "./pages/ProductsPage";
import OrdersPage from "./pages/OrdersPage";
import "./App.css";

const pages = {
  users: {
    label: "Users",
    title: "Users",
    description: "Manage customer profiles and contact details.",
  },
  products: {
    label: "Products",
    title: "Products",
    description: "Keep track of items, prices, and stock levels.",
  },
  orders: {
    label: "Orders",
    title: "Orders",
    description: "Review order status and fulfillment details.",
  },
};

const pageComponents = {
  users: <UsersPage />,
  products: <ProductsPage />,
  orders: <OrdersPage />,
};

function App() {
  const [page, setPage] = useState("users");
  const [sidebarWidth, setSidebarWidth] = useState(250);
  const sidebarRef = useRef(null);
  const current = pages[page];

  useEffect(() => {
    const handlePointerMove = (event) => {
      if (!sidebarRef.current) {
        return;
      }

      const nextWidth = Math.min(360, Math.max(200, event.clientX));
      setSidebarWidth(nextWidth);
    };

    const handlePointerUp = () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };

    const handlePointerDown = (event) => {
      if (!event.target.closest("[data-sidebar-resizer]")) {
        return;
      }

      event.preventDefault();
      window.addEventListener("pointermove", handlePointerMove);
      window.addEventListener("pointerup", handlePointerUp);
    };

    window.addEventListener("pointerdown", handlePointerDown);

    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, []);

  return (
    <div className="app-shell">
      <aside className="sidebar" ref={sidebarRef} style={{ width: `${sidebarWidth}px` }}>
        <div className="brand-block">
          <div className="brand-mark">EC</div>
          <div>
            <h1>E-Commerce</h1>
            <p>Admin Panel</p>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Primary">
          {Object.entries(pages).map(([key, value]) => (
            <button
              key={key}
              type="button"
              className={`nav-button ${page === key ? "active" : ""}`}
              onClick={() => setPage(key)}
            >
              {value.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-note">
          <strong>Simple layout</strong>
          <p>Clean sidebar navigation with a clear content area.</p>
        </div>

        <button
          type="button"
          className="sidebar-resizer"
          data-sidebar-resizer
          aria-label="Resize sidebar"
          title="Drag to resize sidebar"
        />
      </aside>

      <main className="content">
        <header className="content-header">
          <div>
            <p className="page-kicker">Dashboard</p>
            <h2>{current.title}</h2>
            <p className="page-description">{current.description}</p>
          </div>
          <span className="page-badge">Active</span>
        </header>

        <section className="page-card">{pageComponents[page]}</section>
      </main>
    </div>
  );
}

export default App;
