import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

const STATUS_COLOR = { todo: '#6366f1', 'in-progress': '#f59e0b', review: '#3b82f6', done: '#10b981' };
const PRIORITY_COLOR = { low: '#94a3b8', medium: '#f59e0b', high: '#ef4444', critical: '#dc2626' };

function StatBox({ label, value, color }) {
  return (
    <div style={{ background: '#fff', borderRadius: '12px', padding: '1.25rem 1.5rem', borderLeft: `4px solid ${color}`, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
      <p style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '0.4rem' }}>{label}</p>
      <p style={{ fontSize: '2rem', fontWeight: 800, color }}>{value}</p>
    </div>
  );
}

function TaskRow({ task, onClick }) {
  const overdue = task.due_date && task.due_date < new Date().toISOString().split('T')[0] && task.status !== 'done';
  return (
    <div onClick={onClick} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.85rem 1rem', borderRadius: '8px', background: '#fafafa', border: `1px solid ${overdue ? '#fecaca' : '#e2e8f0'}`, cursor: 'pointer', transition: 'background 0.15s' }}
      onMouseEnter={e => e.currentTarget.style.background = '#f1f5f9'}
      onMouseLeave={e => e.currentTarget.style.background = '#fafafa'}>
      <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: STATUS_COLOR[task.status] || '#ccc', flexShrink: 0 }} />
      <span style={{ flex: 1, fontWeight: 500, fontSize: '0.9rem', color: '#1e293b' }}>{task.title}</span>
      {task.project_name && <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{task.project_name}</span>}
      <span style={{ fontSize: '0.7rem', fontWeight: 600, padding: '2px 8px', borderRadius: '4px', background: PRIORITY_COLOR[task.priority] + '20', color: PRIORITY_COLOR[task.priority] }}>{task.priority}</span>
      {overdue && <span style={{ fontSize: '0.7rem', fontWeight: 700, padding: '2px 8px', borderRadius: '4px', background: '#fef2f2', color: '#ef4444' }}>OVERDUE</span>}
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const navigate = useNavigate();

  useEffect(() => { api.get('/dashboard').then(r => setData(r.data)); }, []);

  if (!data) return <div style={{ padding: '2rem', color: '#94a3b8' }}>Loading...</div>;
  const { stats, recentTasks, overdueTasks, projectCount } = data;

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '2rem 1.5rem' }}>
      <h2 style={{ fontWeight: 700, color: '#0f172a', marginBottom: '1.5rem', fontSize: '1.4rem' }}>Dashboard</h2>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <StatBox label="Total Tasks" value={stats.total} color="#6366f1" />
        <StatBox label="In Progress" value={stats.inProgress} color="#f59e0b" />
        <StatBox label="Done" value={stats.done} color="#10b981" />
        <StatBox label="Overdue" value={stats.overdue} color="#ef4444" />
        <StatBox label="Projects" value={projectCount} color="#3b82f6" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        <div style={{ background: '#fff', borderRadius: '12px', padding: '1.5rem', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <h3 style={{ fontWeight: 700, marginBottom: '1rem', color: '#0f172a', fontSize: '1rem' }}>Recent Tasks</h3>
          {recentTasks.length === 0
            ? <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>No tasks yet. Join a project to get started.</p>
            : <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {recentTasks.map(t => <TaskRow key={t.id} task={t} onClick={() => navigate(`/projects/${t.project_id}`)} />)}
              </div>
          }
        </div>
        <div style={{ background: '#fff', borderRadius: '12px', padding: '1.5rem', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <h3 style={{ fontWeight: 700, marginBottom: '1rem', color: '#ef4444', fontSize: '1rem' }}>Overdue Tasks</h3>
          {overdueTasks.length === 0
            ? <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>No overdue tasks!</p>
            : <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {overdueTasks.map(t => <TaskRow key={t.id} task={t} onClick={() => navigate(`/projects/${t.project_id}`)} />)}
              </div>
          }
        </div>
      </div>
    </div>
  );
}
