/* =========================================================
 * TRAINING VIEW (LINKED WITH NUTRITION FUELING & PLAYER METRICS)
 * ========================================================= */

function TrainingView({
  hasProfile,
  metrics,
  scheduleMap,
  cycleDays,
  dailyLogs,
  updateDayLog,
  trackerData,
  defaultDayIdx = 0,
  onGoHome,
}) {
  const [selectedDayIdx, setSelectedDayIdx] = useState(defaultDayIdx);

  if (!hasProfile) {
    return h(
      'section',
      { className: 'training-view' },
      h(
        'div',
        { className: 'empty-setup-card' },
        h('h3', null, 'Training Plan Locked'),
        h(
          'p',
          null,
          'Save your Player Metrics on the Home page first so we can build your weekly pitch & gym schedule around your position and sessions per week.'
        ),
        h(
          'button',
          { type: 'button', className: 'btn-primary', onClick: onGoHome },
          'Go to Player Metrics'
        )
      )
    );
  }

  const isTrainingDay = Boolean(scheduleMap[selectedDayIdx]);
  const plan = useMemo(() => calculatePlayerPlan(metrics, isTrainingDay), [metrics, isTrainingDay]);
  const dayTrackerRow = trackerData.find((r) => r.weekdayIdx === selectedDayIdx) || { nutrition: 0, training: 0 };

  const nutritionPct = dayTrackerRow.nutrition;
  const isLowFuel = isTrainingDay && nutritionPct < 50;

  const exercises = useMemo(
    () => buildExercisesForDay(plan, selectedDayIdx, isTrainingDay, nutritionPct),
    [plan, selectedDayIdx, isTrainingDay, nutritionPct]
  );

  const currentLog = dailyLogs[selectedDayIdx] || { doneMeals: {}, waterMl: 0, doneExercises: {} };
  const doneExercises = currentLog.doneExercises || {};

  const completedCount = exercises.filter((ex) => doneExercises[ex.id]).length;
  const totalCount = exercises.length;
  const sessionPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const toggleExercise = (exId) => {
    updateDayLog(selectedDayIdx, (prev) => ({
      ...prev,
      doneExercises: {
        ...(prev.doneExercises || {}),
        [exId]: !(prev.doneExercises && prev.doneExercises[exId]),
      },
    }));
  };

  return h(
    'section',
    { className: 'training-view' },
    h(
      'div',
      { className: 'section-page-header' },
      h(
        'div',
        null,
        h('h2', null, 'Training Plan'),
        h(
          'p',
          null,
          `${plan.posInfo.name} • ${plan.metrics.level} • ${plan.metrics.sessions} Training Days / Week`
        )
      ),
      h(
        'div',
        { className: 'header-actions-group' },
        h(
          'div',
          { className: 'header-pill-orange' },
          h(IconNutrition, { size: 16 }),
          h('span', null, `Fueling: ${nutritionPct}%`)
        ),
        h(
          'div',
          { className: 'header-pill-blue' },
          h(IconTraining, { size: 16 }),
          h('span', null, `${completedCount} / ${totalCount} Done`)
        )
      )
    ),
    // Fueling-Training Dynamic Link Banner
    h(
      'div',
      { className: `fuel-sync-banner ${isLowFuel ? 'low-fuel' : ''}` },
      h(
        'span',
        null,
        isLowFuel
          ? `⚠️ Nutrition completion is ${nutritionPct}% today: Sprint & strength volume automatically scaled down to prevent fatigue. Log meals in Nutrition to unlock full intensity.`
          : `✓ Fueling level (${nutritionPct}%) supports ${
              isTrainingDay ? 'full match-intensity training' : 'active recovery & mobility'
            }.`
      )
    ),
    // 7-Day Schedule Tabs (Training vs Rest)
    h(
      'div',
      { className: 'training-day-tabs', style: { gridTemplateColumns: 'repeat(7, 1fr)' } },
      (cycleDays || buildRollingCycleDays()).map((d) => {
        const idx = d.weekdayIdx;
        const isTrain = scheduleMap[idx];
        const rowStat = trackerData.find((r) => r.weekdayIdx === idx) || { training: 0 };
          return h(
          'button',
          {
            key: d.offset,
            type: 'button',
            className: `day-tab-btn ${idx === selectedDayIdx ? 'active' : ''}`,
            onClick: () => setSelectedDayIdx(idx),
          },
          h('span', { className: 'day-tab-name' }, d.short),
          h('span', { className: 'day-tab-focus' }, isTrain ? 'Training Day' : 'Rest Day'),
          h('span', { className: 'day-tab-count' }, `${rowStat.training}%`)
        );
      })
    ),

    // Session Banner
    h(
      'div',
      { className: 'session-banner' },
      h(
        'div',
        { className: 'session-banner-info' },
        h(
          'span',
          { className: 'session-intensity' },
          `${WEEKDAY_LABELS[selectedDayIdx]} • ${
            isTrainingDay ? (isLowFuel ? 'Adjusted Intensity' : 'High Intensity') : 'Active Recovery'
          }`
        ),
        h(
          'h3',
          null,
          isTrainingDay
            ? `${plan.metrics.goal} & ${plan.posInfo.code} Conditioning`
            : 'Rest Day — Mobility & Tissue Recovery'
        )
      ),
      h(
        'div',
        { className: 'session-progress-box' },
        h('span', null, `Session Completion: ${sessionPct}%`),
        h(
          'div',
          { className: 'progress-track' },
          h('div', {
            className: 'progress-fill',
            style: { width: `${sessionPct}%`, backgroundColor: 'var(--blue-accent)' },
          })
        )
      )
    ),
    // Exercises Grid
    h(
      'div',
      { className: 'exercise-grid' },
      exercises.map((ex, index) => {
        const isDone = Boolean(doneExercises[ex.id]);
        return h(
          'div',
          {
            key: ex.id,
            className: `exercise-card ${isDone ? 'exercise-done' : ''}`,
          },
          h(
            'div',
            { className: 'exercise-card-top' },
            h('span', { className: 'exercise-index' }, `0${index + 1}`),
            h('span', { className: 'exercise-tag' }, ex.tag)
          ),
          h('h4', { className: 'exercise-name' }, ex.name),
          h(
            'div',
            { className: 'exercise-meta' },
            h('span', null, ex.sets),
            h('span', null, ex.rest)
          ),
          h(
            'button',
            {
              type: 'button',
              className: `exercise-toggle-btn ${isDone ? 'done' : ''}`,
              onClick: () => toggleExercise(ex.id),
            },
            isDone ? 'Completed' : 'Mark Complete'
          )
        );
      })
    )
  );
}