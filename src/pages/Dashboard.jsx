import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { ticketService } from '../services/ticketService';
import { profileService } from '../services/profileService';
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

  const loadTickets = useCallback(async () => {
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
  }, [user]);

  useEffect(() => {
    if (isAuthenticated) {
      loadTickets();
    }
  }, [isAuthenticated, loadTickets]);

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
      case TicketStatus.NEEDS_A_HAND: return 'var(--color-destructive)';
      case TicketStatus.CLAIMED: return 'var(--color-primary)';
      case TicketStatus.RESOLVED: return '#378e76';
      default: return 'var(--color-foreground)';
    }
  };

  const createdTickets = tickets.filter(t => t.creator_id === user?.id);
  const claimedTickets = tickets.filter(t => t.assigned_to === user?.id && t.creator_id !== user?.id);
  const resolvedTickets = tickets.filter(t => t.resolver_id === user?.id);
  const totalActivity = createdTickets.length + claimedTickets.length + resolvedTickets.length;
  const totalCreditsEarned = resolvedTickets.reduce((sum, t) => sum + (t.credits_earned || 0), 0);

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
            <span className="credits-icon" aria-hidden="true">💰</span>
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

      <nav className="dashboard-tabs" role="tablist" aria-label="Dashboard sections">
        {tabs.map(tab => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls={`panel-${tab.id}`}
            id={`tab-${tab.id}`}
            className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className="tab-icon" aria-hidden="true">{tab.icon}</span>
            <span className="tab-label">{tab.label}</span>
            {tab.count !== undefined && tab.count > 0 && (
              <span className="tab-count" aria-label={`${tab.count} ${tab.label.toLowerCase()}`}>{tab.count}</span>
            )}
          </button>
        ))}
      </nav>

      <main className="dashboard-content" role="tabpanel">
        {activeTab === 'post' && (
          <section id="panel-post" className="post-ticket-section" aria-labelledby="post-heading">
            <div className="section-header">
              <h2 id="post-heading">Post a new ticket</h2>
              <p>Stuck on something? Describe the problem and a peer who knows the answer will claim it.</p>
            </div>

            {!showPostForm ? (
              <button className="button button--red button--large" onClick={() => setShowPostForm(true)}>
                <span aria-hidden="true">+</span> Create ticket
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
                    aria-describedby={errors.title ? 'title-error' : undefined}
                  />
                  {errors.title && <p id="title-error" className="field-error">{errors.title}</p>}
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
                    aria-describedby={errors.details ? 'details-error' : undefined}
                  />
                  {errors.details && <p id="details-error" className="field-error">{errors.details}</p>}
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
          <section id="panel-my-tickets" className="tickets-section" aria-labelledby="my-tickets-heading">
            <div className="section-header">
              <h2 id="my-tickets-heading">My Tickets</h2>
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
          <section id="panel-helping" className="tickets-section" aria-labelledby="helping-heading">
            <div className="section-header">
              <h2 id="helping-heading">Tickets I'm Helping With</h2>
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
          <section id="panel-resolved" className="tickets-section" aria-labelledby="resolved-heading">
            <div className="section-header">
              <h2 id="resolved-heading">Resolved Tickets</h2>
              <p>Tickets you helped resolve. Credits earned: {totalCreditsEarned}</p>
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
          <section id="panel-profile" className="profile-section" aria-labelledby="profile-heading">
            <div className="profile-header">
              <div className="profile-avatar">
                {profile?.avatar_url ? (
                  <img src={profile.avatar_url} alt="" />
                ) : (
                  <span className="avatar-placeholder">{profile?.name?.charAt(0) || user?.email?.charAt(0) || '?'}</span>
                )}
              </div>
              <div className="profile-info">
                <h2 id="profile-heading">{profile?.name || user?.user_metadata?.name || 'Student'}</h2>
                <p className="profile-email">{user?.email}</p>
                <div className="profile-stats">
                  <div className="stat-card">
                    <span className="stat-value">{profile?.credits || 0}</span>
                    <span className="stat-label">Credits</span>
                  </div>
                  <div className="stat-card">
                    <span className="stat-value">{totalActivity}</span>
                    <span className="stat-label">Total Activity</span>
                  </div>
                  <div className="stat-card">
                    <span className="stat-value">{resolvedTickets.length}</span>
                    <span className="stat-label">Helped</span>
                  </div>
                  <div className="stat-card">
                    <span className="stat-value">{totalCreditsEarned}</span>
                    <span className="stat-label">Credits Earned</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="profile-activity">
              <h3>Recent Activity</h3>
              {(createdTickets.length + claimedTickets.length + resolvedTickets.length) === 0 ? (
                <div className="empty-state">
                  <p>No activity yet.</p>
                  <p className="empty-hint">Post a ticket or help a peer to get started.</p>
                </div>
              ) : (
                <div className="activity-list">
                  {[
                    ...createdTickets.slice(0, 3).map(t => ({ ...t, type: 'posted', date: t.created_at })),
                    ...claimedTickets.slice(0, 3).map(t => ({ ...t, type: 'claimed', date: t.claimed_at })),
                    ...resolvedTickets.slice(0, 3).map(t => ({ ...t, type: 'resolved', date: t.resolved_at }))
                  ]
                    .sort((a, b) => new Date(b.date) - new Date(a.date))
                    .slice(0, 5)
                    .map((activity, i) => (
                      <div key={`${activity.id}-${activity.type}-${i}`} className="activity-item">
                        <span className="activity-icon" style={{color: getStatusColor(activity.status)}}>
                          {activity.type === 'posted' ? '📝' : activity.type === 'claimed' ? '🤝' : '✅'}
                        </span>
                        <div className="activity-content">
                          <p className="activity-title">{activity.title}</p>
                          <p className="activity-meta">
                            {activity.type === 'posted' ? 'Posted' : activity.type === 'claimed' ? 'Claimed' : 'Resolved'} •
                            {new Date(activity.date).toLocaleDateString()}
                          </p>
                        </div>
                        {activity.credits_offered > 0 && (
                          <span className="activity-credits">{activity.type === 'resolved' ? '+' : ''}{activity.credits_offered} credits</span>
                        )}
                      </div>
                    ))}
                </div>
              )}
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