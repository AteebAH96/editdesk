import React from 'react';
import { Link } from 'react-router-dom';
import { formatDate, formatRelativeDeadline, formatUpdated, statusContext } from '../utils.js';

const STATUS_CLASSES = {
  Pending: 'status-pending',
  'In Progress': 'status-progress',
  'In Review': 'status-review',
  Delivered: 'status-delivered',
};

export function Icon({ name, size = 18, className = '' }) {
  const paths = {
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
    document: <><rect x="5" y="3.5" width="14" height="17" rx="2.5" /><path d="M8.5 9h7M8.5 12.5h7M8.5 16h4" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    refresh: <><path d="M20 7v5h-5" /><path d="M4.7 9A8 8 0 0 1 18.5 6L20 7M4 17v-5h5" /><path d="M19.3 15A8 8 0 0 1 5.5 18L4 17" /></>,
    user: <><circle cx="12" cy="8" r="3.5" /><path d="M5 20c.7-3.1 3-4.8 7-4.8s6.3 1.7 7 4.8" /></>,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></>,
    moon: <path d="M20.4 15.4A8.5 8.5 0 0 1 8.6 3.6 8.5 8.5 0 1 0 20.4 15.4Z" />,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
    video: <><rect x="3" y="6" width="13" height="12" rx="2" /><path d="m16 10 5-3v10l-5-3" /></>,
    eye: <><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z" /><circle cx="12" cy="12" r="2.5" /></>,
    eyeOff: <><path d="m3 3 18 18M10.6 6.2A10.8 10.8 0 0 1 12 6c6.5 0 10 6 10 6a15 15 0 0 1-3.1 3.6M6.2 6.2C3.5 8 2 12 2 12s3.5 6 10 6c1.3 0 2.5-.2 3.5-.6" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></>,
  };
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name] || paths.document}
    </svg>
  );
}

export function Button({
  to,
  href,
  variant = 'primary',
  size = 'regular',
  loading = false,
  disabled = false,
  className = '',
  children,
  ...props
}) {
  const classes = ['button', 'button-' + variant, size === 'small' ? 'button-small' : '', className]
    .filter(Boolean)
    .join(' ');
  const content = <>{loading && <span className="button-spinner" aria-hidden="true" />}{children}</>;
  if (to) {
    return <Link className={classes} aria-disabled={disabled || loading} {...props} to={to}>{content}</Link>;
  }
  if (href) {
    return <a className={classes} aria-disabled={disabled || loading} {...props} href={href}>{content}</a>;
  }
  return (
    <button className={classes} disabled={disabled || loading} aria-busy={loading || undefined} {...props}>
      {content}
    </button>
  );
}

export function Card({ as: Element = 'section', className = '', children, ...props }) {
  return <Element className={['card', className].filter(Boolean).join(' ')} {...props}>{children}</Element>;
}

export function Field({ label, hint, error, id, children, className = '' }) {
  const describedBy = [hint ? id + '-hint' : '', error ? id + '-error' : ''].filter(Boolean).join(' ') || undefined;
  return (
    <div className={['field', className].filter(Boolean).join(' ')}>
      <label htmlFor={id}>{label}</label>
      {React.cloneElement(children, {
        id,
        'aria-invalid': error ? 'true' : undefined,
        'aria-describedby': describedBy,
      })}
      {hint && <small className="field-hint" id={id + '-hint'}>{hint}</small>}
      {error && <small className="field-error" id={id + '-error'}>{error}</small>}
    </div>
  );
}

export function PasswordField({ id, label, value, onChange, autoComplete, placeholder, minLength }) {
  const [visible, setVisible] = React.useState(false);
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="password-field">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          placeholder={placeholder}
          required
          minLength={minLength}
          maxLength={128}
        />
        <button
          className="password-visibility"
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
        >
          <Icon name={visible ? 'eyeOff' : 'eye'} size={16} />
          <span>{visible ? 'Hide' : 'Show'}</span>
        </button>
      </div>
    </div>
  );
}

export function StatusBadge({ status, showContext = false }) {
  return (
    <span className="status-wrap">
      <span className={'status-badge ' + (STATUS_CLASSES[status] || 'status-pending')}>
        <span className="status-dot" aria-hidden="true" />
        {status}
      </span>
      {showContext && <span className="status-context">{statusContext(status)}</span>}
    </span>
  );
}

export function DeadlineMeta({ deadline, status, compact = false }) {
  if (!deadline) return <span className="muted">—</span>;
  if (status === 'Delivered') {
    return <span className="deadline-meta is-delivered"><time dateTime={new Date(deadline).toISOString()}>{formatDate(deadline)}</time></span>;
  }
  const relative = formatRelativeDeadline(deadline);
  return (
    <span className={'deadline-meta' + (relative.startsWith('Overdue') ? ' is-overdue' : '')}>
      <span>{relative}</span>
      {!compact && <time dateTime={new Date(deadline).toISOString()}>{formatDate(deadline)}</time>}
    </span>
  );
}

export function UpdatedMeta({ value }) {
  if (!value) return null;
  return <time className="updated-meta" dateTime={new Date(value).toISOString()}>{formatUpdated(value)}</time>;
}

export function EmptyState({ icon = 'document', title, description, action, className = '' }) {
  return (
    <div className={['empty-state', className].filter(Boolean).join(' ')}>
      <span className="empty-icon"><Icon name={icon} size={19} /></span>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
      {action}
    </div>
  );
}

export function Skeleton({ rows = 3, className = '' }) {
  return (
    <div className={['skeleton-list', className].filter(Boolean).join(' ')} aria-label="Loading" role="status">
      <span className="sr-only">Loading</span>
      {Array.from({ length: rows }, (_, index) => (
        <div className="skeleton-row" key={index}>
          <i className="skeleton-mark" />
          <div className="skeleton-copy"><i /><i /></div>
          <i className="skeleton-pill" />
        </div>
      ))}
    </div>
  );
}

export function PageLoading({ message = 'Opening your workspace' }) {
  return (
    <section className="page-loading" role="status" aria-live="polite">
      <span className="page-loading-mark" aria-hidden="true"><Icon name="document" size={20} /></span>
      <div>
        <p className="page-eyebrow">EditDesk</p>
        <h1>{message}</h1>
      </div>
    </section>
  );
}

export function Toast({ children, kind = 'success' }) {
  if (!children) return null;
  return <p className={'toast toast-' + kind} role={kind === 'error' ? 'alert' : 'status'}>{children}</p>;
}
