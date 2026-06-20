import { useEffect, useState } from "react";
import api from "../api";

const fallbackProducts = [
  {
    _id: "p-1",
    name: "Aurora Jacket",
    category: "Outerwear",
    price: 129,
    stock: 18,
  },
  {
    _id: "p-2",
    name: "Ripple Sneakers",
    category: "Footwear",
    price: 96,
    stock: 7,
  },
  {
    _id: "p-3",
    name: "Halo Tote",
    category: "Accessories",
    price: 48,
    stock: 34,
  },
];

const initialForm = {
  name: "",
  category: "",
  price: "",
  stock: "",
};

function buildLocalId() {
  return typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}`;
}

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let mounted = true;

    const fetchProducts = async () => {
      try {
        const response = await api.get("/products");
        if (!mounted) {
          return;
        }
        setProducts(Array.isArray(response.data) && response.data.length > 0 ? response.data : fallbackProducts);
      } catch {
        if (mounted) {
          setProducts(fallbackProducts);
          setMessage("Using sample products until the backend connects.");
        }
      }
    };

    fetchProducts();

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

    if (!form.name || !form.price) {
      setMessage("Product name and price are required.");
      return;
    }

    const payload = {
      ...form,
      price: Number(form.price),
      stock: Number(form.stock || 0),
    };

    try {
      const response = await api.post("/products", payload);
      const createdProduct = response.data?._id ? response.data : { ...payload, _id: buildLocalId() };
      setProducts((current) => [createdProduct, ...current]);
      setMessage("Product published.");
    } catch {
      setProducts((current) => [{ ...payload, _id: buildLocalId() }, ...current]);
      setMessage("Saved locally for preview.");
    }

    setForm(initialForm);
  };

  const deleteProduct = async (id) => {
    try {
      await api.delete(`/products/${id}`);
    } catch {
      // Keep the preview responsive if the API is unavailable.
    }

    setProducts((current) => current.filter((product) => product._id !== id));
    setMessage("Product removed.");
  };

  return (
    <section className="page-shell">
      <div className="page-header">
        <div>
          <p className="section-kicker">Catalog view</p>
          <h3>Curated products with stronger shelf presence</h3>
        </div>
        <span className="status-pill">{products.length} items</span>
      </div>

      <form className="form-card" onSubmit={handleSubmit}>
        <div className="form-grid">
          <label className="field">
            <span>Product name</span>
            <input name="name" value={form.name} onChange={handleChange} placeholder="Midnight Runner" />
          </label>
          <label className="field">
            <span>Category</span>
            <input name="category" value={form.category} onChange={handleChange} placeholder="Sneakers" />
          </label>
          <label className="field">
            <span>Price</span>
            <input name="price" type="number" value={form.price} onChange={handleChange} placeholder="149" />
          </label>
          <label className="field">
            <span>Stock</span>
            <input name="stock" type="number" value={form.stock} onChange={handleChange} placeholder="24" />
          </label>
        </div>

        <div className="form-footer">
          <p className="form-note">{message || "Launch a product card with a quick polished entry form."}</p>
          <button type="submit" className="primary-button">
            Add product
          </button>
        </div>
      </form>

      <div className="entity-grid">
        {products.map((product) => (
          <article className="entity-card product-card" key={product._id}>
            <div className="entity-topline">
              <div>
                <p className="entity-label">Collection</p>
                <h4>{product.name}</h4>
              </div>
              <button type="button" className="ghost-button" onClick={() => deleteProduct(product._id)}>
                Remove
              </button>
            </div>

            <div className="product-price">
              <strong>${Number(product.price || 0).toFixed(2)}</strong>
              <span>{product.category}</span>
            </div>

            <div className="entity-details">
              <span>{product.stock} in stock</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
