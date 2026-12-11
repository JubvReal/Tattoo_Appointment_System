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
  appointments,
  users: allUsers,
  paymentTypes,
  currentUser,
  onUsersChanged,
}) {
  const [activeTab, setActiveTab] = useState("designs");
  const [users, setUsers] = useState([]);
  const [accountStatusFilter, setAccountStatusFilter] = useState("all");
  const [accountRoleFilter, setAccountRoleFilter] = useState("all");
  const [paymentSearchDate, setPaymentSearchDate] = useState("");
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

  const filteredUsers = users.filter((user) => {
    const active = user.is_active !== false;
    return (
      (accountStatusFilter === "all" ||
        (accountStatusFilter === "active" ? active : !active)) &&
      (accountRoleFilter === "all" ||
        Number(user.user_type_id) === Number(accountRoleFilter))
    );
  });

  const paymentRecords = appointments
    .filter((appointment) => {
      if (!paymentSearchDate) return true;
      const dateValue = appointment.payment_date || appointment.start_datetime;
      const paymentDate = new Date(dateValue);
      if (Number.isNaN(paymentDate.getTime())) return false;
      const selectedDate = new Date(`${paymentSearchDate}T00:00:00`);
      const nextDate = new Date(selectedDate);
      nextDate.setDate(nextDate.getDate() + 1);
      return paymentDate >= selectedDate && paymentDate < nextDate;
    })
    .sort(
      (a, b) => {
        const dateA = new Date(a.payment_date || a.start_datetime).getTime();
        const dateB = new Date(b.payment_date || b.start_datetime).getTime();
        return (Number.isNaN(dateB) ? 0 : dateB) - (Number.isNaN(dateA) ? 0 : dateA);
      }
    );
  const totalPaid = appointments.reduce(
    (total, appointment) => total + Number(appointment.amount_paid || 0),
    0
  );
  const outstandingDeposits = appointments.reduce(
    (total, appointment) =>
      total +
      Math.max(
        Number(appointment.deposit_required || 0) -
          Number(appointment.amount_paid || 0),
        0
      ),
    0
  );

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
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "payments"}
            className={`admin-tab ${activeTab === "payments" ? "active" : ""}`}
            onClick={() => setActiveTab("payments")}
          >
            Payments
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
      ) : activeTab === "accounts" ? (
        <section className="admin-list">
          <h2 className="serif-subheading">Studio accounts ({filteredUsers.length})</h2>
          <p className="muted-small">
            Deactivated accounts cannot sign in. Their appointment history is retained.
          </p>
          <div className="filter-bar">
            <label className="muted-small" htmlFor="account-status-filter">
              User status
              <select
                id="account-status-filter"
                className="search-input"
                value={accountStatusFilter}
                onChange={(event) => setAccountStatusFilter(event.target.value)}
              >
                <option value="all">All statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Deactivated</option>
              </select>
            </label>
            <label className="muted-small" htmlFor="account-role-filter">
              Account role
              <select
                id="account-role-filter"
                className="search-input"
                value={accountRoleFilter}
                onChange={(event) => setAccountRoleFilter(event.target.value)}
              >
                <option value="all">All roles</option>
                <option value="1">Client</option>
                <option value="2">Artist</option>
                <option value="3">Admin</option>
              </select>
            </label>
          </div>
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
                {filteredUsers.map((user) => {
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
      ) : (
        <section className="admin-list">
          <h2 className="serif-subheading">Payment history & reports</h2>
          <p className="muted-small">
            Payment totals are calculated from the recorded appointment deposits.
          </p>
          <div className="admin-payment-summary">
            <article>
              <span>Total received</span>
              <strong>₱{totalPaid.toLocaleString(undefined, { minimumFractionDigits: 2 })}</strong>
            </article>
            <article>
              <span>Outstanding deposits</span>
              <strong>
                ₱{outstandingDeposits.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </strong>
            </article>
            <article>
              <span>Appointments</span>
              <strong>{appointments.length}</strong>
            </article>
          </div>
          <div className="filter-bar">
            <label className="muted-small" htmlFor="payment-search-date">
              Search payment date
              <input
                id="payment-search-date"
                type="date"
                className="search-input"
                value={paymentSearchDate}
                onChange={(event) => setPaymentSearchDate(event.target.value)}
              />
            </label>
            <span className="muted-small">{paymentRecords.length} records</span>
          </div>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Appointment</th>
                  <th>Client</th>
                  <th>Payment date</th>
                  <th>Method</th>
                  <th>Deposit required</th>
                  <th>Amount paid</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {paymentRecords.map((appointment) => {
                  const client = allUsers.find(
                    (user) => Number(user.user_id) === Number(appointment.client_id)
                  );
                  const paymentType = paymentTypes.find(
                    (type) =>
                      Number(type.payment_type_id) ===
                      Number(appointment.payment_type_id)
                  );
                  const paymentDate = new Date(
                    appointment.payment_date || appointment.start_datetime
                  );
                  return (
                    <tr key={appointment._id || appointment.appointment_id}>
                      <td>{appointment.appointment_id}</td>
                      <td>
                        {client
                          ? `${client.first_name} ${client.last_name}`
                          : `Client #${appointment.client_id}`}
                      </td>
                      <td>
                        {Number.isNaN(paymentDate.getTime())
                          ? "—"
                          : paymentDate.toLocaleDateString()}
                      </td>
                      <td>{appointment.payment_method || paymentType?.payment_method || "—"}</td>
                      <td>₱{Number(appointment.deposit_required || 0).toFixed(2)}</td>
                      <td>₱{Number(appointment.amount_paid || 0).toFixed(2)}</td>
                      <td>{appointment.status || "Pending"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {paymentRecords.length === 0 && (
              <p className="muted-copy">No payment records match this date.</p>
            )}
          </div>
        </section>
      )}
    </section>
  );
}
