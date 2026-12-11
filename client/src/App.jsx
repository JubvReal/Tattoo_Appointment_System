import { useState, useEffect } from "react";
import api from "./api";
import DesignGallery from "./components/DesignGallery";
import AppointmentForm from "./components/AppointmentForm";
import AppointmentTable from "./components/AppointmentTable";
import AuthForm from "./components/AuthForm";
import ArtistDashboard from "./components/ArtistDashboard";
import AdminDashboard from "./components/AdminDashboard";
import "./App.css";

export default function App() {
  const [activePage, setActivePage] = useState("designs"); // designs | appointment | admin | login | register
  const [currentUser, setCurrentUser] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [designs, setDesigns] = useState([]);
  const [users, setUsers] = useState([]);
  const [paymentTypes, setPaymentTypes] = useState([]);
  const [apiError, setApiError] = useState("");
  const [editingAppointment, setEditingAppointment] = useState(null);
  const [preselectedDesign, setPreselectedDesign] = useState(null);
  const isArtist = Number(currentUser?.user_type_id) === 2;
  const isAdmin = Number(currentUser?.user_type_id) === 3;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [appointmentRes, designRes, userRes, paymentTypeRes] =
          await Promise.all([
            api.get("/appointments"),
            api.get("/designs"),
            api.get("/users"),
            api.get("/payment-types"),
          ]);
        setAppointments(appointmentRes.data);
        setDesigns(designRes.data);
        setUsers(userRes.data);
        setPaymentTypes(paymentTypeRes.data);
      } catch (error) {
        setApiError(
          error.response?.data?.error ||
            "Could not connect to the studio. Check that the backend and database are running."
        );
      }
    };
    fetchData();
  }, []);

  const handleSaveAppointment = async (data) => {
    if (editingAppointment) {
      const id = editingAppointment._id || editingAppointment.appointment_id;
      try {
        const res = await api.put(`/appointments/${id}`, data);
        setAppointments((prev) =>
          prev.map((item) => ((item._id || item.appointment_id) === id ? res.data : item))
        );
        setApiError("");
      } catch (error) {
        setApiError(error.response?.data?.error || "Could not update the appointment.");
        return false;
      }
      setEditingAppointment(null);
      return true;
    } else {
      try {
        const res = await api.post("/appointments", data);
        setAppointments((prev) => [...prev, res.data]);
        setApiError("");
        return true;
      } catch (error) {
        setApiError(error.response?.data?.error || "Could not create the appointment.");
        return false;
      }
    }
  };

  const handleDeleteAppointment = async (id) => {
    try {
      await api.delete(`/appointments/${id}`);
      setAppointments((prev) =>
        prev.filter((item) => (item._id || item.appointment_id) !== id)
      );
      setApiError("");
    } catch (error) {
      setApiError(error.response?.data?.error || "Could not delete the appointment.");
    }
  };

  const handleAppointmentDecision = async (
    appointment,
    status,
    declineNote = ""
  ) => {
    const id = appointment._id || appointment.appointment_id;
    try {
      const { data } = await api.put(`/appointments/${id}`, {
        appointment_id: appointment.appointment_id,
        client_id: appointment.client_id,
        artist_id: appointment.artist_id,
        design_id: appointment.design_id,
        payment_type_id: appointment.payment_type_id,
        start_datetime: appointment.start_datetime,
        end_datetime: appointment.end_datetime,
        status,
        decline_note: status === "Declined" ? declineNote.trim() : "",
        deposit_required: appointment.deposit_required,
        amount_paid: appointment.amount_paid,
        payment_date: appointment.payment_date,
        payment_method: appointment.payment_method,
      });
      setAppointments((prev) =>
        prev.map((item) =>
          String(item._id || item.appointment_id) === String(id) ? data : item
        )
      );
      setApiError("");
      return true;
    } catch (error) {
      setApiError(
        error.response?.data?.error ||
          `Could not ${status === "Declined" ? "decline" : "confirm"} the appointment.`
      );
      return false;
    }
  };

  if (activePage === "login" || activePage === "register") {
    return (
      <AuthForm
        key={activePage}
        initialMode={activePage}
        onLoginSuccess={(user, token) => {
          api.defaults.headers.common.Authorization = `Bearer ${token}`;
          setCurrentUser(user);
          setUsers((prev) => [
            user,
            ...prev.filter((item) => item.user_id !== user.user_id),
          ]);
          setApiError("");
          setActivePage(Number(user.user_type_id) === 3 ? "admin" : "appointment");
        }}
        onBackToDesigns={() => setActivePage("designs")}
      />
    );
  }

  return (
    <div className="studio-shell">
      <nav className="top-navbar">
        <div
          className="brand-mark"
          onClick={() =>
            setActivePage(
              isAdmin ? "admin" : isArtist ? "appointment" : "designs"
            )
          }
        >
          <strong>INK / STUDIO</strong>
          <span>TATTOO APPOINTMENT SYSTEM</span>
        </div>

        {isAdmin ? (
          <div className="nav-links">
            <button
              type="button"
              className={`nav-link ${activePage === "admin" ? "active" : ""}`}
              onClick={() => setActivePage("admin")}
            >
              Admin
            </button>
            <button
              type="button"
              className={`nav-link ${activePage === "artist" ? "active" : ""}`}
              onClick={() => setActivePage("artist")}
            >
              Artist view
            </button>
            <button
              type="button"
              className={`nav-link ${activePage === "designs" ? "active" : ""}`}
              onClick={() => setActivePage("designs")}
            >
              Designs
            </button>
            <button
              type="button"
              className={`nav-link ${activePage === "appointment" ? "active" : ""}`}
              onClick={() => setActivePage("appointment")}
            >
              Book appointment
            </button>
          </div>
        ) : !isArtist ? (
          <div className="nav-links">
            <button
              type="button"
              className={`nav-link ${activePage === "designs" ? "active" : ""}`}
              onClick={() => setActivePage("designs")}
            >
              Designs
            </button>
            <button
              type="button"
              className={`nav-link ${activePage === "appointment" ? "active" : ""}`}
              onClick={() => setActivePage("appointment")}
            >
              Appointment
            </button>
          </div>
        ) : null}

        <div className="nav-actions">
          {currentUser ? (
            <>
              <span className="user-greeting">Hi, {currentUser.first_name}</span>
              <button
                type="button"
                className="btn-outline"
                onClick={() => {
                  delete api.defaults.headers.common.Authorization;
                  setCurrentUser(null);
                  setActivePage("designs");
                }}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="nav-link"
                onClick={() => setActivePage("login")}
              >
                Login
              </button>
              <button
                type="button"
                className="btn-gold"
                onClick={() => setActivePage("register")}
              >
                Register →
              </button>
            </>
          )}
        </div>
      </nav>

      <main className="studio-main">
        {apiError && <p className="error-banner" role="alert">{apiError}</p>}
        {isAdmin && activePage === "admin" ? (
          <AdminDashboard
            designs={designs}
            onDesignsChanged={setDesigns}
            artists={users.filter((user) => Number(user.user_type_id) === 2)}
            appointments={appointments}
            users={users}
            paymentTypes={paymentTypes}
            currentUser={currentUser}
            onUsersChanged={setUsers}
          />
        ) : isArtist || (isAdmin && activePage === "artist") ? (
          <ArtistDashboard
            appointments={
              isAdmin
                ? appointments
                : appointments.filter(
                    (appointment) =>
                      Number(appointment.artist_id) === Number(currentUser.user_id)
                  )
            }
            clients={users.filter((user) =>
              [1, 3].includes(Number(user.user_type_id))
            )}
            designs={designs}
            onConfirmAppointment={(appointment) =>
              handleAppointmentDecision(appointment, "Confirmed")
            }
            onDeclineAppointment={(appointment, note) =>
              handleAppointmentDecision(appointment, "Declined", note)
            }
          />
        ) : activePage === "designs" ? (
          <DesignGallery
            designs={designs}
            artists={users.filter((user) => user.user_type_id === 2)}
            onSelectDesign={(design) => {
              setPreselectedDesign(design);
              setActivePage("appointment");
            }}
          />
        ) : (
          <>
            <AppointmentForm
              key={
                editingAppointment
                  ? `edit-${editingAppointment._id || editingAppointment.appointment_id}`
                  : `new-${preselectedDesign?.design_id || "any"}`
              }
              onSubmitAppointment={handleSaveAppointment}
              editingAppointment={editingAppointment}
              onCancelEdit={() => setEditingAppointment(null)}
              onAuthRequested={(mode) => setActivePage(mode)}
              preselectedDesign={preselectedDesign}
              currentUser={currentUser}
              designs={designs}
              artists={users.filter((user) => user.user_type_id === 2)}
              paymentTypes={paymentTypes}
            />

            <AppointmentTable
              appointments={appointments.filter(
                (appointment) =>
                  currentUser &&
                  Number(appointment.client_id) === Number(currentUser.user_id)
              )}
              emptyMessage={
                currentUser
                  ? "You don’t have any appointments yet."
                  : "Log in to see your appointments."
              }
              onEdit={(appt) => setEditingAppointment(appt)}
              onDelete={handleDeleteAppointment}
            />
          </>
        )}
      </main>
    </div>
  );
}