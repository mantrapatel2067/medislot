const STATUS_COLOR_MAP = {
  booked: { backgroundColor: '#2563eb', color: '#ffffff' },
  'checked-in': { backgroundColor: '#0d9488', color: '#ffffff' },
  'in-consultation': { backgroundColor: '#ea580c', color: '#ffffff' },
  completed: { backgroundColor: '#16a34a', color: '#ffffff' },
  cancelled: { backgroundColor: '#6b7280', color: '#ffffff' },
};

function formatDateDDMMYYYY(dateValue) {
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return String(dateValue);
  const day = String(d.getUTCDate()).padStart(2, '0');
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const year = d.getUTCFullYear();
  return `${day}/${month}/${year}`;
}

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const pillStyle = STATUS_COLOR_MAP[status] || {
    backgroundColor: '#6b7280',
    color: '#ffffff',
  };

  return (
    <div className="appointment-card">
      <div className="card-header">
        <span className="appt-no">{appointmentNo}</span>
        <div className="badge-group">
          {visitType === 'video' && <span className="video-tag">VIDEO</span>}
          <span className="status-pill" style={pillStyle}>
            {status}
          </span>
        </div>
      </div>

      <div className="card-body">
        <p>
          <strong>Doctor:</strong> {doctorName}
        </p>
        <p>
          <strong>Date:</strong> {formatDateDDMMYYYY(date)}
        </p>
        <p>
          <strong>Time Slot:</strong> {timeSlot}
        </p>
        <p>
          <strong>Visit Type:</strong> {visitType}
        </p>
        <p>
          <strong>Fee:</strong> ₹{fee}
        </p>
      </div>

      {status === 'booked' && (
        <div className="card-footer">
          <button
            type="button"
            className="btn-danger"
            onClick={() => onCancel(appointmentNo)}
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}
