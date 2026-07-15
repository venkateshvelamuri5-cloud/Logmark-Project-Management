import React, { useState, useEffect, useRef } from 'react';
import { X, Trash2, Save, Play, Pause, RotateCcw, Clock } from 'lucide-react';
import type { Task, TaskPriority, TaskStatus, Member, ActivityLog } from '../types';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  task?: Task | null;
  members: Member[];
  onSave: (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'activities'> & { id?: string; activities?: ActivityLog[] }) => void;
  onDelete?: (id: string) => void;
}

export const TaskModal: React.FC<TaskModalProps> = ({
  isOpen,
  onClose,
  task,
  members,
  onSave,
  onDelete,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>('TODO');
  const [priority, setPriority] = useState<TaskPriority>('MEDIUM');
  const [dueDate, setDueDate] = useState('');
  const [assignee, setAssignee] = useState('');
  const [reporter, setReporter] = useState('');
  
  // Time tracking states
  const [timeEstimated, setTimeEstimated] = useState<number>(0);
  const [timeLogged, setTimeLogged] = useState<number>(0);
  
  // Live Timer States
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const timerIntervalRef = useRef<number | null>(null);

  // Manual Log hours input
  const [manualLogAmount, setManualLogAmount] = useState('');
  const [manualLogComment, setManualLogComment] = useState('');

  // Local copy of activities
  const [activities, setActivities] = useState<ActivityLog[]>([]);

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description);
      setStatus(task.status);
      setPriority(task.priority);
      setDueDate(task.dueDate);
      setAssignee(task.assignee);
      setReporter(task.reporter);
      setTimeEstimated(task.timeEstimated || 0);
      setTimeLogged(task.timeLogged || 0);
      setActivities(task.activities || []);
    } else {
      setTitle('');
      setDescription('');
      setStatus('TODO');
      setPriority('MEDIUM');
      setDueDate(new Date().toISOString().split('T')[0]);
      setAssignee('');
      setReporter('');
      setTimeEstimated(0);
      setTimeLogged(0);
      setActivities([]);
    }

    // Stop active timer when modal data changes
    stopTimer();
    setTimerSeconds(0);
  }, [task, isOpen]);

  // Cleanup timer interval on unmount
  useEffect(() => {
    return () => {
      stopTimer();
    };
  }, []);

  const startTimer = () => {
    if (isTimerRunning) return;
    setIsTimerRunning(true);
    timerIntervalRef.current = window.setInterval(() => {
      setTimerSeconds((prev) => prev + 1);
    }, 1000);
  };

  const stopTimer = () => {
    if (timerIntervalRef.current !== null) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    setIsTimerRunning(false);
  };

  const resetTimer = () => {
    stopTimer();
    setTimerSeconds(0);
  };

  // Convert timer session to hours and log it
  const logTimerTime = () => {
    if (timerSeconds < 5) {
      alert("Timer duration too short to log (must be at least 5 seconds).");
      return;
    }
    const loggedHours = parseFloat((timerSeconds / 3600).toFixed(4));
    const roundedHours = Math.round(loggedHours * 100) / 100 || 0.01;
    
    const activityComment = `Logged ${roundedHours}h via live stopwatch session`;
    const newLog: ActivityLog = {
      id: 'LOG-' + Math.floor(100000 + Math.random() * 900000),
      user: 'You',
      action: activityComment,
      timestamp: new Date().toISOString(),
    };

    setTimeLogged((prev) => Math.round((prev + roundedHours) * 100) / 100);
    setActivities((prev) => [newLog, ...prev]);
    setTimerSeconds(0);
    stopTimer();
    alert(`Logged ${roundedHours} hours to the task!`);
  };

  // Manual hours logger
  const handleManualLog = () => {
    const hours = parseFloat(manualLogAmount);
    if (isNaN(hours) || hours <= 0) {
      alert("Please enter a valid positive number of hours.");
      return;
    }

    const comment = manualLogComment.trim() 
      ? `Logged ${hours}h: "${manualLogComment.trim()}"`
      : `Logged ${hours}h manually`;

    const newLog: ActivityLog = {
      id: 'LOG-' + Math.floor(100000 + Math.random() * 900000),
      user: 'You',
      action: comment,
      timestamp: new Date().toISOString(),
    };

    setTimeLogged((prev) => Math.round((prev + hours) * 100) / 100);
    setActivities((prev) => [newLog, ...prev]);
    setManualLogAmount('');
    setManualLogComment('');
  };

  const formatTimerString = (sec: number) => {
    const hrs = Math.floor(sec / 3600).toString().padStart(2, '0');
    const mins = Math.floor((sec % 3600) / 60).toString().padStart(2, '0');
    const secs = (sec % 60).toString().padStart(2, '0');
    return `${hrs}:${mins}:${secs}`;
  };

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    // Track status/priority/estimate updates in activity timeline if changed
    const auditLogs: ActivityLog[] = [...activities];
    if (task) {
      if (task.status !== status) {
        auditLogs.unshift({
          id: 'AUD-' + Math.random().toString(),
          user: 'You',
          action: `Changed status from ${task.status} to ${status}`,
          timestamp: new Date().toISOString(),
        });
      }
      if (task.priority !== priority) {
        auditLogs.unshift({
          id: 'AUD-' + Math.random().toString(),
          user: 'You',
          action: `Changed priority from ${task.priority} to ${priority}`,
          timestamp: new Date().toISOString(),
        });
      }
      if (task.timeEstimated !== timeEstimated) {
        auditLogs.unshift({
          id: 'AUD-' + Math.random().toString(),
          user: 'You',
          action: `Updated time estimate to ${timeEstimated}h`,
          timestamp: new Date().toISOString(),
        });
      }
    } else {
      auditLogs.push({
        id: 'AUD-CREATE',
        user: 'You',
        action: 'Created task requirements',
        timestamp: new Date().toISOString(),
      });
    }

    onSave({
      id: task?.id,
      title,
      description,
      status,
      priority,
      dueDate,
      assignee,
      reporter,
      timeEstimated,
      timeLogged,
      activities: auditLogs,
    });
    onClose();
  };

  const progressPercent = timeEstimated > 0 ? Math.min(100, (timeLogged / timeEstimated) * 100) : 0;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" style={{ maxWidth: '800px' }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{task ? `Edit details: ${task.id}` : 'Create New Task'}</h2>
          <button className="close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="modal-body" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1.5rem' }}>
            
            {/* Left Side: General Requirements Form */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="form-group">
                <label htmlFor="task-title">Task Summary / Title</label>
                <input
                  id="task-title"
                  type="text"
                  className="form-input"
                  placeholder="e.g. Implement stripe webhook logic"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="task-status">Status</label>
                  <select
                    id="task-status"
                    className="form-select"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as TaskStatus)}
                  >
                    <option value="BACKLOG">Backlog</option>
                    <option value="TODO">Todo</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="IN_REVIEW">In Review</option>
                    <option value="DONE">Done</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="task-priority">Priority</label>
                  <select
                    id="task-priority"
                    className="form-select"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as TaskPriority)}
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="CRITICAL">Critical</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="task-due-date">Due Date</label>
                  <input
                    id="task-due-date"
                    type="date"
                    className="form-input"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="task-assignee">Assignee</label>
                  <select
                    id="task-assignee"
                    className="form-select"
                    value={assignee}
                    onChange={(e) => setAssignee(e.target.value)}
                  >
                    <option value="">Unassigned</option>
                    {members.map((m) => (
                      <option key={m.id} value={m.name}>
                        {m.name} ({m.role.replace('_', ' ')})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="task-reporter">Reporter</label>
                <input
                  id="task-reporter"
                  type="text"
                  className="form-input"
                  placeholder="Who reported this requirements?"
                  value={reporter}
                  onChange={(e) => setReporter(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="task-desc">User Requirements / Description</label>
                <textarea
                  id="task-desc"
                  className="form-textarea"
                  style={{ minHeight: '130px' }}
                  placeholder="Describe user requirements, acceptance criteria, and details..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </div>

            {/* Right Side: Startup Tracker (Times, live timer, and activities logs) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', paddingLeft: '1rem', borderLeft: '1px solid var(--border-color)' }}>
              
              {/* Estimates Header & progress bar */}
              <div>
                <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>
                  <Clock size={16} /> Time Tracking
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '0.75rem' }}>
                  <div className="form-group">
                    <label style={{ fontSize: '0.7rem' }}>Estimate (hours)</label>
                    <input
                      type="number"
                      className="form-input"
                      style={{ padding: '0.4rem' }}
                      min="0"
                      step="0.5"
                      value={timeEstimated || ''}
                      onChange={(e) => setTimeEstimated(Math.max(0, parseFloat(e.target.value) || 0))}
                    />
                  </div>
                  <div className="form-group">
                    <label style={{ fontSize: '0.7rem' }}>Logged (hours)</label>
                    <input
                      type="number"
                      className="form-input"
                      style={{ padding: '0.4rem' }}
                      min="0"
                      step="0.5"
                      value={timeLogged || ''}
                      onChange={(e) => setTimeLogged(Math.max(0, parseFloat(e.target.value) || 0))}
                    />
                  </div>
                </div>
                {timeEstimated > 0 && (
                  <div style={{ marginTop: '0.75rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-secondary)', marginBottom: '0.2rem' }}>
                      <span>Progress bar: {Math.round(progressPercent)}% logged</span>
                      <span>{timeLogged}h of {timeEstimated}h</span>
                    </div>
                    <div style={{ height: '8px', background: 'var(--border-color)', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{ 
                        width: `${progressPercent}%`, 
                        height: '100%', 
                        backgroundColor: progressPercent > 100 ? 'var(--color-danger)' : 'var(--status-done-text)',
                        borderRadius: '4px'
                      }} />
                    </div>
                  </div>
                )}
              </div>

              {/* Live Timer Section */}
              {task && (
                <div style={{ padding: '0.75rem', backgroundColor: 'var(--bg-app)', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.5rem' }}>
                    ⏱️ Active Stopwatch Timer
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontFamily: 'monospace', fontSize: '1.4rem', fontWeight: 700, color: isTimerRunning ? 'var(--color-primary)' : 'inherit' }}>
                      {formatTimerString(timerSeconds)}
                    </span>
                    <div style={{ display: 'flex', gap: '0.35rem' }}>
                      {isTimerRunning ? (
                        <button type="button" className="btn btn-secondary" style={{ padding: '0.35rem' }} onClick={stopTimer} title="Pause">
                          <Pause size={14} />
                        </button>
                      ) : (
                        <button type="button" className="btn btn-primary" style={{ padding: '0.35rem' }} onClick={startTimer} title="Play timer">
                          <Play size={14} />
                        </button>
                      )}
                      <button type="button" className="btn btn-secondary" style={{ padding: '0.35rem' }} onClick={resetTimer} title="Reset">
                        <RotateCcw size={14} />
                      </button>
                      <button 
                        type="button" 
                        className="btn btn-primary" 
                        style={{ padding: '0.35rem 0.5rem', fontSize: '0.75rem' }} 
                        onClick={logTimerTime}
                        disabled={timerSeconds === 0}
                      >
                        Log Time
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Manual Time Logging Form */}
              {task && (
                <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.5rem' }}>
                    Log Time Manually
                  </span>
                  <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <input
                      type="number"
                      className="form-input"
                      style={{ width: '80px', padding: '0.4rem' }}
                      placeholder="Hours"
                      min="0.1"
                      step="0.1"
                      value={manualLogAmount}
                      onChange={(e) => setManualLogAmount(e.target.value)}
                    />
                    <input
                      type="text"
                      className="form-input"
                      style={{ flex: 1, padding: '0.4rem' }}
                      placeholder="What did you work on?"
                      value={manualLogComment}
                      onChange={(e) => setManualLogComment(e.target.value)}
                    />
                    <button type="button" className="btn btn-secondary" style={{ padding: '0.4rem 0.75rem' }} onClick={handleManualLog}>
                      Log
                    </button>
                  </div>
                </div>
              )}

              {/* Audit logs & history logs list */}
              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem', flex: 1, minHeight: '120px', overflowY: 'auto' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.5rem' }}>
                  Activity / Audit History Log
                </span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '180px', overflowY: 'auto' }}>
                  {activities.length === 0 ? (
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>No activities logged yet.</span>
                  ) : (
                    activities.map((act) => (
                      <div key={act.id} style={{ fontSize: '0.75rem', borderBottom: '1px dashed var(--border-color)', paddingBottom: '0.25rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.65rem' }}>
                          <span style={{ fontWeight: 700 }}>{act.user}</span>
                          <span>{new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(act.timestamp).toLocaleDateString()}</span>
                        </div>
                        <div style={{ color: 'var(--text-primary)', marginTop: '0.1rem' }}>{act.action}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>

          </div>

          <div className="modal-footer">
            {task && onDelete && (
              <button
                type="button"
                className="btn btn-danger"
                style={{ marginRight: 'auto' }}
                onClick={() => {
                  if (confirm('Are you sure you want to delete this task?')) {
                    onDelete(task.id);
                    onClose();
                  }
                }}
              >
                <Trash2 size={16} /> Delete
              </button>
            )}
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              <Save size={16} /> {task ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
