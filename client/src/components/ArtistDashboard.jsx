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

  const formatDate = (value) => {
    if (!value) return "—";
    return new Date(value).toLocaleString();
  };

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
          Review client requests and confirm the sessions you can take.
        </p>
      </div>

      <div className="card table-card">
        <h2>Appointments ({appointments.length})</h2>
        {appointments.length === 0 ? (
          <p className="empty-state">You don’t have any appointments yet.</p>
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
                {appointments.map((appointment) => {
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
