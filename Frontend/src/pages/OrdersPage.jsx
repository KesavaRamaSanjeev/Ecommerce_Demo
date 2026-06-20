import { useEffect, useState } from "react";
import api from "../api";

const fallbackOrders = [
  {
    _id: "o-1",
    customer: "Ava Morgan",
    product: "Aurora Jacket",
    status: "Packing",
    total: 129,
  },
  {
    _id: "o-2",
    customer: "Noah Stone",
    product: "Ripple Sneakers",
    status: "Shipped",
    total: 96,
  },
  {
    _id: "o-3",
    customer: "Maya Chen",
    product: "Halo Tote",
    status: "Delivered",
    total: 48,
  },
];

const initialForm = {
  customer: "",
  product: "",
  total: "",
  status: "Pending",
};

function buildLocalId() {
  return typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}`;
}

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let mounted = true;

    const fetchOrders = async () => {
      try {
        const response = await api.get("/orders");
        if (!mounted) {
          return;
        }
        setOrders(Array.isArray(response.data) && response.data.length > 0 ? response.data : fallbackOrders);
      } catch {
        if (mounted) {
          setOrders(fallbackOrders);
          setMessage("Using sample orders until the API is ready.");
        }
      }
    };

    fetchOrders();

    return () => {
      mounted = false;
    };
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.customer || !form.product) {
      setMessage("Customer and product are required.");
      return;
    }

    const payload = {
      ...form,
      total: Number(form.total || 0),
    };

    try {
      const response = await api.post("/orders", payload);
      const createdOrder = response.data?._id ? response.data : { ...payload, _id: buildLocalId() };
      setOrders((current) => [createdOrder, ...current]);
      setMessage("Order created.");
    } catch {
      setOrders((current) => [{ ...payload, _id: buildLocalId() }, ...current]);
      setMessage("Saved locally for the preview.");
    }

    setForm(initialForm);
  };

  const deleteOrder = async (id) => {
    try {
      await api.delete(`/orders/${id}`);
    } catch {
      // Preview mode keeps going even if the backend is disconnected.
    }

    setOrders((current) => current.filter((order) => order._id !== id));
    setMessage("Order removed.");
  };

  return (
    <section className="page-shell">
      <div className="page-header">
        <div>
          <p className="section-kicker">Fulfillment desk</p>
          <h3>Orders presented like a live operations feed</h3>
        </div>
        <span className="status-pill">{orders.length} tickets</span>
      </div>

      <form className="form-card" onSubmit={handleSubmit}>
        <div className="form-grid">
          <label className="field">
            <span>Customer</span>
            <input name="customer" value={form.customer} onChange={handleChange} placeholder="Ava Morgan" />
          </label>
          <label className="field">
            <span>Product</span>
            <input name="product" value={form.product} onChange={handleChange} placeholder="Aurora Jacket" />
          </label>
          <label className="field">
            <span>Total</span>
            <input name="total" type="number" value={form.total} onChange={handleChange} placeholder="129" />
          </label>
          <label className="field">
            <span>Status</span>
            <select name="status" value={form.status} onChange={handleChange}>
              <option>Pending</option>
              <option>Packing</option>
              <option>Shipped</option>
              <option>Delivered</option>
            </select>
          </label>
        </div>

        <div className="form-footer">
          <p className="form-note">{message || "Drop a new order into the pipeline in a clean, quick form."}</p>
          <button type="submit" className="primary-button">
            Add order
          </button>
        </div>
      </form>

      <div className="entity-grid">
        {orders.map((order) => (
          <article className="entity-card order-card" key={order._id}>
            <div className="entity-topline">
              <div>
                <p className="entity-label">Order</p>
                <h4>{order.customer}</h4>
              </div>
              <button type="button" className="ghost-button" onClick={() => deleteOrder(order._id)}>
                Remove
              </button>
            </div>

            <div className="entity-details">
              <span>{order.product}</span>
              <span>${Number(order.total || 0).toFixed(2)}</span>
            </div>

            <div className="status-row">
              <span className={`status-pill status-${String(order.status || "").toLowerCase()}`}>{order.status}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
