import React, { useEffect, useRef } from 'react';
import instituteIconSheets from './institute-icons.json';

function InstituteIconSheet({ sheet, media }) {
  const { name, width, height, rects } = sheet;
  const start = name === '1@2x' ? 190 : 380;
  const visibleWidth = name === '1@2x' ? 2520 : 2440;

  return (
    <div className="institute-icon-sheet" aria-hidden="true" style={{
      aspectRatio: visibleWidth + ' / ' + height,
      '--icon-sheet': 'url("' + media('institute-' + name + '.png') + '")',
    }}>
      {rects.map(([x, y, w, h, icon]) => (
        <span key={x + ':' + y} className={icon ? 'institute-icon-sprite institute-icon-glyph' : 'institute-icon-sprite'}
          data-center-x={icon ? (x - start + w / 2) / visibleWidth : undefined}
          data-center-y={icon ? (y + h / 2) / height : undefined}
          style={{
            left: (x - start) / visibleWidth * 100 + '%',
            top: y / height * 100 + '%',
            width: w / visibleWidth * 100 + '%',
            height: h / height * 100 + '%',
            backgroundSize: (width / w * 100) + '% ' + (height / h * 100) + '%',
            backgroundPosition: (x / (width - w) * 100) + '% ' + (y / (height - h) * 100) + '%',
          }} />
      ))}
    </div>
  );
}

export default function InstituteIcons({ media, privacyNote }) {
  const active = useRef(new Set());
  const lastScroll = useRef(-Infinity);

  function clearHover() {
    for (const icon of active.current) icon.style.removeProperty('--icon-hover');
    active.current.clear();
  }

  useEffect(() => {
    const handleScroll = () => {
      lastScroll.current = performance.now();
      clearHover();
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  function updateHover(event) {
    if (event.pointerType === 'touch' || performance.now() - lastScroll.current < 100) return;

    const next = new Set();
    const hovered = event.target.closest('.institute-icon-glyph');
    for (const sheet of event.currentTarget.querySelectorAll('.institute-icon-sheet')) {
      const bounds = sheet.getBoundingClientRect();
      const radius = bounds.width * 0.28;
      if (event.clientX < bounds.left - radius || event.clientX > bounds.right + radius ||
          event.clientY < bounds.top - radius || event.clientY > bounds.bottom + radius) continue;

      for (const icon of sheet.querySelectorAll('.institute-icon-glyph')) {
        const x = bounds.left + bounds.width * Number(icon.dataset.centerX);
        const y = bounds.top + bounds.height * Number(icon.dataset.centerY);
        const strength = icon === hovered ? 1 : Math.max(0, 1 - Math.hypot(event.clientX - x, event.clientY - y) / radius) ** 2;
        if (strength === 0) continue;
        icon.style.setProperty('--icon-hover', strength);
        next.add(icon);
      }
    }
    for (const icon of active.current) {
      if (!next.has(icon)) icon.style.removeProperty('--icon-hover');
    }
    active.current = next;
  }

  return (
    <section className="institute-showcase institute-icons" aria-labelledby="institute-icons-title"
      onPointerMove={updateHover} onPointerLeave={clearHover} onPointerCancel={clearHover}>
      <header className="institute-card-heading">
        <h2 id="institute-icons-title">认知域图标设计</h2>
        <p>ICON创作约1500{privacyNote}</p>
      </header>
      {[[0], [1], [2, 3], [4]].map((column) => (
        <div className="institute-icon-column" key={column[0]}>
          {column.map((index) => <InstituteIconSheet key={index} sheet={instituteIconSheets[index]} media={media} />)}
        </div>
      ))}
    </section>
  );
}
