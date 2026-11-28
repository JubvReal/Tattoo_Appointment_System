export default function AppointmentTable({
  appointments,
  emptyMessage = "No appointments found. Book one above!",
  onEdit,
  onDelete,
}) {
  const formatDate = (dt) => {
    if (!dt) return "—";
    return dt.replace("T", " ");
  };

  return (
    <div className="card table-card">
      <h2>Scheduled Tattoo Appointments ({appointments.length})</h2>

      {appointments.length === 0 ? (
        <p className="empty-state">{emptyMessage}</p>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Client ID</th>
                <th>Artist ID</th>
                <th>Design ID</th>
                <th>Start</th>
                <th>End</th>
                <th>Status</th>
                <th>Deposit Req.</th>
                <th>Amount Paid</th>
                <th>Method / Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((appt) => {
                const recordId = appt._id || appt.appointment_id;
                return (
                  <tr key={recordId}>
                    <td>{appt.appointment_id || recordId}</td>
                    <td>{appt.client_id}</td>
                    <td>{appt.artist_id}</td>
                    <td>{appt.design_id ?? "None"}</td>
                    <td>{formatDate(appt.start_datetime)}</td>
                    <td>{formatDate(appt.end_datetime)}</td>
                    <td>
                      <span className={`badge badge-${appt.status?.toLowerCase()}`}>
                        {appt.status}
                      </span>
                      {appt.status?.toLowerCase() === "declined" &&
                        appt.decline_note && (
                          <small className="decline-note">
                            Note: {appt.decline_note}
                          </small>
                        )}
                    </td>
                    <td>₱{Number(appt.deposit_required || 0).toFixed(2)}</td>
                    <td>₱{Number(appt.amount_paid || 0).toFixed(2)}</td>
                    <td>
                      {appt.payment_method}
                      <br />
                      <small>{formatDate(appt.payment_date)}</small>
                    </td>
                    <td className="action-buttons">
                      <button
                        type="button"
                        className="btn-edit"
                        onClick={() => onEdit(appt)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn-delete"
                        onClick={() => onDelete(recordId)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}