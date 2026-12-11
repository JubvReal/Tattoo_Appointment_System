import { useState } from "react";

export default function ArtistDashboard({
  appointments,
  clients,
  designs,
  onConfirmAppointment,
  onDeclineAppointment,
}) {
  const [confirmingId, setConfirmingId] = useState(null);
  const [decliningId, setDecliningId] = useState(null);
  const [declineNote, setDeclineNote] = useState("");
  const [period, setPeriod] = useState("day");
  const [searchDate, setSearchDate] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const formatDate = (value) => {
    if (!value) return "—";
    return new Date(value).toLocaleString();
  };

  const filteredAppointments = appointments.filter((appointment) => {
    const appointmentDate = new Date(appointment.start_datetime);
    if (Number.isNaN(appointmentDate.getTime())) return false;

    if (searchDate) {
      const selectedDate = new Date(`${searchDate}T00:00:00`);
      const nextDate = new Date(selectedDate);
      nextDate.setDate(nextDate.getDate() + 1);
      if (appointmentDate < selectedDate || appointmentDate >= nextDate) return false;
    } else if (period !== "all") {
      const now = new Date();
      const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      let end = new Date(start);

      if (period === "week") {
        const daysSinceMonday = (start.getDay() + 6) % 7;
        start.setDate(start.getDate() - daysSinceMonday);
        end = new Date(start);
        end.setDate(end.getDate() + 7);
      } else if (period === "month") {
        start.setDate(1);
        end = new Date(start.getFullYear(), start.getMonth() + 1, 1);
      } else {
        end.setDate(end.getDate() + 1);
      }

      if (appointmentDate < start || appointmentDate >= end) return false;
    }

    return (
      statusFilter === "all" ||
      String(appointment.status || "Pending").toLowerCase() === statusFilter
    );
  });

  const handleConfirm = async (appointment) => {
    const id = appointment._id || appointment.appointment_id;
    setConfirmingId(id);
    try {
      await onConfirmAppointment(appointment);
    } finally {
      setConfirmingId(null);
    }
  };

  const handleDecline = async (appointment) => {
    const id = appointment._id || appointment.appointment_id;
    setConfirmingId(id);
    try {
      const declined = await onDeclineAppointment(appointment, declineNote);
      if (declined) {
        setDecliningId(null);
        setDeclineNote("");
      }
    } finally {
      setConfirmingId(null);
    }
  };

  return (
    <section className="artist-dashboard">
      <div className="booking-header">
        <span className="eyebrow">ARTIST DASHBOARD</span>
        <h1 className="serif-heading">Your appointments.</h1>
        <p className="muted-copy">
          Review appointment requests, confirm sessions, and search by date or status.
        </p>
      </div>

      <div className="card table-card">
        <div className="filter-bar">
          <div className="pill-group" role="group" aria-label="Appointment date range">
            {[
              ["day", "This day"],
              ["week", "This week"],
              ["month", "This month"],
              ["all", "All time"],
            ].map(([value, label]) => (
              <button
                key={value}
                type="button"
                className={`filter-pill ${period === value && !searchDate ? "active" : ""}`}
                aria-pressed={period === value && !searchDate}
                onClick={() => {
                  setPeriod(value);
                  setSearchDate("");
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="pill-group">
            <label className="muted-small" htmlFor="appointment-search-date">
              Search date
            </label>
            <input
              id="appointment-search-date"
              type="date"
              value={searchDate}
              onChange={(event) => setSearchDate(event.target.value)}
              className="search-input"
            />
            <label className="muted-small" htmlFor="appointment-status-filter">
              Status
            </label>
            <select
              id="appointment-status-filter"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="search-input"
            >
              <option value="all">All statuses</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="declined">Declined</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>
        <h2>Appointments ({filteredAppointments.length})</h2>
        {filteredAppointments.length === 0 ? (
          <p className="empty-state">No appointments match these filters.</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Design</th>
                  <th>Session</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAppointments.map((appointment) => {
                  const recordId = appointment._id || appointment.appointment_id;
                  const client = clients.find(
                    (item) => Number(item.user_id) === Number(appointment.client_id)
                  );
                  const design = designs.find(
                    (item) => Number(item.design_id) === Number(appointment.design_id)
                  );
                  const isPending =
                    String(appointment.status || "Pending").toLowerCase() === "pending";

                  return (
                    <tr key={recordId}>
                      <td>
                        {client
                          ? `${client.first_name} ${client.last_name}`
                          : `Client #${appointment.client_id}`}
                      </td>
                      <td>
                        {design?.title ||
                          design?.design_type ||
                          `Design #${appointment.design_id}`}
                      </td>
                      <td>
                        {formatDate(appointment.start_datetime)}
                        <br />
                        <small>Until {formatDate(appointment.end_datetime)}</small>
                      </td>
                      <td>
                        <span
                          className={`badge badge-${String(
                            appointment.status || "pending"
                          ).toLowerCase()}`}
                        >
                          {appointment.status || "Pending"}
                        </span>
                      </td>
                      <td>
                        {isPending && decliningId === recordId ? (
                          <div>
                            <textarea
                              aria-label="Optional reason for declining"
                              placeholder="Reason (optional)"
                              rows="2"
                              value={declineNote}
                              onChange={(event) => setDeclineNote(event.target.value)}
                              style={{ width: "100%", marginBottom: "6px" }}
                            />
                            <div className="action-buttons">
                              <button
                                type="button"
                                className="btn-delete"
                                disabled={confirmingId === recordId}
                                onClick={() => handleDecline(appointment)}
                              >
                                {confirmingId === recordId ? "Declining..." : "Submit decline"}
                              </button>
                              <button
                                type="button"
                                className="btn-edit"
                                disabled={confirmingId === recordId}
                                onClick={() => {
                                  setDecliningId(null);
                                  setDeclineNote("");
                                }}
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : isPending ? (
                          <div className="action-buttons">
                            <button
                              type="button"
                              className="btn-edit"
                              disabled={confirmingId === recordId}
                              onClick={() => handleConfirm(appointment)}
                            >
                              {confirmingId === recordId ? "Confirming..." : "Confirm"}
                            </button>
                            <button
                              type="button"
                              className="btn-delete"
                              disabled={confirmingId === recordId}
                              onClick={() => {
                                setDecliningId(recordId);
                                setDeclineNote("");
                              }}
                            >
                              Decline
                            </button>
                          </div>
                        ) : (
                          "—"
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
