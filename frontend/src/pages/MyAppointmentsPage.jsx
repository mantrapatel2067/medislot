import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [statusFilter, setStatusFilter] = useState('All');
  const [visitTypeFilter, setVisitTypeFilter] = useState('All');

  useEffect(() => {
    let active = true;
    async function loadAppointments() {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`${API_URL}/appointments/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (res.status === 401) {
          logout();
          navigate('/');
          return;
        }

        if (!res.ok) {
          throw new Error('Request failed');
        }

        const data = await res.json();
        if (active) {
          setAppointments(data.appointments || []);
        }
      } catch {
        if (active) {
          setError('Unable to load your appointments. Please try again.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadAppointments();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  async function handleCancel(appointmentNo) {
    const target = appointments.find((a) => a.appointmentNo === appointmentNo);
    if (!target) return;

    try {
      const res = await fetch(`${API_URL}/appointments/${target._id}/cancel`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Unable to cancel appointment.');
        return;
      }

      setAppointments((prev) =>
        prev.map((a) => (a._id === data.appointment._id ? data.appointment : a))
      );
    } catch {
      setError('Unable to cancel appointment. Please try again.');
    }
  }

  const filteredAppointments = appointments.filter(
    (a) =>
      (statusFilter === 'All' || a.status === statusFilter) &&
      (visitTypeFilter === 'All' || a.visitType === visitTypeFilter)
  );

  return (
    <div className="page-container">
      <div className="page-header">
        <h2>My Appointments</h2>
        <div className="filters">
          <label>
            Status:{' '}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All</option>
              <option value="booked">booked</option>
              <option value="checked-in">checked-in</option>
              <option value="in-consultation">in-consultation</option>
              <option value="completed">completed</option>
              <option value="cancelled">cancelled</option>
            </select>
          </label>

          <label>
            Visit Type:{' '}
            <select
              value={visitTypeFilter}
              onChange={(e) => setVisitTypeFilter(e.target.value)}
            >
              <option value="All">All</option>
              <option value="in-person">in-person</option>
              <option value="video">video</option>
            </select>
          </label>
        </div>
      </div>

      {loading && <p className="loading">Loading appointments...</p>}
      {!loading && error && <p className="error-msg">{error}</p>}

      {!loading && !error && filteredAppointments.length === 0 && (
        <p className="empty-msg">No appointments match the selected filters.</p>
      )}

      <div className="cards-grid">
        {!loading &&
          !error &&
          filteredAppointments.map((appt) => (
            <AppointmentCard
              key={appt._id}
              appointmentNo={appt.appointmentNo}
              doctorName={appt.doctorId?.name || 'Doctor'}
              date={appt.date}
              timeSlot={appt.timeSlot}
              visitType={appt.visitType}
              status={appt.status}
              fee={appt.fee}
              onCancel={handleCancel}
            />
          ))}
      </div>
    </div>
  );
}
