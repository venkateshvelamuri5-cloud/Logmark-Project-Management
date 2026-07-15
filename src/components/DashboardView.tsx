import React from 'react';
import { 
  Users, 
  Hourglass, 
  Flame, 
  TrendingUp, 
  ClipboardList
} from 'lucide-react';
import type { Task, Member, ProjectStats } from '../types';

interface DashboardViewProps {
  tasks: Task[];
  members: Member[];
  stats: ProjectStats;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  tasks,
  members,
  stats,
}) => {
  // Calculations
  const remainingHours = Math.max(0, stats.totalEstimatedHours - stats.totalLoggedHours);
  const doneTasks = tasks.filter(t => t.status === 'DONE');
  const completionRate = stats.total > 0 ? Math.round((doneTasks.length / stats.total) * 100) : 0;

  // Workload calculations per member
  const memberWorkload = members.map(m => {
    const assignedTasks = tasks.filter(t => t.assignee.toLowerCase() === m.name.toLowerCase() || t.assignee === m.id);
    const estimated = assignedTasks.reduce((sum, t) => sum + (t.timeEstimated || 0), 0);
    const logged = assignedTasks.reduce((sum, t) => sum + (t.timeLogged || 0), 0);
    return {
      ...m,
      taskCount: assignedTasks.length,
      estimated,
      logged,
      doneCount: assignedTasks.filter(t => t.status === 'DONE').length,
    };
  });

  // Calculate unassigned work
  const unassignedTasks = tasks.filter(t => !t.assignee);
  const unassignedEstimated = unassignedTasks.reduce((sum, t) => sum + (t.timeEstimated || 0), 0);

  // Status distributions list
  const statusLabels = [
    { label: 'Backlog', count: stats.backlog, color: 'var(--status-backlog-text)', bg: 'var(--status-backlog-pill)' },
    { label: 'To Do', count: stats.todo, color: 'var(--status-todo-text)', bg: 'var(--status-todo-pill)' },
    { label: 'In Progress', count: stats.inProgress, color: 'var(--status-progress-text)', bg: 'var(--status-progress-pill)' },
    { label: 'In Review', count: stats.inReview, color: 'var(--status-review-text)', bg: 'var(--status-review-pill)' },
    { label: 'Done', count: stats.done, color: 'var(--status-done-text)', bg: 'var(--status-done-pill)' },
  ];

  return (
    <div className="dashboard-view-container" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Visual Analytics Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
        
        {/* Complete Rate Circular Progress mockup in card */}
        <div className="stat-card" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: '1.25rem' }}>
          <div>
            <span className="stat-title" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <TrendingUp size={14} /> Completion Rate
            </span>
            <span className="stat-value" style={{ fontSize: '2rem' }}>{completionRate}%</span>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
              {stats.done} of {stats.total} issues completed
            </p>
          </div>
          <div style={{
            position: 'relative',
            width: '70px',
            height: '70px',
            borderRadius: '50%',
            background: `conic-gradient(var(--status-done-text) ${completionRate}%, var(--border-color) 0)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              backgroundColor: 'var(--bg-card)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: '0.85rem'
            }}>
              🚀
            </div>
          </div>
        </div>

        {/* Time Progress Card */}
        <div className="stat-card" style={{ padding: '1.25rem' }}>
          <span className="stat-title" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <Hourglass size={14} /> Logmark Hours Logged
          </span>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', margin: '0.25rem 0' }}>
            <span className="stat-value" style={{ fontSize: '2rem' }}>{stats.totalLoggedHours}h</span>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>/ {stats.totalEstimatedHours}h estimated</span>
          </div>
          <div style={{ height: '8px', background: 'var(--border-color)', borderRadius: '4px', overflow: 'hidden', marginTop: '0.5rem' }}>
            <div style={{ 
              width: `${stats.totalEstimatedHours > 0 ? (stats.totalLoggedHours / stats.totalEstimatedHours) * 100 : 0}%`, 
              height: '100%', 
              backgroundColor: 'var(--color-primary)', 
              borderRadius: '4px',
              transition: 'width 0.4s ease'
            }} />
          </div>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', marginTop: '0.35rem' }}>
            {remainingHours}h remaining to meet estimates
          </span>
        </div>

        {/* Priority Card */}
        <div className="stat-card" style={{ padding: '1.25rem' }}>
          <span className="stat-title" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <Flame size={14} /> High Stakes / Critical
          </span>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', margin: '0.25rem 0' }}>
            <span className="stat-value" style={{ fontSize: '2rem', color: stats.critical > 0 ? 'var(--priority-critical-text)' : 'inherit' }}>
              {stats.critical}
            </span>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>critical issues</span>
          </div>
          <div style={{ display: 'flex', gap: '0.25rem', marginTop: '0.8rem' }}>
            {tasks.filter(t => t.priority === 'HIGH').length > 0 && (
              <span style={{ fontSize: '0.7rem', padding: '0.15rem 0.35rem', background: 'var(--priority-high-bg)', color: 'var(--priority-high-text)', borderRadius: '4px', fontWeight: 600 }}>
                {tasks.filter(t => t.priority === 'HIGH').length} High
              </span>
            )}
            {tasks.filter(t => t.priority === 'MEDIUM').length > 0 && (
              <span style={{ fontSize: '0.7rem', padding: '0.15rem 0.35rem', background: 'var(--priority-medium-bg)', color: 'var(--priority-medium-text)', borderRadius: '4px', fontWeight: 600 }}>
                {tasks.filter(t => t.priority === 'MEDIUM').length} Medium
              </span>
            )}
          </div>
        </div>

      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '1.5rem' }}>
        {/* Resource capacity panel */}
        <div className="stat-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
            <Users size={18} style={{ color: 'var(--color-primary)' }} /> Team Workload & Allocation Tracker
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {memberWorkload.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-muted)', border: '1.5px dashed var(--border-color)', borderRadius: '8px' }}>
                <Users size={32} style={{ opacity: 0.3, marginBottom: '0.5rem' }} />
                <p style={{ fontSize: '0.85rem' }}>No team members created yet.</p>
                <p style={{ fontSize: '0.75rem' }}>Go to workspace settings to add team directory.</p>
              </div>
            ) : (
              memberWorkload.map(m => {
                const percentage = m.estimated > 0 ? Math.round((m.logged / m.estimated) * 100) : 0;
                return (
                  <div key={m.id} style={{ display: 'grid', gridTemplateColumns: '120px 1fr 100px', alignItems: 'center', gap: '1rem' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{
                          width: '24px',
                          height: '24px',
                          borderRadius: '50%',
                          backgroundColor: m.avatarColor,
                          color: '#fff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 700,
                          fontSize: '0.75rem'
                        }}>
                          {m.name.charAt(0).toUpperCase()}
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontSize: '0.85rem', fontWeight: 700, whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden', maxWidth: '80px' }}>{m.name}</span>
                          <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{m.role.replace('_', ' ')}</span>
                        </div>
                      </div>
                    </div>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '0.2rem' }}>
                        <span style={{ color: 'var(--text-secondary)' }}>{m.taskCount} tasks assigned ({m.doneCount} done)</span>
                        <span style={{ fontWeight: 600 }}>{m.logged}h logged</span>
                      </div>
                      <div style={{ height: '6px', background: 'var(--border-color)', borderRadius: '3px', overflow: 'hidden' }}>
                        <div style={{ 
                          width: `${Math.min(100, m.estimated > 0 ? (m.logged / m.estimated) * 100 : 0)}%`, 
                          height: '100%', 
                          backgroundColor: percentage > 100 ? 'var(--color-danger)' : 'var(--status-done-text)',
                          borderRadius: '3px'
                        }} />
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', fontSize: '0.8rem' }}>
                      <span style={{ fontWeight: 700 }}>{m.estimated}h</span>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.7rem', display: 'block' }}>Estimated</span>
                    </div>
                  </div>
                );
              })
            )}

            {unassignedEstimated > 0 && (
              <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr 100px', alignItems: 'center', gap: '1rem', borderTop: '1px dashed var(--border-color)', paddingTop: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--text-muted)',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '0.75rem'
                  }}>
                    ?
                  </div>
                  <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-secondary)' }}>Unassigned</span>
                </div>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{unassignedTasks.length} unassigned tickets</span>
                </div>
                <div style={{ textAlign: 'right', fontSize: '0.8rem' }}>
                  <span style={{ fontWeight: 700 }}>{unassignedEstimated}h</span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.7rem', display: 'block' }}>Estimated</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Status Share breakdown */}
        <div className="stat-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
            <ClipboardList size={18} style={{ color: 'var(--color-primary)' }} /> Status Distribution
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {statusLabels.map((st, i) => {
              const sharePercent = stats.total > 0 ? Math.round((st.count / stats.total) * 100) : 0;
              return (
                <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                    <span style={{ color: st.color, fontWeight: 700, padding: '0.15rem 0.45rem', backgroundColor: st.bg, borderRadius: '4px', fontSize: '0.75rem' }}>{st.label}</span>
                    <span style={{ fontWeight: 800 }}>{st.count} ({sharePercent}%)</span>
                  </div>
                  <div style={{ height: '8px', background: 'var(--bg-hover)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ 
                      width: `${sharePercent}%`, 
                      height: '100%', 
                      backgroundColor: st.color,
                      borderRadius: '4px'
                    }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
};
