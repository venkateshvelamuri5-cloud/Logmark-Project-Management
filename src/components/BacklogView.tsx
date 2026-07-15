import React from 'react';
import { Calendar, User, Trash2, Edit3, ClipboardList } from 'lucide-react';
import type { Task } from '../types';

interface BacklogViewProps {
  tasks: Task[];
  onTaskClick: (task: Task) => void;
  onDeleteTask: (id: string) => void;
}

export const BacklogView: React.FC<BacklogViewProps> = ({
  tasks,
  onTaskClick,
  onDeleteTask,
}) => {
  const getPriorityStyle = (priority: string) => {
    switch (priority) {
      case 'CRITICAL':
        return { backgroundColor: 'var(--priority-critical-bg)', color: 'var(--priority-critical-text)' };
      case 'HIGH':
        return { backgroundColor: 'var(--priority-high-bg)', color: 'var(--priority-high-text)' };
      case 'MEDIUM':
        return { backgroundColor: 'var(--priority-medium-bg)', color: 'var(--priority-medium-text)' };
      default:
        return { backgroundColor: 'var(--priority-low-bg)', color: 'var(--priority-low-text)' };
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'BACKLOG':
        return { backgroundColor: 'var(--status-backlog-pill)', color: 'var(--status-backlog-text)' };
      case 'TODO':
        return { backgroundColor: 'var(--status-todo-pill)', color: 'var(--status-todo-text)' };
      case 'IN_PROGRESS':
        return { backgroundColor: 'var(--status-progress-pill)', color: 'var(--status-progress-text)' };
      case 'IN_REVIEW':
        return { backgroundColor: 'var(--status-review-pill)', color: 'var(--status-review-text)' };
      default:
        return { backgroundColor: 'var(--status-done-pill)', color: 'var(--status-done-text)' };
    }
  };

  if (tasks.length === 0) {
    return (
      <div className="empty-state">
        <ClipboardList className="empty-state-icon" />
        <h3>No tasks found</h3>
        <p>Create a task or import task data to see the backlog checklist.</p>
      </div>
    );
  }

  return (
    <div className="backlog-view">
      <div className="backlog-header">
        <div>Title & Summary</div>
        <div>Status</div>
        <div>Priority</div>
        <div>Due Date</div>
        <div>Assignee</div>
        <div style={{ textAlign: 'right' }}>Actions</div>
      </div>
      {tasks.map((task) => (
        <div
          key={task.id}
          className="backlog-item"
          onClick={() => onTaskClick(task)}
        >
          <div className="backlog-title-section">
            <span className="backlog-title">{task.title}</span>
          </div>
          <div>
            <span className="backlog-status" style={getStatusStyle(task.status)}>
              {task.status.replace('_', ' ')}
            </span>
          </div>
          <div>
            <span className="card-priority" style={getPriorityStyle(task.priority)}>
              {task.priority}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.85rem' }}>
            <Calendar size={14} style={{ color: 'var(--text-muted)' }} />
            <span>{task.dueDate || 'No Date'}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.85rem' }}>
            <User size={14} style={{ color: 'var(--text-muted)' }} />
            <span className="card-assignee" style={{ margin: 0 }}>
              {task.assignee || 'Unassigned'}
            </span>
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '0.5rem',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="btn btn-secondary"
              style={{ padding: '0.25rem 0.5rem' }}
              onClick={() => onTaskClick(task)}
              title="Edit Task"
            >
              <Edit3 size={14} />
            </button>
            <button
              className="btn btn-danger"
              style={{ padding: '0.25rem 0.5rem', backgroundColor: '#fee2e2', color: '#b91c1c', borderColor: 'transparent' }}
              onClick={() => {
                if (confirm('Are you sure you want to delete this task?')) {
                  onDeleteTask(task.id);
                }
              }}
              title="Delete Task"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};
