import { memo } from 'react';
import { Link } from 'react-router-dom';

export function Button({ children, to, tone = 'primary', type = 'button', ...props }) {
  const className = 'button button-' + tone;
  return to
    ? <Link className={className} to={to} {...props}>{children}</Link>
    : <button className={className} type={type} {...props}>{children}</button>;
}

export function PageHeading({ eyebrow, title, description, action }) {
  return <div className="page-heading">
    <div>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h1>{title}</h1>
      {description && <p className="lead">{description}</p>}
    </div>
    {action}
  </div>;
}

export function Field({ name, label, error, multiline, options, ...props }) {
  const Tag = options ? 'select' : multiline ? 'textarea' : 'input';
  return <div className="field">
    <label htmlFor={name}>{label}</label>
    <Tag id={name} name={name} aria-invalid={Boolean(error)}
      aria-describedby={error ? name + '-error' : undefined} {...props}>
      {options?.map(({ value, label: text }) => <option key={value} value={value}>{text}</option>)}
    </Tag>
    {error && <p id={name + '-error'} className="field-error">{error}</p>}
  </div>;
}

export function Loading({ message }) {
  return <div className="state" role="status"><span className="spinner" aria-hidden="true" />{message}</div>;
}

export function ErrorState({ message, onRetry, inline = false }) {
  return <div className={inline ? 'notice error' : 'state error'} role="alert">
    <p>{message}</p>
    {onRetry && <Button tone="secondary" onClick={onRetry}>다시 시도</Button>}
  </div>;
}

export function EmptyState({ title, message, action }) {
  return <section className="state">
    <h2>{title}</h2><p>{message}</p>{action}
  </section>;
}

export function RequestState({ request, message, emptyTitle, emptyMessage, action }) {
  if (request.status === 'loading') return <Loading message={message} />;
  if (request.status === 'error') return <ErrorState message={request.message} onRetry={request.retry} />;
  return <EmptyState title={emptyTitle} message={emptyMessage} action={action} />;
}

export function Category({ value }) {
  return <span className="category">{value}</span>;
}

export const EntryCard = memo(function EntryCard({ entry, preview = false }) {
  return <article className="entry-card">
    <div className="entry-top">
      <Category value={entry.category} />
      {entry.created_at && <time dateTime={entry.created_at}>{new Intl.DateTimeFormat('ko-KR', { dateStyle: 'medium' }).format(new Date(entry.created_at))}</time>}
    </div>
    <h2>{(preview || !entry.id) ? entry.title : <Link to={'/entries/' + entry.id}>{entry.title}</Link>}</h2>
    <p>{entry.content}</p>
  </article>;
});
