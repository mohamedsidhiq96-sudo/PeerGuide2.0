import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { ticketService } from '../services/ticketService';
import { profileService } from '../services/profileService';
import { courseService } from '../services/courseService';
import { TicketStatus } from '../types';

const Dashboard = () => {
  const { user, profile, signOut, isAuthenticated, isDemoMode } = useAuth();
  const [activeTab, setActiveTab] = useState('post');
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showPostForm, setShowPostForm] = useState(false);

  // Post ticket form state
  const [formData, setFormData] = useState({
    title: '',
    details: '',
    urgency: 'This week'
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [postSuccess, setPostSuccess] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      loadTickets();
    }
  }, [isAuthenticated]);

  const loadTickets = async () => {
    if (!user) return;
    try {
      const userTickets = await ticketService.fetchTickets();
      const filtered = userTickets.filter(t =>
        t.creator_id === user.id || t.assigned_to === user.id
      );
      setTickets(filtered);
    } catch (err) {
      console.error('Failed to load tickets:', err);
    } finally {
      setLoading(false);
    }
  };

  const validateField = (name, value) => {
    switch (name) {
      case 'title':
        return value.trim().length >= 5 ? '' : 'Title must be at least 5 characters';
      case 'details':
        return value.trim().length >= 20 ? '' : 'Add more detail (at least 20 characters)';
      default:
        return '';
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: validateField(name, value) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {
      title: validateField('title', formData.title),
      details: validateField('details', formData.details)
    };
    if (Object.values(newErrors).some(e => e)) {
      setErrors(newErrors);
      return;
    }
    setSubmitting(true);
    try {
      await ticketService.createTicket({
        title: formData.title.trim(),
        details: formData.details.trim(),
        urgency: formData.urgency,
        userId: user.id,
        userName: profile?.name || user.user_metadata?.name || 'Anonymous'
      });
      setFormData({ title: '', details: '', urgency: 'This week' });
      setPostSuccess(true);
      setShowPostForm(false);
      setTimeout(() => setPostSuccess(false), 4000);
      loadTickets();
    } catch (err) {
      setErrors({ submit: err.message || 'Failed to post ticket' });
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case TicketStatus.NEEDS_A_HAND: return 'var(--red)';
      case TicketStatus.CLAIMED: return '#2c8972';
      case TicketStatus.RESOLVED: return '#378e76';
      default: return 'var(--ink)';
    }
  };

  const createdTickets = tickets.filter(t => t.creator_id === user?.id);
  const claimedTickets = tickets.filter(t => t.assigned_to === user?.id && t.creator_id !== user?.id);
  const resolvedTickets = tickets.filter(t => t.resolver_id === user?.id);

  const tabs = [
    { id: 'post', label: 'Post Ticket', icon: '➕' },
    { id: 'my-tickets', label: 'My Tickets', icon: '📝', count: createdTickets.length },
    { id: 'helping', label: 'Helping', icon: '🤝', count: claimedTickets.length },
    { id: 'resolved', label: 'Resolved', icon: '✅', count: resolvedTickets.length },
    { id: 'profile', label: 'Profile', icon: '👤' }
  ];

  if (!isAuthenticated) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner" />
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-left">
          <h1>Dashboard</h1>
          <p className="welcome-text">Welcome back, {profile?.name || user?.user_metadata?.name || 'Student'}!</p>
        </div>
        <div className="header-right">
          <div className="credits-badge">
            <span className="credits-icon">💰</span>
            <span className="credits-count">{profile?.credits || 0}</span>
            <span className="credits-label">credits</span>
          </div>
          <button className="button button--ink" onClick={signOut}>Sign out</button>
        </div>
      </header>

      {postSuccess && (
        <div className="toast toast--success" role="status">
          Ticket posted! It's now in the help queue.
        </div>
      )}

      <nav className="dashboard-tabs" role="tablist">
        {tabs.map(tab => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeTab === tab.id}
            className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className="tab-icon">{tab.icon}</span>
            <span className="tab-label">{tab.label}</span>
            {tab.count !== undefined && tab.count > 0 && (
              <span className="tab-count">{tab.count}</span>
            )}
          </button>
        ))}
      </nav>

      <main className="dashboard-content" role="tabpanel">
        {activeTab === 'post' && (
          <section className="post-ticket-section">
            <div className="section-header">
              <h2>Post a new ticket</h2>
              <p>Stuck on something? Describe the problem and a peer who knows the answer will claim it.</p>
            </div>

            {!showPostForm ? (
              <button className="button button--red button--large" onClick={() => setShowPostForm(true)}>
                <span>+</span> Create ticket
              </button>
            ) : (
              <form className="ticket-form" onSubmit={handleSubmit} noValidate>
                <div className="field">
                  <label htmlFor="title">Title</label>
                  <input
                    id="title"
                    name="title"
                    type="text"
                    required
                    value={formData.title}
                    onChange={handleInputChange}
                    placeholder="e.g., Firebase deploy failing with permission error"
                    aria-invalid={errors.title ? 'true' : 'false'}
                  />
                  {errors.title && <p className="field-error">{errors.title}</p>}
                </div>

                <div className="field">
                  <label htmlFor="details">Details</label>
                  <textarea
                    id="details"
                    name="details"
                    rows="5"
                    required
                    value={formData.details}
                    onChange={handleInputChange}
                    placeholder="What have you tried? What error are you seeing? Include code snippets if helpful."
                    aria-invalid={errors.details ? 'true' : 'false'}
                  />
                  {errors.details && <p className="field-error">{errors.details}</p>}
                </div>

                <fieldset>
                  <legend>How soon do you need help?</legend>
                  <div className="urgency-options">
                    {['This week', 'Within 48 hours', 'Today'].map(opt => (
                      <label key={opt}>
                        <input
                          type="radio"
                          name="urgency"
                          value={opt}
                          checked={formData.urgency === opt}
                          onChange={(e) => setFormData(prev => ({ ...prev, urgency: e.target.value }))}
                        />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                {errors.submit && <p className="field-error form-error">{errors.submit}</p>}

                <div className="form-actions">
                  <button type="button" className="button button--paper" onClick={() => { setShowPostForm(false); setErrors({}); }}>
                    Cancel
                  </button>
                  <button type="submit" className="button button--red" disabled={submitting} style={{flex: 1}}>
                    {submitting ? 'Posting...' : 'Post ticket →'}
                  </button>
                </div>

                <p className="form-note">Free for students. Your ticket will be visible to all peers.</p>
              </form>
            )}
          </section>
        )}

        {activeTab === 'my-tickets' && (
          <section className="tickets-section">
            <div className="section-header">
              <h2>My Tickets</h2>
              <p>Tickets you posted. Click to see details.</p>
            </div>
            {createdTickets.length === 0 ? (
              <div className="empty-state">
                <p>No tickets posted yet.</p>
                <button className="button button--red" onClick={() => setActiveTab('post')}>Post your first ticket</button>
              </div>
            ) : (
              <div className="tickets-grid">
                {createdTickets.map(ticket => (
                  <article key={ticket.id} className={`ticket-card ticket-${ticket.status}`}>
                    <div className="ticket-header">
                      <span className="ticket-status" style={{borderColor: getStatusColor(ticket.status)}}>{ticket.status}</span>
                      <span className="ticket-urgency">{ticket.urgency}</span>
                    </div>
                    <h3>{ticket.title}</h3>
                    <p className="ticket-details">{ticket.details}</p>
                    <div className="ticket-footer">
                      <span className="ticket-date">{new Date(ticket.created_at).toLocaleDateString()}</span>
                      {ticket.credits_offered > 0 && (
                        <span className="ticket-credits">+{ticket.credits_offered} credits</span>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === 'helping' && (
          <section className="tickets-section">
            <div className="section-header">
              <h2>Tickets I'm Helping With</h2>
              <p>Tickets you've claimed. Mark as resolved when done.</p>
            </div>
            {claimedTickets.length === 0 ? (
              <div className="empty-state">
                <p>You're not helping with any tickets right now.</p>
                <p className="empty-hint">Check the landing page for open tickets to claim.</p>
              </div>
            ) : (
              <div className="tickets-grid">
                {claimedTickets.map(ticket => (
                  <article key={ticket.id} className={`ticket-card ticket-${ticket.status}`}>
                    <div className="ticket-header">
                      <span className="ticket-status" style={{borderColor: getStatusColor(ticket.status)}}>{ticket.status}</span>
                      <span className="ticket-urgency">{ticket.urgency}</span>
                    </div>
                    <h3>{ticket.title}</h3>
                    <p className="ticket-details">{ticket.details}</p>
                    <p className="ticket-creator">Posted by {ticket.creator_name}</p>
                    <div className="ticket-footer">
                      <span className="ticket-date">Claimed {new Date(ticket.claimed_at).toLocaleDateString()}</span>
                      {ticket.credits_offered > 0 && (
                        <span className="ticket-credits">Earn +{ticket.credits_offered} credits</span>
                      )}
                    </div>
                    {ticket.status === TicketStatus.CLAIMED && (
                      <button className="button button--mint button--small" style={{marginTop: '1rem', width: '100%'}}>
                        Mark as resolved
                      </button>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === 'resolved' && (
          <section className="tickets-section">
            <div className="section-header">
              <h2>Resolved Tickets</h2>
              <p>Tickets you helped resolve. Credits earned: {resolvedTickets.reduce((sum, t) => sum + (t.credits_earned || 0), 0)}</p>
            </div>
            {resolvedTickets.length === 0 ? (
              <div className="empty-state">
                <p>No resolved tickets yet.</p>
              </div>
            ) : (
              <div className="tickets-grid">
                {resolvedTickets.map(ticket => (
                  <article key={ticket.id} className={`ticket-card ticket-${ticket.status}`}>
                    <div className="ticket-header">
                      <span className="ticket-status" style={{borderColor: getStatusColor(ticket.status)}}>{ticket.status}</span>
                    </div>
                    <h3>{ticket.title}</h3>
                    <p className="ticket-creator">Helped {ticket.creator_name}</p>
                    <div className="ticket-footer">
                      <span className="ticket-date">Resolved {new Date(ticket.resolved_at).toLocaleDateString()}</span>
                      <span className="ticket-credits earned">+{ticket.credits_earned || ticket.credits_offered || 0} credits</span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === 'profile' && (
          <section className="profile-section">
            <div className="profile-header">
              <div className="profile-avatar">
                {profile?.avatar_url ? (
                  <img src={profile.avatar_url} alt={profile.name} />
                ) : (
                  <span className="avatar-placeholder">{profile?.name?.charAt(0) || user?.email?.charAt(0) || '?'}</span>
                )}
              </div>
              <div className="profile-info">
                <h2>{profile?.name || user?.user_metadata?.name || 'Student'}</h2>
                <p className="profile-email">{user?.email}</p>
                <div className="profile-stats">
                  <div className="stat">
                    <span className="stat-value">{profile?.credits || 0}</span>
                    <span className="stat-label">Credits</span>
                  </div>
                  <div className="stat">
                    <span className="stat-value">{(createdTickets.length + claimedTickets.length + resolvedTickets.length)}</span>
                    <span className="stat-label">Total Activity</span>
                  </div>
                  <div className="stat">
                    <span className="stat-value">{resolvedTickets.length}</span>
                    <span className="stat-label">Helped</span>
                  </div>
                </div>
              </div>
            </div>

            {(profile?.badges || []).length > 0 && (
              <div className="profile-badges">
                <h3>Badges</h3>
                <div className="badges-list">
                  {profile.badges.map(badge => (
                    <span key={badge} className="badge">{badge}</span>
                  ))}
                </div>
              </div>
            )}

            {isDemoMode && (
              <div className="demo-notice">
                <p><strong>Demo mode:</strong> Using sample data. Connect your own Supabase project to persist data.</p>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
};

export default Dashboard;