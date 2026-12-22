/* =========================================================
 * AI COACH VIEW: one text box -> one button -> one label
 * Calls the backend (POST /api/classify); the API key never reaches the browser.
 * ========================================================= */

function IconAI({ size = 20, className = '' } = {}) {
  return h(
    'svg',
    { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: '2', strokeLinecap: 'round', strokeLinejoin: 'round', width: size, height: size, className },
    h('path', { d: 'M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8L12 3z' }),
    h('path', { d: 'M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z' })
  );
}

const AI_EXAMPLES = [
  'I play full back and run out of breath late in the match',
  'How can I get faster over the first 10 metres?',
  'What should I eat 3 hours before a match?',
];

function AiCoachView({ metrics }) {
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const posInfo = metrics && POSITION_DATA[metrics.position] ? POSITION_DATA[metrics.position] : null;
  const positionName = posInfo ? posInfo.name : '';

  const handleClassify = async () => {
    if (!question.trim()) {
      setError('Please enter a question first.');
      return;
    }
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await fetch('/api/classify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, position: positionName }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Request failed');
      setResult(data);
    } catch (e) {
      setError(e.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return h(
    'section',
    { className: 'ai-coach-view' },
    h(
      'div',
      { className: 'section-page-header' },
      h(
        'div',
        null,
        h('h2', null, 'AI Coach'),
        h('p', null, positionName ? `Answering for ${positionName}` : 'Tip: save your Player Metrics on Home so the AI knows your position.')
      )
    ),
    h(
      'div',
      { className: 'meal-list-card', style: { padding: '24px' } },
      h('h3', { style: { marginBottom: '12px' } }, 'Ask about your fitness'),
      h('textarea', {
        value: question,
        maxLength: 500,
        rows: 4,
        placeholder: 'e.g. I run out of breath late in the match...',
        onChange: (e) => setQuestion(e.target.value),
        style: {
          width: '100%', padding: '12px', borderRadius: '10px', resize: 'vertical',
          background: 'var(--bg-secondary)', color: 'var(--text-primary)',
          border: '1px solid var(--bg-hover)', fontFamily: 'inherit', fontSize: '15px',
        },
      }),
      h(
        'div',
        { style: { display: 'flex', flexWrap: 'wrap', gap: '8px', margin: '12px 0' } },
        AI_EXAMPLES.map((ex) =>
          h('button', {
            key: ex, type: 'button', className: 'btn-secondary',
            onClick: () => setQuestion(ex), style: { fontSize: '13px' },
          }, ex)
        )
      ),
      h(
        'button',
        { type: 'button', className: 'btn-primary', onClick: handleClassify, disabled: loading },
        loading ? 'Classifying...' : 'Classify'
      ),
      error && h('p', { style: { color: '#f87171', marginTop: '12px' } }, error),
      result &&
        h(
          'div',
          { style: { marginTop: '20px', padding: '16px', borderRadius: '12px', background: 'var(--bg-secondary)', border: '1px solid var(--orange-primary)' } },
          h('div', { style: { color: 'var(--text-muted)', fontSize: '13px' } }, 'Category'),
          h('div', { style: { color: 'var(--orange-bright)', fontSize: '24px', fontWeight: 700, margin: '4px 0 10px' } }, result.label),
          h('div', { style: { color: 'var(--text-secondary)' } }, result.tip)
        ),
      h('p', { style: { color: 'var(--text-muted)', fontSize: '12px', marginTop: '16px' } },
        'AI suggestions are for reference only and do not replace a doctor or a nutritionist.')
    )
  );
}
