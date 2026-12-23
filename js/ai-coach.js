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
function FloatingAiCoach({ metrics }) {
  const [isOpen, setIsOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([]);

  const posInfo = metrics && POSITION_DATA[metrics.position] ? POSITION_DATA[metrics.position] : null;
  const positionName = posInfo ? posInfo.name : '';

  const handleClassify = async (customQuestion) => {
    const q = (typeof customQuestion === 'string' ? customQuestion : question).trim();
    if (!q || loading) return;

    setMessages((prev) => [...prev, { role: 'user', text: q }]);
    setQuestion('');
    setLoading(true);

    try {
      const res = await fetch('/api/classify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q, position: positionName }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Request failed');

      setMessages((prev) => [
        ...prev,
        { role: 'ai', label: data.label, tip: data.tip },
      ]);
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        { role: 'error', text: e.message || 'Failed to fetch. Run python server.py and open http://localhost:8000' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return h(
    'div',
    { className: 'ai-widget-container' },
    isOpen &&
      h(
        'div',
        { className: 'ai-chat-window', role: 'dialog', 'aria-label': 'AI Coach Chat' },
        h(
          'div',
          { className: 'ai-chat-header' },
          h(
            'div',
            { className: 'ai-chat-title-wrap' },
            h(IconAI, { size: 20, className: 'icon-nutrition-color' }),
            h(
              'div',
              null,
              h('div', { className: 'ai-chat-title' }, 'AI Coach'),
              h(
                'div',
                { className: 'ai-chat-sub' },
                positionName ? `Answering for ${positionName}` : 'Tip: Save Player Metrics on Home'
              )
            )
          ),
          h(
            'button',
            { type: 'button', className: 'id-card-close', onClick: () => setIsOpen(false) },
            '×'
          )
        ),
        h(
          'div',
          { className: 'ai-chat-messages' },
          messages.length === 0 &&
            h(
              'div',
              { style: { fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5 } },
              'Ask about your fitness, speed, endurance, or pre-match nutrition. AI suggestions do not replace a doctor.'
            ),
          messages.map((msg, idx) => {
            if (msg.role === 'user') {
              return h('div', { key: idx, className: 'ai-msg-user' }, msg.text);
            }
            if (msg.role === 'error') {
              return h('div', { key: idx, className: 'ai-msg-error' }, msg.text);
            }
            return h(
              'div',
              { key: idx, className: 'ai-msg-bot' },
              h('div', { className: 'ai-msg-cat-tag' }, 'Category'),
              h('div', { className: 'ai-msg-label' }, msg.label),
              h('div', { className: 'ai-msg-tip' }, msg.tip)
            );
          }),
          loading &&
            h('div', { style: { fontSize: '0.78rem', color: 'var(--text-muted)' } }, 'Classifying...')
        ),
        h(
          'div',
          { className: 'ai-chat-examples' },
          AI_EXAMPLES.map((ex) =>
            h(
              'button',
              {
                key: ex,
                type: 'button',
                className: 'ai-example-chip',
                onClick: () => handleClassify(ex),
              },
              ex
            )
          )
        ),
        h(
          'div',
          { className: 'ai-chat-input-bar' },
          h('input', {
            type: 'text',
            className: 'ai-chat-input',
            value: question,
            maxLength: 500,
            placeholder: 'Ask about your fitness...',
            onChange: (e) => setQuestion(e.target.value),
            onKeyDown: (e) => {
              if (e.key === 'Enter') handleClassify();
            },
          }),
          h(
            'button',
            {
              type: 'button',
              className: 'btn-primary',
              onClick: () => handleClassify(),
              disabled: loading,
              style: { padding: '8px 14px', fontSize: '0.84rem' },
            },
            'Send'
          )
        )
      ),
    h(
      'button',
      {
        type: 'button',
        className: 'ai-bubble-btn',
        onClick: () => setIsOpen((prev) => !prev),
        title: 'Open AI Coach',
      },
      isOpen ? h('span', { style: { fontSize: '24px', fontWeight: 700, lineHeight: 1 } }, '×') : h(IconAI, { size: 24 })
    )
  );
}
