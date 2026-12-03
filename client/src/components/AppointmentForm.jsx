import { useState } from "react";

const INITIAL_FORM = {
  client_id: "",
  artist_id: "",
  design_id: "",
  payment_type_id: "",
  selected_date: "",
  selected_time: "13:00",
  duration_hours: "1",
  status: "Pending",
  deposit_required: "0",
  amount_paid: "0",
  payment_date: "",
  payment_method: "",
};

const TIME_SLOTS = ["10:00", "13:00", "15:30", "18:00"];
const DESIGN_PREFERENCES = [
  "Botanical study",
  "Traditional",
  "Japanese",
  "Neo-Traditional",
];

function getDurationHours(startDate, endDate) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  return end > start ? String((end - start) / 3600000) : "1";
}

export default function AppointmentForm({
  onSubmitAppointment,
  editingAppointment,
  onCancelEdit,
  onAuthRequested,
  preselectedDesign,
  currentUser,
  designs,
  artists,
  paymentTypes,
}) {
  const initialDesign = editingAppointment
    ? designs.find(
        (design) =>
          String(design.design_id) === String(editingAppointment.design_id)
      )
    : preselectedDesign;
  const [selectedPreference, setSelectedPreference] = useState(
    () => initialDesign?.design_type || ""
  );
  const [showAccountPrompt, setShowAccountPrompt] = useState(false);
  const [showSuccessPrompt, setShowSuccessPrompt] = useState(false);
  const [formData, setFormData] = useState(() => {
    if (editingAppointment) {
      const [datePart = "", timePart = "13:00"] = (
        editingAppointment.start_datetime || ""
      ).split("T");
      return {
        ...INITIAL_FORM,
        client_id: String(editingAppointment.client_id ?? ""),
        artist_id: String(editingAppointment.artist_id ?? ""),
        design_id: String(editingAppointment.design_id ?? ""),
        payment_type_id: String(editingAppointment.payment_type_id ?? ""),
        selected_date: datePart,
        selected_time: timePart.slice(0, 5),
        duration_hours: getDurationHours(
          editingAppointment.start_datetime,
          editingAppointment.end_datetime
        ),
        status: editingAppointment.status ?? "Pending",
        deposit_required: String(editingAppointment.deposit_required ?? 0),
        amount_paid: String(editingAppointment.amount_paid ?? 0),
        payment_date: editingAppointment.payment_date ?? "",
        payment_method: editingAppointment.payment_method ?? "",
      };
    }

    const deposit = preselectedDesign?.price
      ? String(Math.round(preselectedDesign.price * 0.3))
      : "0";
    return {
      ...INITIAL_FORM,
      client_id: String(currentUser?.user_id ?? ""),
      design_id: String(preselectedDesign?.design_id ?? ""),
      artist_id: String(preselectedDesign?.artist_id ?? ""),
      duration_hours: String(preselectedDesign?.estimated_hours ?? "1"),
      deposit_required: deposit,
      amount_paid: deposit,
    };
  });

  const selectedDesignId = String(formData.design_id || "");
  const selectedDesignObj = designs.find(
    (design) => String(design.design_id) === selectedDesignId
  );
  const preferenceDesigns = designs.filter(
    (design) => design.design_type === selectedPreference
  );
  const selectedArtistId = String(
    formData.artist_id ||
      selectedDesignObj?.artist_id ||
      artists[0]?.user_id ||
      ""
  );
  const selectedPaymentTypeId = String(
    formData.payment_type_id || paymentTypes[0]?.payment_type_id || ""
  );
  const selectedArtistObj = artists.find(
    (artist) => String(artist.user_id) === selectedArtistId
  );
  const selectedPaymentType = paymentTypes.find(
    (type) => String(type.payment_type_id) === selectedPaymentTypeId
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "design_preference") {
      setSelectedPreference(value);
      setFormData((prev) => ({
        ...prev,
        design_id: "",
        artist_id: "",
        duration_hours: "1",
        deposit_required: "0",
        amount_paid: "0",
      }));
      return;
    }

    if (name === "design_id") {
      const design = designs.find((item) => String(item.design_id) === value);
      setFormData((prev) => ({
        ...prev,
        design_id: value,
        artist_id: String(design?.artist_id ?? prev.artist_id),
        duration_hours: String(design?.estimated_hours ?? prev.duration_hours),
        deposit_required: design?.price
          ? String(Math.round(design.price * 0.3))
          : prev.deposit_required,
        amount_paid: design?.price
          ? String(Math.round(design.price * 0.3))
          : prev.amount_paid,
      }));
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!currentUser) {
      setShowAccountPrompt(true);
      return;
    }

    const start_datetime = `${formData.selected_date}T${formData.selected_time}`;
    const end = new Date(`${start_datetime}:00`);
    end.setHours(end.getHours() + Number(formData.duration_hours));
    const end_datetime = [
      `${end.getFullYear()}-${String(end.getMonth() + 1).padStart(2, "0")}-${String(
        end.getDate()
      ).padStart(2, "0")}`,
      `${String(end.getHours()).padStart(2, "0")}:${String(end.getMinutes()).padStart(
        2,
        "0"
      )}`,
    ].join("T");

    const saved = await onSubmitAppointment({
      client_id: Number(currentUser.user_id),
      artist_id: Number(selectedArtistId),
      design_id: selectedDesignId ? Number(selectedDesignId) : null,
      payment_type_id: Number(selectedPaymentTypeId),
      start_datetime,
      end_datetime,
      status: formData.status,
      deposit_required: Number(formData.deposit_required || 0),
      amount_paid: Number(formData.amount_paid || 0),
      payment_date: formData.payment_date || start_datetime,
      payment_method: selectedPaymentType?.payment_method || formData.payment_method,
    });
    if (saved && !editingAppointment) {
      setShowSuccessPrompt(true);
    }
  };

  return (
    <div className="booking-wrapper">
      <div className="booking-header">
        <span className="eyebrow">YOUR NEXT APPOINTMENT</span>
        <h1 className="serif-heading">
          {editingAppointment ? "Update your session." : "Make it permanent."}
        </h1>
        <p className="muted-copy">Choose your session details. We’ll take care of the rest.</p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="booking-layout"
        noValidate={!currentUser}
      >
        <div className="booking-left">
          <div className="studio-card">
            <h3 className="step-title">01 / Your appointment</h3>

            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="design_preference">Select preference</label>
                <select
                  id="design_preference"
                  name="design_preference"
                  value={selectedPreference}
                  onChange={handleChange}
                  required
                >
                  <option value="">Choose a preference</option>
                  {DESIGN_PREFERENCES.map((preference) => (
                    <option key={preference} value={preference}>
                      {preference}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="design_id">Select design</label>
                <select
                  id="design_id"
                  name="design_id"
                  value={selectedDesignId}
                  onChange={handleChange}
                  required
                  disabled={!selectedPreference || preferenceDesigns.length === 0}
                >
                  <option value="">
                    {selectedPreference ? "Choose a design" : "Choose a preference first"}
                  </option>
                  {preferenceDesigns.map((design) => (
                    <option key={design.design_id} value={design.design_id}>
                      {design.title || design.design_type}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Your artist</label>
                <select
                  name="artist_id"
                  value={selectedArtistId}
                  onChange={handleChange}
                  required
                >
                  {artists.map((artist) => (
                    <option key={artist.user_id} value={artist.user_id}>
                      {artist.first_name} {artist.last_name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Session date</label>
                <input
                  type="date"
                  name="selected_date"
                  value={formData.selected_date}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Session duration (hours)</label>
                <input
                  type="number"
                  name="duration_hours"
                  min="1"
                  step="0.5"
                  value={formData.duration_hours}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group" style={{ marginTop: "14px" }}>
              <label>Available session times</label>
              <div className="slot-row">
                {TIME_SLOTS.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    className={`slot-btn ${formData.selected_time === slot ? "active" : ""}`}
                    onClick={() =>
                      setFormData((prev) => ({ ...prev, selected_time: slot }))
                    }
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="studio-card">
            <h3 className="step-title">02 / Payment type</h3>
            <p className="muted-small">Secure your session with a deposit.</p>

            <div className="slot-row" style={{ marginBottom: "14px" }}>
              {paymentTypes.map((type) => (
                <button
                  key={type.payment_type_id}
                  type="button"
                  className={`slot-btn ${
                    selectedPaymentTypeId === String(type.payment_type_id)
                      ? "active"
                      : ""
                  }`}
                  onClick={() =>
                    setFormData((prev) => ({
                      ...prev,
                      payment_type_id: String(type.payment_type_id),
                      payment_method: type.payment_method,
                    }))
                  }
                >
                  {type.payment_method}
                </button>
              ))}
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label>Deposit Required (₱)</label>
                <input
                  type="number"
                  name="deposit_required"
                  value={formData.deposit_required}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label>Amount Paid (₱)</label>
                <input
                  type="number"
                  name="amount_paid"
                  value={formData.amount_paid}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>
        </div>

        <aside className="booking-summary studio-card">
          <span className="eyebrow">SUMMARY</span>
          <h3 className="serif-subheading">Your next piece</h3>

          <div className="summary-row">
            <span>Design</span>
            <strong>{selectedDesignObj?.title || selectedDesignObj?.design_type || "Select a design"}</strong>
          </div>
          <div className="summary-row">
            <span>Artist</span>
            <strong>
              {selectedArtistObj
                ? `${selectedArtistObj.first_name} ${selectedArtistObj.last_name}`
                : "Select an artist"}
            </strong>
          </div>
          <div className="summary-row">
            <span>Date & Time</span>
            <strong>
              {formData.selected_date} at {formData.selected_time}
            </strong>
          </div>
          <div className="summary-row">
            <span>Payment Method</span>
            <strong>{selectedPaymentType?.payment_method || "Select payment type"}</strong>
          </div>

          <hr className="divider" />

          <div className="summary-row">
            <span>Estimated total</span>
            <span>
              {selectedDesignObj?.price
                ? `₱${Number(selectedDesignObj.price).toLocaleString()}`
                : "Ask for pricing"}
            </span>
          </div>
          <div className="summary-row total-highlight">
            <span>Deposit due today</span>
            <strong>₱{Number(formData.deposit_required || 0).toLocaleString()}</strong>
          </div>

          {!currentUser && (
            <p className="muted-small">Log in or register before booking an appointment.</p>
          )}
          {designs.length === 0 && (
            <p className="muted-small">There are no designs available to book yet.</p>
          )}
          {paymentTypes.length === 0 && (
            <p className="muted-small">There are no payment types configured yet.</p>
          )}
          <button
            type="submit"
            className="btn-gold full-width"
            style={{ marginTop: "18px" }}
            disabled={designs.length === 0 || artists.length === 0 || paymentTypes.length === 0}
          >
            {editingAppointment ? "Update appointment →" : "Continue to payment →"}
          </button>

          {editingAppointment && (
            <button
              type="button"
              className="btn-outline full-width"
              style={{ marginTop: "8px" }}
              onClick={onCancelEdit}
            >
              Cancel edit
            </button>
          )}
        </aside>
      </form>

      {showAccountPrompt && (
        <div className="account-prompt-backdrop">
          <section
            className="account-prompt"
            role="dialog"
            aria-modal="true"
            aria-labelledby="account-prompt-title"
            aria-describedby="account-prompt-message"
          >
            <h2 id="account-prompt-title" className="serif-subheading">
              Sign in to continue
            </h2>
            <p id="account-prompt-message" className="muted-copy">
              Log in or create an account to continue with your appointment and payment.
            </p>
            <div className="account-prompt-actions">
              <button
                type="button"
                className="btn-gold full-width"
                onClick={() => onAuthRequested("login")}
              >
                Log in
              </button>
              <button
                type="button"
                className="btn-outline full-width"
                onClick={() => onAuthRequested("register")}
              >
                Create an account
              </button>
              <button
                type="button"
                className="link-muted"
                onClick={() => setShowAccountPrompt(false)}
              >
                Cancel
              </button>
            </div>
          </section>
        </div>
      )}

      {showSuccessPrompt && (
        <div className="account-prompt-backdrop">
          <section
            className="account-prompt"
            role="dialog"
            aria-modal="true"
            aria-labelledby="appointment-success-title"
            aria-describedby="appointment-success-message"
          >
            <h2 id="appointment-success-title" className="serif-subheading">
              Appointment set!
            </h2>
            <p id="appointment-success-message" className="muted-copy">
              Your appointment request has been submitted and is pending artist confirmation.
            </p>
            <div className="account-prompt-actions">
              <button
                type="button"
                className="btn-gold full-width"
                onClick={() => setShowSuccessPrompt(false)}
              >
                Done
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}