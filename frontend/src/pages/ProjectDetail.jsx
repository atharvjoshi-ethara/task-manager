import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../AuthContext';

const STATUSES = ['todo', 'in-progress', 'review', 'done'];
const PRIORITIES = ['low', 'medium', 'high', 'critical'];
const STATUS_COLOR = { todo: '#6366f1', 'in-progress': '#f59e0b', review: '#3b82f6', done: '#10b981' };
const PRIORITY_COLOR = { low: '#94a3b8', medium: '#f59e0b', high: '#ef4444', critical: '#dc2626' };

function Badge({ label, color }) {
  return <span style={{ fontSize: '0.7rem', fontWeight: 700, padding: '2px 7px', borderRadius: '4px', background: color + '20', color }}>{label}</span>;
}

export default function ProjectDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [showTask, setShowTask] = useState(false);
  const [showMember, setShowMember] = useState(false);
  const [taskForm, setTaskForm] = useState({ title: '', description: '', priority: 'medium', status: 'todo', due_date: '', assignee_id: '' });
  const [memberForm, setMemberForm] = useState({ userId: '', role: 'member' });
  const [activeTask, setActiveTask] = useState(null);

  const load = () => api.get(`/projects/${id}`).then(r => setProject(r.data));
  useEffect(() => { load(); api.get('/auth/users').then(r => setAllUsers(r.data)); }, [id]);

  const createTask = async (e) => {
    e.preventDefault();
    await api.post('/tasks', { ...taskForm, project_id: id });
    setShowTask(false);
    setTaskForm({ title: '', description: '', priority: 'medium', status: 'todo', due_date: '', assignee_id: '' });
    load();
  };

  const updateStatus = async (taskId, status) => {
    await api.put(`/tasks/${taskId}`, { status });
    if (activeTask?.id === taskId) setActiveTask(t => ({ ...t, status }));
    load();
  };

  const deleteTask = async (taskId) => {
    if (!confirm('Delete this task?')) return;
    await api.delete(`/tasks/${taskId}`);
    setActiveTask(null); load();
  };

  const addMember = async (e) => {
    e.preventDefault();
    await api.post(`/projects/${id}/members`, memberForm);
    setShowMember(false); load();
  };

  const inp = { width: '100%', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '9px 12px', fontSize: '0.875rem', background: '#fafafa', outline: 'none' };
  const lbl = { display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#374151', marginBottom: '5px' };

  if (!project) return <div style={{ padding: '2rem', color: '#94a3b8' }}>Loading...</div>;

  const tasksByStatus = STATUSES.reduce((acc, s) => ({ ...acc, [s]: project.tasks?.filter(t => t.status === s) || [] }), {});
  const isMemberAdmin = project.members?.some(m => m.id === user?.id && m.project_role === 'admin');
  const isOwner = project.owner_id === user?.id;
  const canManage = isOwner || isMemberAdmin || user?.role === 'admin';
  const today = new Date().toISOString().split('T')[0];

  return (
    <div style={{ maxWidth: '1300px', margin: '0 auto', padding: '2rem 1.5rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
        <div>
          <h2 style={{ fontWeight: 700, color: '#0f172a', fontSize: '1.4rem' }}>{project.name}</h2>
          {project.description && <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '0.25rem' }}>{project.description}</p>}
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          {canManage && <button onClick={() => setShowMember(true)} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '7px 14px', fontSize: '0.85rem', color: '#374151', fontWeight: 500 }}>+ Member</button>}
          <button onClick={() => setShowTask(true)} style={{ background: '#4f46e5', color: '#fff', border: 'none', borderRadius: '8px', padding: '7px 16px', fontSize: '0.85rem', fontWeight: 600 }}>+ Task</button>
        </div>
      </div>

      {/* Members */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
        {project.members?.map(m => (
          <span key={m.id} style={{ background: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: '20px', padding: '4px 12px', fontSize: '0.78rem', color: '#475569' }}>
            {m.name} <span style={{ color: m.project_role === 'admin' ? '#4f46e5' : '#94a3b8' }}>({m.project_role})</span>
          </span>
        ))}
      </div>

      {/* Add Task Form */}
      {showTask && (
        <div style={{ background: '#fff', borderRadius: '12px', padding: '1.5rem', marginBottom: '1.5rem', border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <h3 style={{ fontWeight: 700, marginBottom: '1rem', fontSize: '1rem' }}>New Task</h3>
          <form onSubmit={createTask}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.875rem' }}>
              <div style={{ gridColumn: '1/-1' }}>
                <label style={lbl}>Title *</label>
                <input style={inp} value={taskForm.title} onChange={e => setTaskForm(p => ({ ...p, title: e.target.value }))} required />
              </div>
              <div style={{ gridColumn: '1/-1' }}>
                <label style={lbl}>Description</label>
                <textarea style={{ ...inp, resize: 'vertical' }} rows={2} value={taskForm.description} onChange={e => setTaskForm(p => ({ ...p, description: e.target.value }))} />
              </div>
              {[['Priority', 'priority', PRIORITIES], ['Status', 'status', STATUSES]].map(([label, key, opts]) => (
                <div key={key}>
                  <label style={lbl}>{label}</label>
                  <select style={inp} value={taskForm[key]} onChange={e => setTaskForm(p => ({ ...p, [key]: e.target.value }))}>
                    {opts.map(o => <option key={o} value={o}>{o}</option>)}
                  </select>
                </div>
              ))}
              <div>
                <label style={lbl}>Due Date</label>
                <input style={inp} type="date" value={taskForm.due_date} onChange={e => setTaskForm(p => ({ ...p, due_date: e.target.value }))} />
              </div>
              <div>
                <label style={lbl}>Assignee</label>
                <select style={inp} value={taskForm.assignee_id} onChange={e => setTaskForm(p => ({ ...p, assignee_id: e.target.value }))}>
                  <option value="">Unassigned</option>
                  {project.members?.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
              <button type="submit" style={{ background: '#4f46e5', color: '#fff', border: 'none', borderRadius: '8px', padding: '8px 20px', fontWeight: 600 }}>Create</button>
              <button type="button" onClick={() => setShowTask(false)} style={{ background: 'none', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '8px 20px', color: '#64748b' }}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Add Member Form */}
      {showMember && (
        <div style={{ background: '#fff', borderRadius: '12px', padding: '1.25rem', marginBottom: '1.5rem', border: '1px solid #e2e8f0' }}>
          <h3 style={{ fontWeight: 700, marginBottom: '1rem', fontSize: '1rem' }}>Add Member</h3>
          <form onSubmit={addMember} style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <select required value={memberForm.userId} onChange={e => setMemberForm(p => ({ ...p, userId: e.target.value }))}
              style={{ ...inp, flex: 2, minWidth: '180px' }}>
              <option value="">Select user...</option>
              {allUsers.filter(u => !project.members?.find(m => m.id === u.id)).map(u => <option key={u.id} value={u.id}>{u.name} ({u.email})</option>)}
            </select>
            <select value={memberForm.role} onChange={e => setMemberForm(p => ({ ...p, role: e.target.value }))} style={{ ...inp, flex: 1, minWidth: '100px' }}>
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </select>
            <button type="submit" style={{ background: '#4f46e5', color: '#fff', border: 'none', borderRadius: '8px', padding: '8px 16px', fontWeight: 600, whiteSpace: 'nowrap' }}>Add</button>
            <button type="button" onClick={() => setShowMember(false)} style={{ background: 'none', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '8px 14px', color: '#64748b' }}>Cancel</button>
          </form>
        </div>
      )}

      {/* Kanban Board */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
        {STATUSES.map(status => (
          <div key={status} style={{ background: '#f8fafc', borderRadius: '12px', padding: '1rem', border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.875rem' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', color: STATUS_COLOR[status] }}>{status.replace('-', ' ')}</span>
              <span style={{ fontSize: '0.75rem', background: STATUS_COLOR[status] + '20', color: STATUS_COLOR[status], borderRadius: '10px', padding: '1px 7px', fontWeight: 700 }}>{tasksByStatus[status].length}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
              {tasksByStatus[status].map(task => {
                const overdue = task.due_date && task.due_date < today;
                return (
                  <div key={task.id} onClick={() => setActiveTask(task)}
                    style={{ background: '#fff', borderRadius: '8px', padding: '0.875rem', border: `1px solid ${overdue ? '#fecaca' : '#e2e8f0'}`, cursor: 'pointer', boxShadow: '0 1px 2px rgba(0,0,0,0.04)', transition: 'box-shadow 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)'}
                    onMouseLeave={e => e.currentTarget.style.boxShadow = '0 1px 2px rgba(0,0,0,0.04)'}>
                    <p style={{ fontWeight: 600, color: '#1e293b', fontSize: '0.875rem', marginBottom: '0.5rem', lineHeight: 1.4 }}>{task.title}</p>
                    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                      <Badge label={task.priority} color={PRIORITY_COLOR[task.priority]} />
                      {overdue && <Badge label="overdue" color="#ef4444" />}
                    </div>
                    {task.assignee_name && <p style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: '#94a3b8' }}>{task.assignee_name}</p>}
                    {task.due_date && <p style={{ fontSize: '0.72rem', color: overdue ? '#ef4444' : '#94a3b8', marginTop: '0.25rem' }}>{new Date(task.due_date + 'T00:00:00').toLocaleDateString()}</p>}
                  </div>
                );
              })}
              {tasksByStatus[status].length === 0 && <p style={{ textAlign: 'center', color: '#cbd5e1', fontSize: '0.8rem', padding: '1rem 0' }}>Empty</p>}
            </div>
          </div>
        ))}
      </div>

      {/* Task Modal */}
      {activeTask && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}
          onClick={e => e.target === e.currentTarget && setActiveTask(null)}>
          <div style={{ background: '#fff', borderRadius: '16px', padding: '2rem', width: '90%', maxWidth: '460px', boxShadow: '0 20px 60px rgba(0,0,0,0.15)', position: 'relative' }}>
            <button onClick={() => setActiveTask(null)} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', fontSize: '1.2rem', color: '#94a3b8', lineHeight: 1 }}>x</button>
            <h3 style={{ fontWeight: 700, color: '#0f172a', marginBottom: '0.5rem', paddingRight: '2rem' }}>{activeTask.title}</h3>
            {activeTask.description && <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '1rem', lineHeight: 1.5 }}>{activeTask.description}</p>}
            <div style={{ marginBottom: '1rem' }}>
              <label style={lbl}>Update Status</label>
              <select style={inp} defaultValue={activeTask.status} onChange={e => updateStatus(activeTask.id, e.target.value)}>
                {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
              <Badge label={activeTask.priority} color={PRIORITY_COLOR[activeTask.priority]} />
              <Badge label={activeTask.status} color={STATUS_COLOR[activeTask.status]} />
            </div>
            {activeTask.assignee_name && <p style={{ fontSize: '0.85rem', color: '#64748b' }}>Assigned to: <strong>{activeTask.assignee_name}</strong></p>}
            {activeTask.due_date && <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '0.25rem' }}>Due: {new Date(activeTask.due_date + 'T00:00:00').toLocaleDateString()}</p>}
            {(activeTask.creator_id === user?.id || user?.role === 'admin') && (
              <button onClick={() => deleteTask(activeTask.id)}
                style={{ width: '100%', marginTop: '1.25rem', background: '#fef2f2', color: '#ef4444', border: '1px solid #fecaca', borderRadius: '8px', padding: '9px', fontWeight: 600 }}>
                Delete Task
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
