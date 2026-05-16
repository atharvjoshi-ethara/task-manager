import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

const inp = { width: '100%', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '10px 12px', fontSize: '0.95rem', outline: 'none', background: '#fafafa' };
const lbl = { display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#374151', marginBottom: '6px' };

export default function Register() {
  const [f, setF] = useState({ name: '', email: '', password: '', role: 'member' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault(); setLoading(true); setError('');
    try { await register(f.name, f.email, f.password, f.role); navigate('/dashboard'); }
    catch (err) { setError(err.response?.data?.message || 'Registration failed'); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f5f7fa' }}>
      <div style={{ background: '#fff', borderRadius: '16px', padding: '2.5rem', width: '100%', maxWidth: '420px', boxShadow: '0 4px 24px rgba(0,0,0,0.08)' }}>
        <h1 style={{ textAlign: 'center', color: '#4f46e5', marginBottom: '0.25rem', fontSize: '1.8rem' }}>TaskFlow</h1>
        <p style={{ textAlign: 'center', color: '#94a3b8', marginBottom: '2rem', fontSize: '0.9rem' }}>Create your account</p>
        {error && <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', borderRadius: '8px', padding: '10px 14px', fontSize: '0.875rem', marginBottom: '1rem' }}>{error}</div>}
        <form onSubmit={submit}>
          {[['Full Name', 'name', 'text'], ['Email', 'email', 'email'], ['Password (min 6)', 'password', 'password']].map(([label, key, type]) => (
            <div key={key} style={{ marginBottom: '1rem' }}>
              <label style={lbl}>{label}</label>
              <input style={inp} type={type} value={f[key]} onChange={e => setF(p => ({ ...p, [key]: e.target.value }))} required />
            </div>
          ))}
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={lbl}>Role</label>
            <select style={inp} value={f.role} onChange={e => setF(p => ({ ...p, role: e.target.value }))}>
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <button style={{ width: '100%', background: '#4f46e5', color: '#fff', border: 'none', borderRadius: '8px', padding: '11px', fontSize: '1rem', fontWeight: 700 }} disabled={loading}>
            {loading ? 'Creating...' : 'Create Account'}
          </button>
        </form>
        <p style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.875rem', color: '#94a3b8' }}>
          Have an account? <Link to="/login" style={{ color: '#4f46e5', fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
