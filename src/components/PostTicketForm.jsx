import { useState, useRef } from 'react';

const PostTicketForm = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    problem: '',
    urgency: 'This week'
  });

  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const statusRef = useRef(null);

  const fieldRules = {
    name: {
      message: 'Enter the name you want other students to see.',
      valid: (value) => value.trim().length >= 2
    },
    email: {
      message: 'Enter a valid student email address.',
      valid: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
    },
    problem: {
      message: 'Add a little more detail so someone can claim this ticket.',
      valid: (value) => value.trim().length >= 12
    }
  };

  const validateField = (id) => {
    const rule = fieldRules[id];
    const value = formData[id];
    const valid = rule.valid(value);
    setErrors(prev => ({ ...prev, [id]: !valid }));
    return valid;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: !fieldRules[name].valid(value) }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const valid = Object.keys(fieldRules).every(validateField);

    if (!valid) {
      const firstInvalid = Object.keys(errors).find(key => errors[key]);
      if (firstInvalid) {
        const input = document.getElementById(firstInvalid);
        input?.focus();
      }
      return;
    }

    setSubmitted(true);
    setErrors({});

    // Auto-dismiss toast after 4 seconds
    setTimeout(() => {
      setSubmitted(false);
    }, 4000);
  };

  const fieldError = (id) => errors[id] ? fieldRules[id].message : '';

  return (
    <section className="post-ticket" id="post-ticket" aria-labelledby="post-title">
      <div className="post-ticket__heading">
        <p className="kicker">The desk is open</p>
        <h2 id="post-title">
          What needs<br />
          unblocking?
        </h2>
        <p>You are not committing to a big mentorship program. Start with one honest problem.</p>
      </div>

      <form className="ticket-form" id="ticketForm" noValidate onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="field">
            <label htmlFor="name">Your name</label>
            <input
              id="name"
              name="name"
              autoComplete="name"
              required
              value={formData.name}
              onChange={handleInputChange}
              aria-invalid={errors.name ? 'true' : 'false'}
            />
            <p className="field-error" id="name-error">{fieldError('name')}</p>
          </div>
          <div className="field">
            <label htmlFor="email">Student email</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={formData.email}
              onChange={handleInputChange}
              aria-invalid={errors.email ? 'true' : 'false'}
            />
            <p className="field-error" id="email-error">{fieldError('email')}</p>
          </div>
        </div>

        <div className="field">
          <label htmlFor="problem">What are you stuck on?</label>
          <textarea
            id="problem"
            name="problem"
            rows="4"
            required
            aria-describedby="problem-hint problem-error"
            value={formData.problem}
            onChange={handleInputChange}
            aria-invalid={errors.problem ? 'true' : 'false'}
          ></textarea>
          <p className="field-hint" id="problem-hint">
            A sentence or two is enough. Include the tool, assignment, or error if you can.
          </p>
          <p className="field-error" id="problem-error">{fieldError('problem')}</p>
        </div>

        <fieldset>
          <legend>How soon do you need it?</legend>
          <div className="urgency-options">
            <label>
              <input
                type="radio"
                name="urgency"
                value="This week"
                checked={formData.urgency === 'This week'}
                onChange={() => setFormData(prev => ({ ...prev, urgency: 'This week' }))}
              />
              <span>This week</span>
            </label>
            <label>
              <input
                type="radio"
                name="urgency"
                value="48 hours"
                checked={formData.urgency === '48 hours'}
                onChange={() => setFormData(prev => ({ ...prev, urgency: '48 hours' }))}
              />
              <span>Within 48 hours</span>
            </label>
            <label>
              <input
                type="radio"
                name="urgency"
                value="Today"
                checked={formData.urgency === 'Today'}
                onChange={() => setFormData(prev => ({ ...prev, urgency: 'Today' }))}
              />
              <span>Today</span>
            </label>
          </div>
        </fieldset>

        <button className="button button--red" type="submit">
          Post my ticket <span aria-hidden="true">↗</span>
        </button>

        <p className="form-note" id="form-note">
          Free for students. This demo does not send your information anywhere.
        </p>

        {submitted && (
          <div
            ref={statusRef}
            className="form-status is-success"
            id="formStatus"
            role="status"
            aria-live="polite"
            tabIndex="-1"
            style={{ padding: '.9rem', marginTop: '1.2rem', color: 'var(--ink)', background: 'var(--mint)', fontWeight: 650 }}
          >
            {formData.name}, your ticket is ready for the help queue. In this local demo it stays on this device.
          </div>
        )}
      </form>
    </section>
  );
};

export default PostTicketForm;