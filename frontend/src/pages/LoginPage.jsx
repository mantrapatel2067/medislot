import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      const endpoint = isRegister ? '/auth/register' : '/auth/login';
      const payload = isRegister
        ? { name, email, phone, password }
        : { email, password };

      const res = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Authentication failed.');
        return;
      }

      if (isRegister) {
        setSuccessMsg('Registration successful. Please log in.');
        setIsRegister(false);
        setPassword('');
      } else {
        login(data.user, data.token);
        if (data.user.role === 'doctor') {
          navigate('/doctor');
        } else {
          navigate('/my-appointments');
        }
      }
    } catch {
      setError('Network error. Unable to reach the server.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-container narrow">
      <h2>{isRegister ? 'Patient Registration' : 'MediSlot Login'}</h2>
      <form onSubmit={handleSubmit} className="card-form">
        {isRegister && (
          <>
            <label>
              Full Name
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </label>
            <label>
              Phone (10 digits)
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                pattern="\d{10}"
                required
              />
            </label>
          </>
        )}

        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>

        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>

        {error && <p className="error-msg">{error}</p>}
        {successMsg && <p className="success-msg">{successMsg}</p>}

        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Please wait...' : isRegister ? 'Register' : 'Login'}
        </button>
      </form>

      <p className="toggle-auth">
        {isRegister ? 'Already have an account?' : 'New patient?'}{' '}
        <button
          type="button"
          className="btn-link"
          onClick={() => {
            setIsRegister(!isRegister);
            setError('');
            setSuccessMsg('');
          }}
        >
          {isRegister ? 'Login here' : 'Register here'}
        </button>
      </p>
    </div>
  );
}
