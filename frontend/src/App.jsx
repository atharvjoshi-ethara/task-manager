import { BrowserRouter, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import ProjectDetail from './pages/ProjectDetail';

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  if (!user) return null;
  return (
    <nav style={{ background: '#fff', borderBottom: '1px solid #e2e8f0', padding: '0 1.5rem', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 50, boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
      <Link to="/dashboard" style={{ fontWeight: 800, fontSize: '1.2rem', color: '#4f46e5', letterSpacing: '-0.5px' }}>TaskFlow</Link>
      <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
        <Link to="/dashboard" style={{ color: '#64748b', fontWeight: 500, fontSize: '0.9rem' }}>Dashboard</Link>
        <Link to="/projects" style={{ color: '#64748b', fontWeight: 500, fontSize: '0.9rem' }}>Projects</Link>
        <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>{user.name} · <span style={{ color: user.role === 'admin' ? '#4f46e5' : '#64748b', fontWeight: 600 }}>{user.role}</span></span>
        <button onClick={() => { logout(); navigate('/login'); }} style={{ background: 'none', border: '1px solid #e2e8f0', borderRadius: '6px', padding: '5px 12px', fontSize: '0.85rem', color: '#64748b' }}>Logout</button>
      </div>
    </nav>
  );
}

function Guard({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', color: '#4f46e5', fontSize: '1rem' }}>Loading...</div>;
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<Guard><Dashboard /></Guard>} />
          <Route path="/projects" element={<Guard><Projects /></Guard>} />
          <Route path="/projects/:id" element={<Guard><ProjectDetail /></Guard>} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
