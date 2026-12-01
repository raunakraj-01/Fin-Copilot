import React, { useEffect, useState } from 'react';
import { t } from '../i18n/index.js';
import './page-sections.css';

const sectionDomId = id => `section-${id}`;

// Sticky "jump to section" bar. Every section stays rendered; this only scrolls.
export function SectionNav({ sections, label = 'Sections on this page' }) {
  const [active, setActive] = useState(sections[0]?.id);
  const [headerHeight, setHeaderHeight] = useState(88);

  // Sit flush under the sticky app header, whatever height it wraps to.
  useEffect(() => {
    const header = document.querySelector('.kavach-header-container');
    if (!header) return undefined;
    const measure = () => setHeaderHeight(Math.round(header.getBoundingClientRect().height));
    measure();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    observer?.observe(header);
    return () => observer?.disconnect();
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined;
    const visible = new Map();
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => visible.set(entry.target.id, entry.isIntersecting));
      const first = sections.find(section => visible.get(sectionDomId(section.id)));
      if (first) setActive(first.id);
    }, { rootMargin: '-140px 0px -55% 0px' });
    sections.forEach(section => {
      const element = document.getElementById(sectionDomId(section.id));
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, [sections.map(section => section.id).join('|')]);

  const jump = (event, id) => {
    event.preventDefault();
    setActive(id);
    document.getElementById(sectionDomId(id))?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
  };

  return <div className="page-section-band no-print" style={{ '--page-section-top': `${headerHeight}px` }}>
    <nav className="page-section-nav" aria-label={t(label)}>
      {sections.map(section => <a key={section.id} href={`#${sectionDomId(section.id)}`}
        aria-current={active === section.id ? 'true' : undefined} onClick={event => jump(event, section.id)}>
        {t(section.title)}
      </a>)}
    </nav>
  </div>;
}

export function PageSection({ id, title, description, children }) {
  return <section id={sectionDomId(id)} className="page-section" aria-labelledby={`${sectionDomId(id)}-title`}>
    <header className="page-section-head">
      <h2 id={`${sectionDomId(id)}-title`}>{t(title)}</h2>
      {description && <p>{t(description)}</p>}
    </header>
    <div className="page-section-body">{children}</div>
  </section>;
}
