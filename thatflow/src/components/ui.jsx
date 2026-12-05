import { useId, useState } from 'react';
import { GLOSSARY } from '../data/business.js';

export function Wordmark({ className = '' }) {
  return (
    <span className={`tf-heading inline-flex items-center gap-2 text-[1.2rem] leading-none ${className}`} aria-label="thatflow">
      <svg width="26" height="18" viewBox="0 0 26 18" aria-hidden="true" className="shrink-0">
        <path d="M2 13c4 0 5-8 11-8s7 8 11 8" fill="none" stroke="var(--accent)" strokeWidth="3.2" strokeLinecap="round" />
      </svg>
      <span>
        that<span className="tf-gradient-text">flow</span>
      </span>
    </span>
  );
}

export function Panel({ title, children, className = '', bodyClassName = '', right = null, as: Tag = 'div', ...rest }) {
  return (
    <Tag className={`tf-panel tf-transition ${className}`} {...rest}>
      {title != null && (
        <div className="tf-panel-head">
          <span className="tf-panel-dots" aria-hidden="true">
            <i />
          </span>
          <span className="truncate">{title}</span>
          {right && <span className="ml-auto normal-case">{right}</span>}
        </div>
      )}
      <div className={`tf-panel-body ${bodyClassName}`}>{children}</div>
    </Tag>
  );
}

export function SectionHeading({ eyebrow, title, intro, className = '' }) {
  return (
    <header className={`mb-[var(--density-gap)] max-w-3xl ${className}`}>
      {eyebrow && <p className="tf-label mb-2">{eyebrow}</p>}
      <h2 className="text-[clamp(1.6rem,3vw,2.3rem)]">{title}</h2>
      {intro && <p className="tf-muted mt-3 text-[1.05rem]">{intro}</p>}
    </header>
  );
}

// Inline definition with an accessible tooltip, used heavily in Deep Study mode.
export function Dfn({ term, children }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const text = GLOSSARY[term.toLowerCase()];
  if (!text) return <>{children ?? term}</>;
  return (
    <dfn
      className="tf-dfn"
      tabIndex={0}
      aria-describedby={open ? id : undefined}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      {children ?? term}
      {open && (
        <span role="tooltip" id={id} className="tf-dfn-tip">
          <strong className="block">{displayTerm(term)}</strong>
          {text}
        </span>
      )}
    </dfn>
  );
}

export function Accordion({ title, subtitle, defaultOpen = false, children, id, badge }) {
  const [open, setOpen] = useState(defaultOpen);
  const bodyId = useId();
  return (
    <div className="tf-panel tf-transition" data-section={id} id={id}>
      <button
        type="button"
        className="flex w-full items-center gap-3 text-left"
        style={{ padding: 'calc(var(--density-pad) * 0.8) var(--density-pad)' }}
        aria-expanded={open}
        aria-controls={bodyId}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="flex-1">
          <span className="tf-heading block text-[1.15rem]">{title}</span>
          {subtitle && <span className="tf-muted block text-sm">{subtitle}</span>}
        </span>
        {badge && <span className="tf-badge">{badge}</span>}
        <span
          aria-hidden="true"
          className="tf-mono grid h-7 w-7 place-items-center text-lg transition-transform duration-300"
          style={{ transform: open ? 'rotate(45deg)' : 'none' }}
        >
          +
        </span>
      </button>
      {open && (
        <div id={bodyId} className="tf-rise border-t border-[color:var(--border-color)]" style={{ padding: 'var(--density-pad)' }}>
          {children}
        </div>
      )}
    </div>
  );
}

export function displayTerm(term) {
  return term.length <= 3 ? term.toUpperCase() : term[0].toUpperCase() + term.slice(1);
}

export function scrollToSection(id) {
  document.getElementById(id)?.scrollIntoView({ block: 'start' });
}
