/* =========================================================
 * SHARED UI LAYOUT COMPONENTS
 * ========================================================= */

function Sidebar({ activePage, setActivePage, progressOpen, setProgressOpen, user, onOpenIdCard }) {
  const isProgressChildActive = activePage === 'nutrition' || activePage === 'training';

  return h(
    'aside',
    { className: 'sidebar' },
    h(
      'button',
      {
        type: 'button',
        className: 'user-profile-trigger',
        onClick: onOpenIdCard,
        title: user ? 'View User ID Card' : 'Sign in to account',
      },
      h(
        'div',
        { className: 'avatar-circle' },
        user ? getInitials(user.name) : h(IconUser, { size: 22 })
      ),
      h(
        'div',
        { className: 'user-trigger-info' },
        h('span', { className: 'user-trigger-name' }, user ? user.name : 'Sign In'),
        h('span', { className: 'user-trigger-sub' }, user ? user.idCode : 'Click to open User ID Card')
      )
    ),
    h(
      'nav',
      { 'aria-label': 'Main navigation' },
      h(
        'ul',
        { className: 'nav-list' },
        h(
          'li',
          null,
          h(
            'button',
            {
              type: 'button',
              className: `nav-item-btn ${activePage === 'home' ? 'active' : ''}`,
              onClick: () => setActivePage('home'),
            },
            h('span', { className: 'nav-item-left' }, h(IconHome), h('span', null, 'Home'))
          )
        ),
        h(
          'li',
          null,
          h(
            'button',
            {
              type: 'button',
              className: `nav-item-btn ${activePage === 'tracker' ? 'active' : ''}`,
              onClick: () => setActivePage('tracker'),
            },
            h('span', { className: 'nav-item-left' }, h(IconChart), h('span', null, 'Tracker'))
          )
        ),
        h(
          'li',
          null,
          h(
            'button',
            {
              type: 'button',
              className: `nav-item-btn ${activePage === 'ai' ? 'active' : ''}`,
              onClick: () => setActivePage('ai'),
            },
            h('span', { className: 'nav-item-left' }, h(IconAI), h('span', null, 'AI Coach'))
          )
        ),
        h(
          'li',
          null,
          h(
            'button',
            {
              type: 'button',
              className: `nav-item-btn ${isProgressChildActive ? 'active' : ''}`,
              onClick: () => setProgressOpen((prev) => !prev),
              'aria-expanded': progressOpen,
            },
            h('span', { className: 'nav-item-left' }, h(IconProgress), h('span', null, 'Progress')),
            h(IconChevron, { open: progressOpen })
          ),
          progressOpen &&
            h(
              'ul',
              { className: 'nav-sublist' },
              h(
                'li',
                null,
                h(
                  'button',
                  {
                    type: 'button',
                    className: `nav-item-btn ${activePage === 'nutrition' ? 'active' : ''}`,
                    onClick: () => setActivePage('nutrition'),
                  },
                  h('span', { className: 'nav-item-left' }, h(IconNutrition), h('span', null, 'Nutrition'))
                )
              ),
              h(
                'li',
                null,
                h(
                  'button',
                  {
                    type: 'button',
                    className: `nav-item-btn ${activePage === 'training' ? 'active' : ''}`,
                    onClick: () => setActivePage('training'),
                  },
                  h('span', { className: 'nav-item-left' }, h(IconTraining), h('span', null, 'Training'))
                )
              )
            )
        )
      )
    ),
    h(
      'div',
      { className: 'sidebar-footer' },
      h('strong', null, 'Pitch Goal'),
      'Build an ideal physique tailored to your playing position through nutrition & training.'
    )
  );
}

function PositionPitchModal({ selectedCode, onSelect, onClose }) {
  const [hoveredCode, setHoveredCode] = useState(selectedCode || 'CM');
  const previewPos = POSITION_DATA[hoveredCode] || POSITION_DATA.CM;

  return h(
    'div',
    {
      className: 'id-card-backdrop',
      onClick: (e) => {
        if (e.target === e.currentTarget) onClose();
      },
    },
    h(
      'div',
      { className: 'pitch-modal-card', role: 'dialog', 'aria-modal': 'true' },
      h(
        'div',
        { className: 'pitch-modal-header' },
        h('h3', null, 'Select Your Pitch Position'),
        h('button', { type: 'button', className: 'id-card-close', onClick: onClose }, '×')
      ),
      h(
        'div',
        { className: 'mini-pitch-board' },
        h('div', { className: 'pitch-mid-line' }),
        h('div', { className: 'pitch-center-circle' }),
        h('div', { className: 'pitch-penalty-top' }),
        h('div', { className: 'pitch-penalty-bottom' }),
        Object.values(POSITION_DATA).map((pos) =>
          h(
            'button',
            {
              key: pos.code,
              type: 'button',
              className: `pitch-pos-node ${selectedCode === pos.code ? 'selected' : ''}`,
              style: { top: pos.coords.top, left: pos.coords.left },
              onMouseEnter: () => setHoveredCode(pos.code),
              onClick: () => {
                onSelect(pos.code);
                onClose();
              },
            },
            pos.code
          )
        )
      ),
      h(
        'div',
        { className: 'pitch-pos-preview' },
        h('strong', null, previewPos.name),
        h('span', null, `Focus: ${previewPos.focus}`)
      )
    )
  );
}

function HomeView({ onGoTracker, user, showIdCard, streakCount = 0, metrics, onSaveMetrics }) {
  const [formState, setFormState] = useState(() => {
    if (metrics) return metrics;
    const todayIdx = getTodayWeekdayIndex();
    return {
      ...DEFAULT_METRICS,
      startWeekdayIdx: todayIdx,
      trainingOffsets: getDefaultOffsets(3),
    };
  });
  const [metricsSaved, setMetricsSaved] = useState(false);
  const [pitchOpen, setPitchOpen] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (metrics) setFormState(metrics);
  }, [metrics]);

  const targetSessions = Math.max(1, Math.min(7, Number(formState.sessions) || 3));
  const selectedOffsets = Array.isArray(formState.trainingOffsets)
    ? formState.trainingOffsets
    : getDefaultOffsets(targetSessions);

  const cyclePreviewDays = useMemo(
    () => buildRollingCycleDays(formState.startWeekdayIdx),
    [formState.startWeekdayIdx]
  );

  const handleMetricsChange = (field, value) => {
    setFormState((prev) => {
      if (field === 'sessions') {
        const clamped = Math.max(1, Math.min(7, Number(value) || 1));
        return {
          ...prev,
          sessions: String(clamped),
          trainingOffsets: getDefaultOffsets(clamped),
        };
      }
      return { ...prev, [field]: value };
    });
    setMetricsSaved(false);
    setFormError('');
  };

  const handleToggleTrainingDay = (offset) => {
    setFormState((prev) => {
      const current = Array.isArray(prev.trainingOffsets) ? prev.trainingOffsets : new Array();
      const exists = current.includes(offset);
      if (exists) {
        return {
          ...prev,
          trainingOffsets: current.filter((item) => item !== offset),
        };
      }
      if (current.length >= targetSessions) {
        return prev;
      }
      return {
        ...prev,
        trainingOffsets: current.concat(offset).sort((a, b) => a - b),
      };
    });
    setMetricsSaved(false);
    setFormError('');
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!formState.height || !formState.weight || !formState.age) {
      setFormError('Please enter Height, Weight, and Age first.');
      return;
    }
    if (selectedOffsets.length !== targetSessions) {
      setFormError(`Please pick exactly ${targetSessions} training day(s) below.`);
      return;
    }
    if (onSaveMetrics) {
      onSaveMetrics({
        ...formState,
        sessions: String(targetSessions),
        trainingOffsets: selectedOffsets,
      });
    }
    setMetricsSaved(true);
  };

  const currentPosObj = POSITION_DATA[formState.position] || POSITION_DATA.CM;

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const todayDate = now.getDate();
  const monthLabel = now.toLocaleString('en-US', { month: 'long', year: 'numeric' });
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const weekdays = Array.of('Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa');
  const calendarCells = new Array();

  for (let i = 0; i < firstDayOfWeek; i += 1) calendarCells.push(null);
  for (let d = 1; d <= daysInMonth; d += 1) calendarCells.push(d);

  const firstCycleDay = cyclePreviewDays.at(0);
  const lastCycleDay = cyclePreviewDays.at(6);

  return h(
    'section',
    { className: 'home-view' },
    h(
      'div',
      { className: 'home-top-widgets' },
      h(
        'div',
        { className: 'calendar-square' },
        h('div', { className: 'calendar-header' }, h('span', null, monthLabel)),
        h(
          'div',
          { className: 'calendar-grid' },
          weekdays.map((dayName) =>
            h('div', { key: dayName, className: 'calendar-weekday' }, dayName)
          ),
          calendarCells.map((dayNum, idx) =>
            h(
              'div',
              { key: idx, className: `calendar-day${dayNum === todayDate ? ' today' : ''}` },
              dayNum || ''
            )
          )
        )
      ),
      h(
        'div',
        { className: 'home-gray-rects' },
        h(
          'div',
          { className: 'gray-rect-card streak-card' },
          h('h3', { className: 'gray-rect-title streak-title' }, 'DAILY STREAK'),
          h(
            'div',
            { className: 'streak-hero' },
            h('span', { className: 'streak-number' }, streakCount),
            h('span', { className: 'streak-unit' }, 'day')
          ),
          h(
            'p',
            { className: 'streak-note' },
            user
              ? 'Complete ≥80% Nutrition & Training daily to keep your streak'
              : 'Sign in & complete daily goals (≥80%) to build your streak'
          )
        ),
        h(
          'form',
          { className: 'gray-rect-card player-metrics-card', onSubmit: handleSave },
          h('h3', { className: 'gray-rect-title' }, 'PLAYER METRICS'),
          h(
            'div',
            { className: 'metrics-row-3' },
            h(
              'div',
              { className: 'metrics-field' },
              h('label', null, 'POSITION'),
              h(
                'button',
                {
                  type: 'button',
                  className: 'position-picker-btn',
                  onClick: () => setPitchOpen(true),
                  title: currentPosObj.name,
                },
                h('span', null, currentPosObj.code),
                h('span', { style: { fontSize: '0.72rem', opacity: 0.85 } }, 'Pitch ▾')
              )
            ),
            h(
              'div',
              { className: 'metrics-field' },
              h('label', { htmlFor: 'metrics-height' }, 'HEIGHT (CM)'),
              h('input', {
                id: 'metrics-height',
                type: 'number',
                placeholder: 'e.g. 175',
                value: formState.height,
                onChange: (e) => handleMetricsChange('height', e.target.value),
              })
            ),
            h(
              'div',
              { className: 'metrics-field' },
              h('label', { htmlFor: 'metrics-weight' }, 'WEIGHT (KG)'),
              h('input', {
                id: 'metrics-weight',
                type: 'number',
                placeholder: 'e.g. 68',
                value: formState.weight,
                onChange: (e) => handleMetricsChange('weight', e.target.value),
              })
            )
          ),
          h(
            'div',
            { className: 'metrics-row-3' },
            h(
              'div',
              { className: 'metrics-field' },
              h('label', { htmlFor: 'metrics-gender' }, 'GENDER'),
              h(
                'select',
                {
                  id: 'metrics-gender',
                  value: formState.gender,
                  onChange: (e) => handleMetricsChange('gender', e.target.value),
                },
                h('option', { value: 'Male' }, 'Male'),
                h('option', { value: 'Female' }, 'Female')
              )
            ),
            h(
              'div',
              { className: 'metrics-field' },
              h('label', { htmlFor: 'metrics-age' }, 'AGE'),
              h('input', {
                id: 'metrics-age',
                type: 'number',
                placeholder: 'e.g. 20',
                value: formState.age,
                onChange: (e) => handleMetricsChange('age', e.target.value),
              })
            ),
            h(
              'div',
              { className: 'metrics-field' },
              h('label', { htmlFor: 'metrics-start-day' }, 'START DAY'),
              h(
                'select',
                {
                  id: 'metrics-start-day',
                  value: formState.startWeekdayIdx,
                  onChange: (e) => handleMetricsChange('startWeekdayIdx', Number(e.target.value)),
                },
                WEEKDAY_LABELS.map((lbl, idx) =>
                  h('option', { key: lbl, value: idx }, lbl)
                )
              )
            )
          ),
          h(
            'div',
            { className: 'metrics-row-3' },
            h(
              'div',
              { className: 'metrics-field' },
              h('label', { htmlFor: 'metrics-goal' }, 'FOOTBALL GOAL'),
              h(
                'select',
                {
                  id: 'metrics-goal',
                  value: formState.goal,
                  onChange: (e) => handleMetricsChange('goal', e.target.value),
                },
                h('option', { value: 'Speed' }, 'Speed'),
                h('option', { value: 'Strength' }, 'Strength'),
                h('option', { value: 'Endurance' }, 'Endurance'),
                h('option', { value: 'Muscle Gain' }, 'Muscle Gain'),
                h('option', { value: 'Fat Loss' }, 'Fat Loss')
              )
            ),
            h(
              'div',
              { className: 'metrics-field' },
              h('label', { htmlFor: 'metrics-level' }, 'LEVEL'),
              h(
                'select',
                {
                  id: 'metrics-level',
                  value: formState.level,
                  onChange: (e) => handleMetricsChange('level', e.target.value),
                },
                h('option', { value: 'Amateur' }, 'Amateur'),
                h('option', { value: 'Semi-Pro' }, 'Semi-Pro'),
                h('option', { value: 'Pro' }, 'Pro')
              )
            ),
            h(
              'div',
              { className: 'metrics-field' },
              h('label', { htmlFor: 'metrics-sessions' }, 'DAYS / 7 DAYS'),
              h('input', {
                id: 'metrics-sessions',
                type: 'number',
                min: 1,
                max: 7,
                value: formState.sessions,
                onChange: (e) => handleMetricsChange('sessions', e.target.value),
              })
            )
          ),
          h(
            'div',
            { className: 'schedule-picker-box' },
            h(
              'div',
              { className: 'schedule-picker-top' },
              h('span', null, `7-Day Cycle (${firstCycleDay.short} → ${lastCycleDay.short})`),
              h(
                'span',
                { className: 'schedule-picker-count' },
                `Picked ${selectedOffsets.length}/${targetSessions} Train Days`
              )
            ),
            h(
              'div',
              { className: 'schedule-days-strip' },
              cyclePreviewDays.map((d) => {
                const isTrain = selectedOffsets.includes(d.offset);
                const isFullAndNotSelected = !isTrain && selectedOffsets.length >= targetSessions;
                return h(
                  'button',
                  {
                    key: d.offset,
                    type: 'button',
                    className: `schedule-day-chip ${isTrain ? 'is-train' : ''} ${isFullAndNotSelected ? 'is-disabled' : ''}`,
                    onClick: () => handleToggleTrainingDay(d.offset),
                  },
                  h('span', { className: 'chip-day-name' }, d.short),
                  h('span', { className: 'chip-day-type' }, isTrain ? 'Train' : 'Rest')
                );
              })
            )
          ),
          h(
            'div',
            { className: 'metrics-footer' },
            h(
              'span',
              { className: 'metrics-note', style: formError ? { color: '#f87171' } : undefined },
              formError ||
                (metricsSaved
                  ? `✓ Saved (${currentPosObj.name})`
                  : `${firstCycleDay.label} → ${lastCycleDay.label}`)
            ),
            h('button', { type: 'submit', className: 'btn-primary metrics-save-btn' }, 'Save Profile')
          )
        )
      )
    ),
    h(
      'div',
      {
        key: user && !showIdCard ? `welcome-${user.idCode}` : 'guest',
        className: 'home-welcome-section',
      },
      h('h2', { className: 'welcome-title welcome-login-anim' }, 'Welcome'),
      h(
        'p',
        { className: 'welcome-subtitle welcome-delay-1' },
        'Welcome to your football fitness journey. Track your nutrition plan and strength training closely to reach peak performance for your position on the pitch.'
      ),
      h(
        'div',
        { className: 'home-quick-actions welcome-delay-2' },
        h('button', { type: 'button', className: 'btn-primary', onClick: onGoTracker }, 'Open Tracker')
      )
    ),
    pitchOpen &&
      h(PositionPitchModal, {
        selectedCode: formState.position,
        onSelect: (code) => handleMetricsChange('position', code),
        onClose: () => setPitchOpen(false),
      })
  );
}

function UserIdCardModal({ user, onClose, onLogin, onLogout }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password.trim()) {
      setError('Please enter your name, email, and password.');
      return;
    }
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    onLogin({
      name: name.trim(),
      email: email.trim(),
      idCode: `#PF-${randomNum}`,
      joinedAt: new Date().toLocaleDateString('en-US'),
    });
  };

  return h(
    'div',
    {
      className: 'id-card-backdrop',
      onClick: (e) => {
        if (e.target === e.currentTarget) onClose();
      },
    },
    h(
      'div',
      { className: 'id-card', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'User ID Card' },
      h(
        'div',
        { className: 'id-card-banner' },
        h('span', { className: 'id-card-tag' }, user ? 'User ID Card' : 'Sign In'),
        h('button', { type: 'button', className: 'id-card-close', onClick: onClose, 'aria-label': 'Close' }, '×')
      ),
      h(
        'div',
        { className: 'id-card-body' },
        h(
          'div',
          { className: 'id-card-avatar-wrap' },
          h(
            'div',
            { className: 'id-card-avatar-circle' },
            user ? getInitials(user.name) : h(IconUser, { size: 34 })
          ),
          h('span', { className: 'id-card-code' }, user ? user.idCode : 'NOT SIGNED IN')
        ),
        user
          ? h(
            React.Fragment,
            null,
            h('div', { className: 'id-card-name' }, user.name),
            h('div', { className: 'id-card-email' }, user.email),
            h(
              'div',
              { className: 'id-card-details' },
              h(
                'div',
                { className: 'id-detail-box' },
                h('div', { className: 'id-detail-label' }, 'Status'),
                h('div', { className: 'id-detail-value' }, 'Active')
              ),
              h(
                'div',
                { className: 'id-detail-box' },
                h('div', { className: 'id-detail-label' }, 'Joined'),
                h('div', { className: 'id-detail-value' }, user.joinedAt)
              )
            ),
            h(
              'div',
              { className: 'id-card-actions' },
              h('button', { type: 'button', className: 'btn-secondary', onClick: onLogout }, 'Sign Out'),
              h('button', { type: 'button', className: 'btn-primary', onClick: onClose }, 'Done')
            )
          )
        : h(
            'form',
            { className: 'auth-form', onSubmit: handleSubmit },
            h(
              'div',
              { className: 'auth-field' },
              h('label', { htmlFor: 'auth-name' }, 'Full Name'),
              h('input', {
                id: 'auth-name',
                type: 'text',
                placeholder: 'e.g. Alex Morgan',
                value: name,
                onChange: (e) => {
                  setName(e.target.value);
                  setError('');
                },
              })
            ),
            h(
              'div',
              { className: 'auth-field' },
              h('label', { htmlFor: 'auth-email' }, 'Email / Username'),
              h('input', {
                id: 'auth-email',
                type: 'text',
                placeholder: 'example@gmail.com',
                value: email,
                onChange: (e) => {
                  setEmail(e.target.value);
                  setError('');
                },
              })
            ),
            h(
              'div',
              { className: 'auth-field' },
              h('label', { htmlFor: 'auth-password' }, 'Password'),
              h('input', {
                id: 'auth-password',
                type: 'password',
                placeholder: 'Enter password',
                value: password,
                onChange: (e) => {
                  setPassword(e.target.value);
                  setError('');
                },
              })
            ),
            error && h('div', { className: 'auth-error' }, error),
            h(
              'div',
              { className: 'id-card-actions' },
              h('button', { type: 'button', className: 'btn-secondary', onClick: onClose }, 'Cancel'),
              h('button', { type: 'submit', className: 'btn-primary' }, 'Sign In')
            )
          )
    )
  )
);
}

function BlankView() {
  return h('section', { className: 'blank-view', 'aria-label': 'Blank page' });
}
