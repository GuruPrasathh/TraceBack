
import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const API_URL = "const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api/decisions";";

const emptyForm = {
  title: "",
  description: "",
  assumption: "",
  confidence: 50,
  impact: "Medium"
};

function App() {
  const [decisions, setDecisions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState(emptyForm);

  // FETCH all decisions
  const fetchDecisions = async () => {
    try {
      const response = await axios.get(API_URL);
      setDecisions(response.data);
      setError("");
    } catch (err) {
      setError("Unable to load decisions. Check your backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDecisions();
  }, []);

  // HANDLE form input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // OPEN form for a new decision
  const openNewForm = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setError("");
    setShowForm(true);
  };

  // OPEN form with existing decision details
  const handleEdit = (decision) => {
    setEditingId(decision._id);

    setFormData({
      title: decision.title,
      description: decision.description || "",
      assumption: decision.assumption,
      confidence: decision.confidence,
      impact: decision.impact
    });

    setError("");
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // CREATE or EDIT a decision
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const payload = {
        ...formData,
        confidence: Number(formData.confidence)
      };

      if (editingId) {
        await axios.put(`${API_URL}/${editingId}`, payload);
      } else {
        await axios.post(API_URL, payload);
      }

      setFormData(emptyForm);
      setEditingId(null);
      setShowForm(false);

      await fetchDecisions();
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not save decision."
      );
    } finally {
      setSaving(false);
    }
  };

  // CANCEL editing
  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData(emptyForm);
    setError("");
  };

  // UPDATE decision status
  const handleStatusChange = async (id, newStatus) => {
    try {
      setError("");

      await axios.patch(`${API_URL}/${id}/status`, {
        status: newStatus
      });

      await fetchDecisions();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not update decision status."
      );
    }
  };

  // DELETE a decision
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this decision permanently?"
    );

    if (!confirmDelete) return;

    try {
      setDeletingId(id);
      setError("");

      await axios.delete(`${API_URL}/${id}`);

      await fetchDecisions();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not delete decision."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // DASHBOARD statistics
  const pending = decisions.filter(
    (item) => item.status === "Pending"
  ).length;

  const verified = decisions.filter(
    (item) => item.status === "Verified"
  ).length;

  const rejected = decisions.filter(
    (item) => item.status === "Rejected"
  ).length;

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">T</div>
          <span>TraceBack</span>
        </div>

        <p className="menu-label">WORKSPACE</p>

        <div className="menu-item active">
          <span>▦</span> Dashboard
        </div>

        <div className="menu-item">
          <span>◷</span> Decision History
        </div>

        <div className="sidebar-bottom">
          <div className="profile-icon">G</div>
          <div>
            <strong>My Workspace</strong>
            <small>Personal account</small>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <span>Workspace / Dashboard</span>
          <span className="online-status">
            <span className="status-dot"></span> System active
          </span>
        </header>

        <section className="welcome">
          <div>
            <p className="eyebrow">DECISION INTELLIGENCE</p>
            <h1>Decision Dashboard</h1>
            <p className="subtitle">
              Track your assumptions. Review your decisions.
              Learn from every outcome.
            </p>
          </div>

          <button
            className="primary-button"
            onClick={openNewForm}
          >
            + New Decision
          </button>
        </section>

        <section className="stats-grid">
          <div className="stat-card">
            <p>Total Decisions</p>
            <h2>{decisions.length}</h2>
            <small>All recorded decisions</small>
          </div>

          <div className="stat-card">
            <p>Pending Review</p>
            <h2>{pending}</h2>
            <small>Awaiting an outcome</small>
          </div>

          <div className="stat-card">
            <p>Verified</p>
            <h2>{verified}</h2>
            <small>Confirmed decisions</small>
          </div>

          <div className="stat-card">
            <p>Rejected</p>
            <h2>{rejected}</h2>
            <small>Assumptions not confirmed</small>
          </div>
        </section>

        {showForm && (
          <section className="form-card">
            <h2>
              {editingId ? "Edit Decision" : "Record a new decision"}
            </h2>

            <form onSubmit={handleSubmit}>
              <label>Decision title *</label>
              <input
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="What decision are you making?"
                required
              />

              <label>Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Add some context..."
              />

              <label>Assumption *</label>
              <textarea
                name="assumption"
                value={formData.assumption}
                onChange={handleChange}
                placeholder="What do you believe will happen?"
                required
              />

              <label>Confidence: {formData.confidence}%</label>
              <input
                type="range"
                name="confidence"
                min="0"
                max="100"
                value={formData.confidence}
                onChange={handleChange}
              />

              <label>Impact</label>
              <select
                name="impact"
                value={formData.impact}
                onChange={handleChange}
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>

              <div className="form-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={handleCancel}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Decision"
                    : "Save Decision"}
                </button>
              </div>
            </form>
          </section>
        )}

        {error && <div className="error-message">{error}</div>}

        <section className="decisions-section">
          <div className="section-heading">
            <div>
              <h2>Recent Decisions</h2>
              <p>Your recorded assumptions and their outcomes.</p>
            </div>

            <span className="count-label">
              {decisions.length} records
            </span>
          </div>

          {loading ? (
            <p className="empty-state">Loading decisions...</p>
          ) : decisions.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">◇</div>
              <h3>No decisions yet</h3>
              <p>
                Start tracking your first decision and assumption.
              </p>

              <button
                className="primary-button"
                onClick={openNewForm}
              >
                Create your first decision
              </button>
            </div>
          ) : (
            <div className="decision-list">
              {decisions.map((decision) => (
                <article className="decision-card" key={decision._id}>
                  <div className="decision-top">
                    <div>
                      <h3>{decision.title}</h3>
                      <p>{decision.description}</p>
                    </div>

                    <span
                      className={`status-badge ${decision.status.toLowerCase()}`}
                    >
                      {decision.status}
                    </span>
                  </div>

                  <div className="assumption-box">
                    <small>ASSUMPTION</small>
                    <p>{decision.assumption}</p>
                  </div>

                  <div className="decision-footer">
                    <span>
                      Confidence: <strong>{decision.confidence}%</strong>
                    </span>

                    <span>
                      Impact: <strong>{decision.impact}</strong>
                    </span>

                    <span>
                      {new Date(decision.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="status-update">
                    <label>Update status:</label>

                    <select
                      value={decision.status}
                      onChange={(e) =>
                        handleStatusChange(
                          decision._id,
                          e.target.value
                        )
                      }
                    >
                      <option value="Pending">Pending</option>
                      <option value="Verified">Verified</option>
                      <option value="Rejected">Rejected</option>
                    </select>

                    <button
                      type="button"
                      className="edit-button"
                      onClick={() => handleEdit(decision)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="delete-button"
                      onClick={() => handleDelete(decision._id)}
                      disabled={deletingId === decision._id}
                    >
                      {deletingId === decision._id
                        ? "Deleting..."
                        : "Delete Decision"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
