export const GH = 'https://github.com/yoovaish20';
export const LI = 'https://www.linkedin.com/in/vaishnavipal20/';
export const EMAIL = 'palvaishnavi371@gmail.com';
export const MAIL = `mailto:${EMAIL}`;

export function Arrow() {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 7h10v10" />
      <path d="M7 17 17 7" />
    </svg>
  );
}

export function Logo() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <rect x="1" y="1" width="46" height="46" rx="3" fill="currentColor" />
      <path d="M11 14c3 8 6 15 8.5 21 3-7 6.5-15 9.5-21" fill="none" stroke="#e4e4e2" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M27 35V15h5.5a5 5 0 0 1 0 10H27" fill="none" stroke="#e4e4e2" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="38.5" cy="36" r="2.6" fill="#d7263d" />
    </svg>
  );
}

const ext = (href) => (href.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {});

export function InkButton({ href, children, variant = '', icon = false, className = '' }) {
  return (
    <a className={`btn ink-btn ${variant} ${className}`.trim()} href={href} {...ext(href)}>
      <span className="ink-btn__label">{children}</span>
      {icon && (
        <span className="ink-btn__icon">
          <Arrow />
        </span>
      )}
    </a>
  );
}

export function Ext({ href, className, children }) {
  return (
    <a className={className} href={href} {...ext(href)}>
      {children}
    </a>
  );
}
