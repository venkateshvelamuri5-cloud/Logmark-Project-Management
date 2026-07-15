import React, { useState } from 'react';
import { Users, Plus, Trash2, UserPlus } from 'lucide-react';
import type { Member, MemberRole, Task } from '../types';

interface MembersDirectoryProps {
  members: Member[];
  tasks: Task[];
  onAddMember: (name: string, role: MemberRole) => void;
  onRemoveMember: (id: string) => void;
}

export const MembersDirectory: React.FC<MembersDirectoryProps> = ({
  members,
  tasks,
  onAddMember,
  onRemoveMember,
}) => {
  const [name, setName] = useState('');
  const [role, setRole] = useState<MemberRole>('DEVELOPER');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddMember(name.trim(), role);
    setName('');
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 2fr', gap: '2rem' }}>
      
      {/* Create Team Member Form */}
      <div className="stat-card" style={{ padding: '1.5rem', alignSelf: 'start' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>
          <UserPlus size={18} style={{ color: 'var(--color-primary)' }} /> Add Team Member
        </h3>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="form-group">
            <label htmlFor="member-name">Full Name</label>
            <input
              id="member-name"
              type="text"
              className="form-input"
              placeholder="e.g. Vikas K."
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="member-role">Logmark Role</label>
            <select
              id="member-role"
              className="form-select"
              value={role}
              onChange={(e) => setRole(e.target.value as MemberRole)}
            >
              <option value="DEVELOPER">Developer</option>
              <option value="DESIGNER">Designer</option>
              <option value="QA">QA / Tester</option>
              <option value="PRODUCT_MANAGER">Product Manager</option>
            </select>
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: '0.5rem' }}>
            <Plus size={16} /> Add Member
          </button>
        </form>
      </div>

      {/* Directory List */}
      <div className="stat-card" style={{ padding: '1.5rem' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>
          <Users size={18} style={{ color: 'var(--color-primary)' }} /> Team Directory ({members.length})
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {members.length === 0 ? (
            <div className="empty-state" style={{ padding: '3rem 1rem' }}>
              <Users className="empty-state-icon" />
              <h3>No team members in registry</h3>
              <p>Add people on the left form to assign tasks or track their effort.</p>
            </div>
          ) : (
            members.map(m => {
              const memberTasks = tasks.filter(t => t.assignee.toLowerCase() === m.name.toLowerCase() || t.assignee === m.id);
              const openTasks = memberTasks.filter(t => t.status !== 'DONE').length;
              
              return (
                <div 
                  key={m.id} 
                  style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center', 
                    padding: '0.75rem', 
                    border: '1px solid var(--border-color)', 
                    borderRadius: '8px',
                    backgroundColor: 'var(--bg-app)'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      backgroundColor: m.avatarColor,
                      color: 'white',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                      fontSize: '0.9rem'
                    }}>
                      {m.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <span style={{ fontWeight: 700, display: 'block', fontSize: '0.9rem' }}>{m.name}</span>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>{m.role.replace('_', ' ')}</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                    <div style={{ textAlign: 'right', fontSize: '0.75rem' }}>
                      <span style={{ fontWeight: 700, display: 'block' }}>{memberTasks.length} tasks</span>
                      <span style={{ color: 'var(--text-secondary)' }}>{openTasks} open issues</span>
                    </div>
                    <button
                      className="btn btn-danger"
                      style={{ padding: '0.35rem', backgroundColor: '#fee2e2', color: '#b91c1c', borderColor: 'transparent' }}
                      onClick={() => {
                        if (confirm(`Remove ${m.name} from directory? Unassigns their active tasks.`)) {
                          onRemoveMember(m.id);
                        }
                      }}
                      title="Remove Member"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

    </div>
  );
};
