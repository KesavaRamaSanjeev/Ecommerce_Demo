import { useEffect, useState } from "react";
import api from "../api";

const fallbackUsers = [
  {
    _id: "u-1",
    name: "Ava Morgan",
    email: "ava@orbitshop.com",
    phone: "+1 555 0101",
    address: "Seattle, WA",
  },
  {
    _id: "u-2",
    name: "Noah Stone",
    email: "noah@orbitshop.com",
    phone: "+1 555 0148",
    address: "Austin, TX",
  },
  {
    _id: "u-3",
    name: "Maya Chen",
    email: "maya@orbitshop.com",
    phone: "+1 555 0194",
    address: "Boston, MA",
  },
];

const initialForm = {
  name: "",
  email: "",
  phone: "",
  address: "",
};

function buildLocalId() {
  return typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}`;
}

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const fetchUsers = async () => {
      try {
        const response = await api.get("/users");
        if (!mounted) {
          return;
        }
        setUsers(Array.isArray(response.data) && response.data.length > 0 ? response.data : fallbackUsers);
        setMessage("");
      } catch {
        if (!mounted) {
          return;
        }
        setUsers(fallbackUsers);
        setMessage("Backend offline, showing styled demo profiles.");
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    fetchUsers();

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

    if (!form.name || !form.email) {
      setMessage("Add at least a name and email to create a profile.");
      return;
    }

    const payload = { ...form };

    try {
      const response = await api.post("/users", payload);
      const createdUser = response.data?._id ? response.data : { ...payload, _id: buildLocalId() };
      setUsers((current) => [createdUser, ...current]);
      setMessage("User saved to the board.");
    } catch {
      setUsers((current) => [{ ...payload, _id: buildLocalId() }, ...current]);
      setMessage("Saved locally for now.");
    }

    setForm(initialForm);
  };

  const deleteUser = async (id) => {
    try {
      await api.delete(`/users/${id}`);
    } catch {
      // Keep the UI responsive even if the backend is unavailable.
    }

    setUsers((current) => current.filter((user) => user._id !== id));
    setMessage("User removed from the board.");
  };

  return (
    <section className="page-shell">
      <div className="page-header">
        <div>
          <p className="section-kicker">User directory</p>
          <h3>People that power the storefront</h3>
        </div>
        <span className="status-pill">{loading ? "Syncing" : `${users.length} profiles`}</span>
      </div>

      <form className="form-card" onSubmit={handleSubmit}>
        <div className="form-grid">
          <label className="field">
            <span>Name</span>
            <input name="name" value={form.name} onChange={handleChange} placeholder="Avery Carter" />
          </label>
          <label className="field">
            <span>Email</span>
            <input name="email" value={form.email} onChange={handleChange} placeholder="avery@shop.com" />
          </label>
          <label className="field">
            <span>Phone</span>
            <input name="phone" value={form.phone} onChange={handleChange} placeholder="+1 555 0123" />
          </label>
          <label className="field field-wide">
            <span>Address</span>
            <input name="address" value={form.address} onChange={handleChange} placeholder="Brooklyn, NY" />
          </label>
        </div>

        <div className="form-footer">
          <p className="form-note">{message || "Create a polished customer profile in one quick pass."}</p>
          <button type="submit" className="primary-button">
            Add user
          </button>
        </div>
      </form>

      <div className="entity-grid">
        {users.map((user) => (
          <article className="entity-card" key={user._id}>
            <div className="entity-topline">
              <div>
                <p className="entity-label">Customer</p>
                <h4>{user.name}</h4>
              </div>
              <button type="button" className="ghost-button" onClick={() => deleteUser(user._id)}>
                Remove
              </button>
            </div>

            <div className="entity-details">
              <span>{user.email}</span>
              <span>{user.phone}</span>
              <span>{user.address}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
