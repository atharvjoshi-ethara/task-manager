import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

const STATUS_COLOR = { active: '#10b981', completed: '#6366f1', 'on-hold': '#f59e0b' };

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', deadline: '' });
  const navigate = useNavigate();

  const load = () => api.get('/projects').then(r => setProjects(r.data));
  useEffect(() => { load(); }, []);

  const create = async (e) => {
    e.preventDefault();
    await api.post('/projects', form);
    setShowForm(false);
    setForm({ name: '', description: '', deadline: '' });
    load();
  };

  const inp = { width: '100%', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '9px 12px', fontSize: '0.9rem', background: '#fafafa' };

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '2rem 1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ fontWeight: 700, color: '#0f172a', fontSize: '1.4rem' }}>Projects</h2>
        <button onClick={() => setShowForm(true)} style={{ background: '#4f46e5', color: '#fff', border: 'none', borderRadius: '8px', padding: '8px 18px', fontWeight: 600, fontSize: '0.9rem' }}>+ New Project</button>
      </div>

      {showForm && (
        <div style={{ background: '#fff', borderRadius: '12px', padding: '1.5rem', marginBottom: '1.5rem', border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <h3 style={{ marginBottom: '1rem', fontWeight: 700 }}>New Project</h3>
          <form onSubmit={create}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div style={{ gridColumn: '1/-1' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#374151', display: 'block', marginBottom: '5px' }}>Name *</label>
                <input style={inp} value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required />
              </div>
              <div>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#374151', display: 'block', marginBottom: '5px' }}>Description</label>
                <input style={inp} value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
              </div>
              <div>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#374151', display: 'block', marginBottom: '5px' }}>Deadline</label>
                <input style={inp} type="date" value={form.deadline} onChange={e => setForm(p => ({ ...p, deadline: e.target.value }))} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
              <button type="submit" style={{ background: '#4f46e5', color: '#fff', border: 'none', borderRadius: '8px', padding: '8px 20px', fontWeight: 600 }}>Create</button>
              <button type="button" onClick={() => setShowForm(false)} style={{ background: 'none', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '8px 20px', color: '#64748b' }}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '1.25rem' }}>
        {projects.map(p => {
          const totalTasks = p.taskCounts?.reduce((a, c) => a + c.count, 0) || 0;
          const doneTasks = p.taskCounts?.find(c => c.status === 'done')?.count || 0;
          const pct = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;
          return (
            <div key={p.id} onClick={() => navigate(`/projects/${p.id}`)}
              style={{ background: '#fff', borderRadius: '12px', padding: '1.5rem', border: '1px solid #e2e8f0', cursor: 'pointer', transition: 'box-shadow 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}
              onMouseEnter={e => e.currentTarget.style.boxShadow = '0 4px 16px rgba(79,70,229,0.12)'}
              onMouseLeave={e => e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.05)'}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                <h3 style={{ fontWeight: 700, color: '#0f172a', fontSize: '1rem' }}>{p.name}</h3>
                <span style={{ fontSize: '0.7rem', fontWeight: 700, padding: '3px 8px', borderRadius: '4px', background: (STATUS_COLOR[p.status] || '#94a3b8') + '20', color: STATUS_COLOR[p.status] || '#94a3b8', whiteSpace: 'nowrap' }}>{p.status}</span>
              </div>
              {p.description && <p style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '1rem', lineHeight: 1.5 }}>{p.description.slice(0, 80)}{p.description.length > 80 ? '...' : ''}</p>}
              <div style={{ background: '#f1f5f9', borderRadius: '4px', height: '4px', marginBottom: '0.75rem', overflow: 'hidden' }}>
                <div style={{ background: '#4f46e5', height: '100%', width: `${pct}%`, borderRadius: '4px', transition: 'width 0.3s' }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#94a3b8' }}>
                <span>{p.members?.length || 0} members</span>
                <span>{doneTasks}/{totalTasks} tasks</span>
                {p.deadline && <span>{new Date(p.deadline).toLocaleDateString()}</span>}
              </div>
            </div>
          );
        })}
        {projects.length === 0 && (
          <div style={{ gridColumn: '1/-1', textAlign: 'center', color: '#94a3b8', padding: '3rem' }}>
            <p style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>No projects yet. Create your first one!</p>
          </div>
        )}
      </div>
    </div>
  );
}
