import { useEffect, useState } from "react";
import api from "../api";

const DESIGN_TYPES = [
  "Botanical study",
  "Traditional",
  "Japanese",
  "Neo-Traditional",
];

const EMPTY_DESIGN = {
  design_type: DESIGN_TYPES[0],
  title: "",
  artist_id: "",
  price: "0",
  description: "",
  image_url: "",
  placement: "",
  size: "",
  estimated_hours: "1",
};

function getRoleName(userTypeId) {
  if (Number(userTypeId) === 3) return "Admin";
  if (Number(userTypeId) === 2) return "Artist";
  return "Client";
}

export default function AdminDashboard({
  designs,
  onDesignsChanged,
  artists,
  currentUser,
  onUsersChanged,
}) {
  const [activeTab, setActiveTab] = useState("designs");
  const [users, setUsers] = useState([]);
  const [designForm, setDesignForm] = useState(EMPTY_DESIGN);
  const [editingDesignId, setEditingDesignId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let isMounted = true;
    api
      .get("/admin/users")
      .then(({ data }) => {
        if (isMounted) setUsers(data);
      })
      .catch((requestError) => {
        if (isMounted) {
          setError(
            requestError.response?.data?.error || "Could not load user accounts."
          );
        }
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const resetDesignForm = () => {
    setDesignForm(EMPTY_DESIGN);
    setEditingDesignId(null);
  };

  const handleDesignChange = (event) => {
    const { name, value } = event.target;
    setDesignForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleDesignSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setIsSaving(true);

    const payload = {
      ...designForm,
      artist_id: designForm.artist_id ? Number(designForm.artist_id) : null,
      price: Number(designForm.price),
      estimated_hours: Number(designForm.estimated_hours),
    };

    try {
      if (editingDesignId !== null) {
        const { data } = await api.put(`/designs/${editingDesignId}`, payload);
        onDesignsChanged((previous) =>
          previous.map((design) =>
            String(design.design_id) === String(data.design_id) ? data : design
          )
        );
        setSuccess("Design updated.");
      } else {
        const { data } = await api.post("/designs", payload);
        onDesignsChanged((previous) => [...previous, data]);
        setSuccess("Design added.");
      }
      resetDesignForm();
    } catch (requestError) {
      setError(
        requestError.response?.data?.error || "Could not save this design."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleEditDesign = (design) => {
    setDesignForm({
      ...EMPTY_DESIGN,
      design_type: design.design_type || DESIGN_TYPES[0],
      title: design.title || "",
      artist_id: design.artist_id ? String(design.artist_id) : "",
      price: String(design.price ?? 0),
      description: design.description || "",
      image_url: design.image_url || "",
      placement: design.placement || "",
      size: design.size || "",
      estimated_hours: String(design.estimated_hours ?? 1),
    });
    setEditingDesignId(design.design_id);
    setActiveTab("designs");
    setError("");
    setSuccess("");
  };

  const handleDeleteDesign = async (design) => {
    if (!window.confirm(`Remove "${design.title || design.design_type}"?`)) {
      return;
    }
    setError("");
    setSuccess("");
    try {
      await api.delete(`/designs/${design.design_id}`);
      onDesignsChanged((previous) =>
        previous.filter(
          (item) => String(item.design_id) !== String(design.design_id)
        )
      );
      if (String(editingDesignId) === String(design.design_id)) {
        resetDesignForm();
      }
      setSuccess("Design removed.");
    } catch (requestError) {
      setError(
        requestError.response?.data?.error || "Could not remove this design."
      );
    }
  };

  const handleAccountStatus = async (user) => {
    const active = user.is_active === false;
    setError("");
    setSuccess("");
    try {
      const { data } = await api.patch(
        `/admin/users/${user.user_id}/active`,
        { active }
      );
      setUsers((previous) =>
        previous.map((item) =>
          Number(item.user_id) === Number(data.user_id) ? data : item
        )
      );
      onUsersChanged((previous) =>
        active
          ? [
              data,
              ...previous.filter(
                (item) => Number(item.user_id) !== Number(data.user_id)
              ),
            ]
          : previous.filter(
              (item) => Number(item.user_id) !== Number(data.user_id)
            )
      );
      setSuccess(active ? "Account reactivated." : "Account deactivated.");
    } catch (requestError) {
      setError(
        requestError.response?.data?.error || "Could not update this account."
      );
    }
  };

  return (
    <section className="admin-dashboard">
      <header className="admin-header">
        <div>
          <span className="eyebrow">STUDIO CONTROL</span>
          <h1 className="serif-heading">Admin dashboard</h1>
          <p className="muted-copy">
            Manage designs, prices, and studio accounts.
          </p>
        </div>
        <div className="admin-tabs" role="tablist" aria-label="Admin sections">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "designs"}
            className={`admin-tab ${activeTab === "designs" ? "active" : ""}`}
            onClick={() => setActiveTab("designs")}
          >
            Designs
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "accounts"}
            className={`admin-tab ${activeTab === "accounts" ? "active" : ""}`}
            onClick={() => setActiveTab("accounts")}
          >
            Accounts
          </button>
        </div>
      </header>

      {error && <p className="error-banner" role="alert">{error}</p>}
      {success && <p className="admin-success" role="status">{success}</p>}

      {activeTab === "designs" ? (
        <div className="admin-content">
          <form className="studio-card admin-design-form" onSubmit={handleDesignSubmit}>
            <h2 className="serif-subheading">
              {editingDesignId === null ? "Add a design" : "Edit design"}
            </h2>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="admin-design-title">Title</label>
                <input
                  id="admin-design-title"
                  name="title"
                  value={designForm.title}
                  onChange={handleDesignChange}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="admin-design-type">Category</label>
                <select
                  id="admin-design-type"
                  name="design_type"
                  value={designForm.design_type}
                  onChange={handleDesignChange}
                  required
                >
                  {DESIGN_TYPES.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="admin-design-price">Price (₱)</label>
                <input
                  id="admin-design-price"
                  name="price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={designForm.price}
                  onChange={handleDesignChange}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="admin-design-hours">Estimated hours</label>
                <input
                  id="admin-design-hours"
                  name="estimated_hours"
                  type="number"
                  min="0.5"
                  step="0.5"
                  value={designForm.estimated_hours}
                  onChange={handleDesignChange}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="admin-design-artist">Artist</label>
                <select
                  id="admin-design-artist"
                  name="artist_id"
                  value={designForm.artist_id}
                  onChange={handleDesignChange}
                >
                  <option value="">No artist assigned</option>
                  {artists.map((artist) => (
                    <option key={artist.user_id} value={artist.user_id}>
                      {artist.first_name} {artist.last_name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="admin-design-image">Image URL or path</label>
                <input
                  id="admin-design-image"
                  name="image_url"
                  value={designForm.image_url}
                  onChange={handleDesignChange}
                  placeholder="/images/design.jpg"
                />
              </div>
              <div className="form-group">
                <label htmlFor="admin-design-placement">Placement</label>
                <input
                  id="admin-design-placement"
                  name="placement"
                  value={designForm.placement}
                  onChange={handleDesignChange}
                />
              </div>
              <div className="form-group">
                <label htmlFor="admin-design-size">Size</label>
                <input
                  id="admin-design-size"
                  name="size"
                  value={designForm.size}
                  onChange={handleDesignChange}
                />
              </div>
              <div className="form-group admin-full-width">
                <label htmlFor="admin-design-description">Description</label>
                <textarea
                  id="admin-design-description"
                  name="description"
                  value={designForm.description}
                  onChange={handleDesignChange}
                  rows="3"
                />
              </div>
            </div>
            <div className="admin-form-actions">
              <button type="submit" className="btn-gold" disabled={isSaving}>
                {isSaving
                  ? "Saving..."
                  : editingDesignId === null
                    ? "Add design"
                    : "Save changes"}
              </button>
              {editingDesignId !== null && (
                <button
                  type="button"
                  className="btn-outline"
                  onClick={resetDesignForm}
                >
                  Cancel edit
                </button>
              )}
            </div>
          </form>

          <section className="admin-list">
            <h2 className="serif-subheading">Current designs ({designs.length})</h2>
            {designs.length === 0 ? (
              <p className="muted-copy">No designs have been added.</p>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Design</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {designs.map((design) => (
                      <tr key={design.design_id}>
                        <td>{design.title || "Untitled design"}</td>
                        <td>{design.design_type}</td>
                        <td>₱{Number(design.price || 0).toLocaleString()}</td>
                        <td>
                          <div className="admin-row-actions">
                            <button
                              type="button"
                              className="btn-outline"
                              onClick={() => handleEditDesign(design)}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="btn-danger-outline"
                              onClick={() => handleDeleteDesign(design)}
                            >
                              Remove
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      ) : (
        <section className="admin-list">
          <h2 className="serif-subheading">Studio accounts ({users.length})</h2>
          <p className="muted-small">
            Deactivated accounts cannot sign in. Their appointment history is retained.
          </p>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => {
                  const isActive = user.is_active !== false;
                  const isCurrentUser =
                    Number(user.user_id) === Number(currentUser.user_id);
                  return (
                    <tr key={user.user_id}>
                      <td>{user.first_name} {user.last_name}</td>
                      <td>{user.email}</td>
                      <td>{getRoleName(user.user_type_id)}</td>
                      <td>{isActive ? "Active" : "Deactivated"}</td>
                      <td>
                        <button
                          type="button"
                          className={isActive ? "btn-danger-outline" : "btn-outline"}
                          disabled={isCurrentUser}
                          onClick={() => handleAccountStatus(user)}
                          title={isCurrentUser ? "You cannot deactivate your own account" : ""}
                        >
                          {isActive ? "Deactivate" : "Reactivate"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </section>
  );
}
