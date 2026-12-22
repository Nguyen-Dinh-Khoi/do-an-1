/* =========================================================
 * BỘ ICON SVG DÙNG CHUNG TRONG TOÀN BỘ WEB
 * ========================================================= */

function IconUser({ size = 22 }) {
  return h(
    'svg',
    { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: '2', strokeLinecap: 'round', strokeLinejoin: 'round', width: size, height: size },
    h('path', { d: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2' }),
    h('circle', { cx: 12, cy: 7, r: 4 })
  );
}

function IconHome() {
  return h(
    'svg',
    { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: '2', strokeLinecap: 'round', strokeLinejoin: 'round' },
    h('path', { d: 'M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1V9.5z' })
  );
}

function IconChart() {
  return h(
    'svg',
    { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: '2', strokeLinecap: 'round', strokeLinejoin: 'round' },
    h('path', { d: 'M3 3v18h18' }),
    h('path', { d: 'M7 15l4-4 4 3 5-7' })
  );
}

function IconProgress() {
  return h(
    'svg',
    { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: '2', strokeLinecap: 'round', strokeLinejoin: 'round' },
    h('path', { d: 'M12 2L2 7l10 5 10-5-10-5z' }),
    h('path', { d: 'M2 17l10 5 10-5' }),
    h('path', { d: 'M2 12l10 5 10-5' })
  );
}

function IconNutrition({ size = 20, className = '' } = {}) {
  return h(
    'svg',
    { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: '2', strokeLinecap: 'round', strokeLinejoin: 'round', width: size, height: size, className },
    h('path', { d: 'M6 3v5a2 2 0 0 0 4 0V3' }),
    h('path', { d: 'M8 3v5' }),
    h('path', { d: 'M8 10v11' }),
    h('path', { d: 'M16 3v18' }),
    h('path', { d: 'M16 3c2.2 0 3 2.2 3 5.5S18.2 14 16 14' })
  );
}

function IconTraining({ size = 20, className = '' } = {}) {
  return h(
    'svg',
    { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: '2', strokeLinecap: 'round', strokeLinejoin: 'round', width: size, height: size, className },
    h('path', { d: 'M6 7v10' }),
    h('path', { d: 'M18 7v10' }),
    h('path', { d: 'M3 9v6' }),
    h('path', { d: 'M21 9v6' }),
    h('path', { d: 'M6 12h12' })
  );
}

function IconFootball({ size = 20, className = '' } = {}) {
  return h(
    'svg',
    { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: '2', strokeLinecap: 'round', strokeLinejoin: 'round', width: size, height: size, className },
    h('circle', { cx: 12, cy: 12, r: 9 }),
    h('polygon', { points: '12 7 16.5 10.3 14.8 15.5 9.2 15.5 7.5 10.3' }),
    h('path', { d: 'M12 7V3' }),
    h('path', { d: 'M16.5 10.3l4-1.5' }),
    h('path', { d: 'M14.8 15.5l2.5 3.6' }),
    h('path', { d: 'M9.2 15.5l-2.5 3.6' }),
    h('path', { d: 'M7.5 10.3l-4-1.5' })
  );
}

function IconChevron({ open }) {
  return h(
    'svg',
    {
      className: `nav-chevron ${open ? 'open' : ''}`,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
    },
    h('polyline', { points: '6 9 12 15 18 9' })
  );
}

function IconFlame({ size = 28, className = '' } = {}) {
  return h(
    'svg',
    { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: '2', strokeLinecap: 'round', strokeLinejoin: 'round', width: size, height: size, className },
    h('path', { d: 'M12 2c.5 3.5-2 5.5-2 8.5a2 2 0 0 0 4 0c0-1.5-.5-2.5-1-3.5 3 1.5 5 4.5 5 8a6 6 0 1 1-12 0c0-4 2.5-7 6-13z' })
  );
}
