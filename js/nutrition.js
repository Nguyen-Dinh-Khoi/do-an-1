/* =========================================================
 * NUTRITION VIEW (AUTO-SCALED BY PROFILE & TRAINING/REST DAYS)
 * ========================================================= */

function NutritionView({
  hasProfile,
  metrics,
  scheduleMap,
  cycleDays,
  dailyLogs,
  updateDayLog,
  defaultDayIdx = 0,
  onGoHome,
}) {
  const [selectedDayIdx, setSelectedDayIdx] = useState(defaultDayIdx);
  const [dayMenuOpen, setDayMenuOpen] = useState(false);

  if (!hasProfile) {
    return h(
      'section',
      { className: 'nutrition-view' },
      h(
        'div',
        { className: 'empty-setup-card' },
        h('h3', null, 'Nutrition Plan Locked'),
        h(
          'p',
          null,
          'Please enter your Position, Height, Weight, Age, Goal, and Sessions/Week in Player Metrics on the Home page and click Save Profile to generate your personalized meal plan.'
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
  const dayKey = WEEKDAY_KEYS[selectedDayIdx];
  const dayLabel = WEEKDAY_LABELS[selectedDayIdx];
  const meals = useMemo(() => buildMealsForDay(plan, dayKey), [plan, dayKey]);

  const currentLog = dailyLogs[selectedDayIdx] || { doneMeals: {}, waterMl: 0, doneExercises: {} };
  const doneMeals = currentLog.doneMeals || {};
  const waterMl = currentLog.waterMl || 0;
  const waterTarget = plan.waterTargetMl;

  const completedCalories = meals.reduce((sum, m) => (doneMeals[m.id] ? sum + m.calories : sum), 0);
  const waterPercent = Math.min(100, Math.round((waterMl / waterTarget) * 100));

  const toggleMeal = (mealId) => {
    updateDayLog(selectedDayIdx, (prev) => ({
      ...prev,
      doneMeals: {
        ...(prev.doneMeals || {}),
        [mealId]: !(prev.doneMeals && prev.doneMeals[mealId]),
      },
    }));
  };

  const changeWater = (delta) => {
    updateDayLog(selectedDayIdx, (prev) => ({
      ...prev,
      waterMl: Math.max(0, Math.min(5000, (prev.waterMl || 0) + delta)),
    }));
  };

  const totals = meals.reduce(
    (acc, meal) => {
      if (doneMeals[meal.id]) {
        acc.protein += meal.protein;
        acc.carbs += meal.carbs;
        acc.fats += meal.fats;
      }
      return acc;
    },
    { protein: 0, carbs: 0, fats: 0 }
  );

  const macros = [
    { label: 'Protein', current: totals.protein, target: plan.protein, unit: 'g', color: 'var(--orange-primary)' },
    { label: 'Carbs', current: totals.carbs, target: plan.carbs, unit: 'g', color: 'var(--blue-accent)' },
    { label: 'Healthy Fats', current: totals.fats, target: plan.fats, unit: 'g', color: '#22c55e' },
  ];

  return h(
    'section',
    { className: 'nutrition-view' },
    
    h(
      'div',
      { className: 'section-page-header' },
      h(
        'div',
        null,
        h(
          'h2',
          null,
          'Nutrition Plan',
          h(
            'span',
            { className: `day-type-badge ${isTrainingDay ? 'training' : 'rest'}` },
            isTrainingDay ? 'Training Day' : 'Rest Day'
          )
        ),
        h('p', null, `Tailored for ${plan.posInfo.name} • Goal: ${plan.metrics.goal}`)
      ),
      h(
        'div',
        { className: 'header-actions-group' },
        h(
          'div',
          { className: 'selector-dropdown-wrap' },
          h(
            'button',
            {
              type: 'button',
              className: 'day-selector-pill',
              onClick: () => setDayMenuOpen((prev) => !prev),
            },
            h('span', null, `${dayLabel} (${isTrainingDay ? 'Train' : 'Rest'})`),
            h(IconChevron, { open: dayMenuOpen })
          ),
          dayMenuOpen &&
                     dayMenuOpen &&
            h(
              'div',
              { className: 'selector-dropdown-menu' },
              (cycleDays || buildRollingCycleDays()).map((d) => {
                const idx = d.weekdayIdx;
                return h(
                  'button',
                  {
                    key: d.offset,
                    type: 'button',
                    className: `selector-dropdown-item ${idx === selectedDayIdx ? 'active' : ''}`,
                    onClick: () => {
                      setSelectedDayIdx(idx);
                      setDayMenuOpen(false);
                    },
                  },
                  h('span', null, d.label),
                  h(
                    'span',
                    { className: 'selector-current-tag' },
                    scheduleMap[idx] ? 'Train' : 'Rest'
                  )
                );
              })
            )
        ),
        h(
          'div',
          { className: 'header-pill-orange' },
          h(IconNutrition, { size: 16 }),
          h('span', null, `${completedCalories} / ${plan.calories} kcal`)
        )
      )
    ),
    h(
      'div',
      { className: 'plan-context-banner' },
      h('div', null, h('strong', null, `${plan.posInfo.name} Note: `), plan.posInfo.nutritionNote),
      plan.warnings.map((w, i) => h('div', { key: i, className: 'plan-warning-text' }, `⚠️ ${w}`))
    ),
    h(
      'div',
      { className: 'nutrition-split-grid' },
      h(
        'div',
        { className: 'nutrition-main-col' },
        h(
          'div',
          { className: 'macro-cards-row' },
          macros.map((m) => {
            const pct = m.target > 0 ? Math.min(100, Math.round((m.current / m.target) * 100)) : 0;
            return h(
              'div',
              { key: m.label, className: 'macro-card' },
              h(
                'div',
                { className: 'macro-card-top' },
                h('span', { className: 'macro-label' }, m.label),
                h('span', { className: 'macro-pct' }, `${pct}%`)
              ),
              h('div', { className: 'macro-numbers' }, `${m.current}${m.unit} / ${m.target}${m.unit}`),
              h(
                'div',
                { className: 'progress-track' },
                h('div', {
                  className: 'progress-fill',
                  style: { width: `${pct}%`, backgroundColor: m.color },
                })
              )
            );
          })
        ),
        h(
          'div',
          { className: 'meal-list-card' },
          h(
            'div',
            { className: 'meal-list-header' },
            h(
              'h3',
              null,
              `${dayLabel} Meal Schedule (${isTrainingDay ? 'High Output' : 'Recovery Intake'})`
            ),
            h('span', null, `${meals.filter((m) => doneMeals[m.id]).length} of ${meals.length} completed`)
          ),
          h(
            'div',
            { className: 'meal-items' },
            meals.map((meal) => {
              const isDone = Boolean(doneMeals[meal.id]);
              return h(
                'div',
                {
                  key: meal.id,
                  className: `meal-row ${isDone ? 'meal-done' : ''}`,
                  onClick: () => toggleMeal(meal.id),
                },
                h(
                  'div',
                  { className: 'meal-time-col' },
                  h('span', { className: 'meal-time' }, meal.time),
                  h('span', { className: 'meal-kcal' }, `${meal.calories} kcal`)
                ),
                h(
                  'div',
                  { className: 'meal-info-col' },
                  h('strong', null, meal.title),
                  h('p', null, meal.items)
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    className: `meal-check-btn ${isDone ? 'checked' : ''}`,
                    onClick: (e) => {
                      e.stopPropagation();
                      toggleMeal(meal.id);
                    },
                  },
                  isDone ? 'Done' : 'Mark'
                )
              );
            })
          )
        )
      ),
      h(
        'aside',
        { className: 'nutrition-side-col' },
        h(
          'div',
          { className: 'hydration-card' },
          h('h3', null, 'Hydration Tracker'),
          h(
            'p',
            { className: 'hydration-sub' },
            isTrainingDay ? 'Extra electrolytes recommended today' : 'Baseline recovery hydration'
          ),
          h(
            'div',
            { className: 'hydration-big' },
            `${(waterMl / 1000).toFixed(2)} L`,
            h('span', null, `/ ${(waterTarget / 1000).toFixed(2)} L`)
          ),
          h(
            'div',
            { className: 'progress-track' },
            h('div', {
              className: 'progress-fill',
              style: { width: `${waterPercent}%`, backgroundColor: 'var(--blue-accent)' },
            })
          ),
          h(
            'div',
            { className: 'hydration-actions' },
            h(
              'button',
              { type: 'button', className: 'btn-secondary', onClick: () => changeWater(-250) },
              '- 250 ml'
            ),
            h(
              'button',
              { type: 'button', className: 'btn-primary', onClick: () => changeWater(250) },
              '+ 250 ml'
            )
          )
        ),
        h(
          'div',
          { className: 'nutrition-tip-card' },
          h('h3', null, 'Sync Status'),
          h(
            'ul',
            { className: 'tip-list' },
            h(
              'li',
              null,
              'Completing meals & water updates your Nutrition % in Progress Tracker automatically.'
            ),
            h(
              'li',
              null,
'Your Training Plan adjusts exercise volume if daily fueling drops below 50%.'
)
)
)
)
)
);
}
