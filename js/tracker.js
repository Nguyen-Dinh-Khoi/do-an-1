/* =========================================================
 * PROGRESS TRACKER & LINE CHART
 * ========================================================= */

/* ===== Tạo icon SVG cho tooltip khi lia chuột vào các ngày trên biểu đồ ===== */
function createChartTooltipIcon(pathsMarkup, strokeColor) {
  const img = new Image(20, 20);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="${strokeColor}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${pathsMarkup}</svg>`;
  img.src = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  return img;
}

const CHART_TOOLTIP_ICONS = [
  // 0: Nutrition (giống IconNutrition)
  createChartTooltipIcon(
    '<path d="M6 3v5a2 2 0 0 0 4 0V3"/><path d="M8 3v5"/><path d="M8 10v11"/><path d="M16 3v18"/><path d="M16 3c2.2 0 3 2.2 3 5.5S18.2 14 16 14"/>',
    '#ff6b00'
  ),
  // 1: Training (giống IconTraining)
  createChartTooltipIcon(
    '<path d="M6 7v10"/><path d="M18 7v10"/><path d="M3 9v6"/><path d="M21 9v6"/><path d="M6 12h12"/>',
    '#38bdf8'
  ),
  // 2: Overall (logo quả bóng đá cùng phong cách)
  createChartTooltipIcon(
    '<circle cx="12" cy="12" r="9"/><polygon points="12 7 16.5 10.3 14.8 15.5 9.2 15.5 7.5 10.3"/><path d="M12 7V3"/><path d="M16.5 10.3l4-1.5"/><path d="M14.8 15.5l2.5 3.6"/><path d="M9.2 15.5l-2.5 3.6"/><path d="M7.5 10.3l-4-1.5"/>',
    '#ffffff'
  ),
];

/* ===== Line Chart (Chart.js) ===== */
function ProgressLineChart({ data }) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window.Chart === 'undefined') return;

    if (chartRef.current) {
      chartRef.current.destroy();
    }

    if (window.Chart.Tooltip && !window.Chart.Tooltip.positioners.below) {
      window.Chart.Tooltip.positioners.below = function (elements, eventPosition) {
        if (!elements || elements.length === 0) return false;
        const lowestY = Math.max(...elements.map((item) => item.element.y));
        return {
          x: elements[0].element.x,
          y: lowestY + 12,
        };
      };
    }

    const labels = data.map((d) => d.day);
    const nutritionData = data.map((d) => d.nutrition);
    const trainingData = data.map((d) => d.training);
    const totalData = data.map((d) => Math.round((d.nutrition + d.training) / 2));

    let animProgress = 0;
    let rafId = null;
    const duration = 1100;
    const startTime = performance.now();

    const smoothRevealPlugin = {
      id: 'smoothLineReveal',
      beforeDatasetsDraw(chart) {
        if (animProgress >= 1) return;
        const { ctx, chartArea } = chart;
        if (!chartArea) return;
        ctx.save();
        ctx.beginPath();
        const width = (chartArea.right - chartArea.left) * animProgress;
        ctx.rect(
          chartArea.left - 8,
          chartArea.top - 10,
          width + 16,
          chartArea.bottom - chartArea.top + 20
        );
        ctx.clip();
      },
      afterDatasetsDraw(chart) {
        if (animProgress >= 1) return;
        chart.ctx.restore();
      },
    };

    chartRef.current = new window.Chart(canvas, {
      type: 'line',
      plugins: [smoothRevealPlugin],
      data: {
        labels,
        datasets: [
          { label: 'Nutrition Plan', data: nutritionData, borderColor: '#ff6b00', backgroundColor: '#ff6b00', borderWidth: 3, tension: 0.25 },
          { label: 'Training Plan', data: trainingData, borderColor: '#38bdf8', backgroundColor: '#38bdf8', borderWidth: 3, tension: 0.25 },
          { label: 'Overall Completion', data: totalData, borderColor: '#ffffff', backgroundColor: '#ffffff', borderWidth: 3, tension: 0.25 },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        animation: false,
        transitions: {
          active: {
            animation: { duration: 150 },
          },
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            position: 'below',
            yAlign: 'top',
            usePointStyle: true,
            backgroundColor: 'rgba(18, 18, 22, 0.96)',
            borderColor: 'rgba(255, 107, 0, 0.4)',
            borderWidth: 1,
            cornerRadius: 12,
            padding: { top: 14, bottom: 14, left: 16, right: 18 },
            titleFont: { size: 14, weight: '700', family: "'Be Vietnam Pro', sans-serif" },
            titleMarginBottom: 10,
            bodyFont: { size: 13, weight: '500', family: "'Be Vietnam Pro', sans-serif" },
            bodySpacing: 10,
            boxWidth: 20,
            boxHeight: 20,
            boxPadding: 10,
            callbacks: {
              labelPointStyle(ctx) {
                return {
                  pointStyle: CHART_TOOLTIP_ICONS[ctx.datasetIndex] || 'circle',
                  rotation: 0,
                };
              },
            },
          },
        },
        scales: {
          y: {
            min: 0,
            max: 100,
            ticks: { color: '#71717a', callback: (v) => `${v}%` },
            grid: { color: '#27272f' },
          },
          x: {
            ticks: { color: '#a1a1aa' },
            grid: { display: false },
          },
        },
      },
    });

    const step = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // easeOutCubic giúp đường vẽ mượt từ nhanh đến chậm dần khi tới điểm cuối
      animProgress = 1 - Math.pow(1 - t, 3);
      if (chartRef.current) {
        chartRef.current.draw();
      }
      if (t < 1) {
        rafId = window.requestAnimationFrame(step);
      }
    };
    rafId = window.requestAnimationFrame(step);

    return () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, [data]);

  return h(
    'div',
    { className: 'chart-wrapper', style: { height: '320px' } },
    h('canvas', { ref: canvasRef })
  );
}

/* ===== Tracker View ===== */
function TrackerView({ hasProfile, metrics, data = [], onGoHome, onReset }) {
  if (!hasProfile) {
    return h(
      'section',
      { className: 'tracker-view' },
      h(
        'div',
        { className: 'empty-setup-card' },
        h('h3', null, 'No Tracking Data Yet'),
        h(
          'p',
          null,
          'Complete your Player Metrics (Position, Height, Weight, Age, Goal, Sessions/Wk) on the Home page to initialize your Progress Tracker and History.'
        ),
        h(
          'button',
          { type: 'button', className: 'btn-primary', onClick: onGoHome },
          'Set Up Player Metrics'
        )
      )
    );
  }

  const plan = useMemo(() => calculatePlayerPlan(metrics, true), [metrics]);

  const averages = useMemo(() => {
    if (data.length === 0) return { nutrition: 0, training: 0, total: 0 };
    const sumN = data.reduce((acc, d) => acc + d.nutrition, 0);
    const sumT = data.reduce((acc, d) => acc + d.training, 0);
    const avgN = Math.round(sumN / data.length);
    const avgT = Math.round(sumT / data.length);
    return {
      nutrition: avgN,
      training: avgT,
      total: Math.round((avgN + avgT) / 2),
    };
  }, [data]);

  return h(
    'section',
    { className: 'tracker-view' },
    h(
      'div',
      { className: 'tracker-header' },
      h(
        'div',
        null,
        h('h2', null, 'Progress Tracker'),
        h('p', null, plan.posInfo.focus)
      ),
      h(
        'div',
        { className: 'position-badge' },
        h('span', { className: 'position-badge-label' }, 'Position:'),
        h('span', { className: 'position-badge-value' }, plan.posInfo.name)
      )
    ),
    h(
      'div',
      { className: 'stats-grid' },
      h(
        'div',
        { className: 'stat-card' },
        h(
          'div',
          { className: 'stat-label' },
          h(IconNutrition, { size: 16, className: 'icon-nutrition-color' }),
          'Avg. Nutrition'
        ),
        h('div', { className: 'stat-value' }, `${averages.nutrition}%`),
        h('div', { className: 'stat-note' }, 'Auto-calculated from meals & hydration')
      ),
      h(
        'div',
        { className: 'stat-card' },
        h(
          'div',
          { className: 'stat-label' },
          h(IconTraining, { size: 16, className: 'icon-training-color' }),
          'Avg. Training'
        ),
        h('div', { className: 'stat-value' }, `${averages.training}%`),
        h('div', { className: 'stat-note' }, 'Auto-calculated from daily sessions')
      ),
      h(
        'div',
        { className: 'stat-card' },
        h(
          'div',
          { className: 'stat-label' },
          h(IconFootball, { size: 16, className: 'icon-total-color' }),
          'Overall Completion'
        ),
        h('div', { className: 'stat-value' }, `${averages.total}%`),
        h('div', { className: 'stat-note' }, 'Combined Nutrition & Training score')
      )
    ),
    h(
      'div',
      { className: 'chart-card' },
      h(
        'div',
        { className: 'chart-top' },
        h('h3', null, 'Progress Line Chart (%)'),
        h(
          'div',
          { className: 'chart-legend' },
          h(
            'div',
            { className: 'legend-item' },
            h(IconNutrition, { size: 16, className: 'icon-nutrition-color' }),
            'Nutrition Plan'
          ),
          h(
            'div',
            { className: 'legend-item' },
            h(IconTraining, { size: 16, className: 'icon-training-color' }),
            'Training Plan'
          ),
          h(
            'div',
            { className: 'legend-item' },
            h(IconFootball, { size: 16, className: 'icon-total-color' }),
            'Overall Completion'
          )
        )
      ),
      h(ProgressLineChart, { data })
    ),
    h(
      'div',
      { className: 'controls-card' },
      h(
        'div',
        { className: 'controls-header' },
        h(
          'div',
          null,
          h('h3', null, 'Progress History'),
          h('span', null, 'Synced directly with your completed meals, water intake, and training drills.')
        ),
        h(
          'button',
          { type: 'button', className: 'btn-secondary', onClick: onReset },
          'Reset Progress Logs'
        )
      ),
      h(
        'div',
        { className: 'data-table-wrap' },
        h(
          'table',
          { className: 'data-table' },
          h(
            'thead',
            null,
            h(
              'tr',
              null,
              h('th', null, 'Day'),
              h('th', null, 'Schedule'),
              h('th', null, 'Nutrition (%)'),
              h('th', null, 'Training (%)'),
              h('th', null, 'Overall')
            )
          ),
          h(
            'tbody',
            null,
            data.map((row) =>
              h(
                'tr',
                { key: row.id },
                h('td', null, row.shortDay),
                h(
                  'td',
                  null,
                  h(
                    'span',
                    { className: `day-type-badge ${row.isTrainingDay ? 'training' : 'rest'}` },
                    row.isTrainingDay ? 'Training Day' : 'Rest Day'
                  )
                ),
                h(
                  'td',
                  { style: { color: 'var(--orange-bright)', fontWeight: 600 } },
                  `${row.nutrition}%`
                ),
                h(
                  'td',
                  { style: { color: 'var(--blue-accent)', fontWeight: 600 } },
                  `${row.training}%`
                ),
                h('td', { style: { color: '#ffffff', fontWeight: 700 } }, `${row.overall}%`)
              )
            )
          )
        )
      )
    )
  );
}
