/* =========================================================
 * FILE ĐIỀU PHỐI CHÍNH CỦA ỨNG DỤNG
 * (Đồng bộ Profile -> Nutrition -> Training -> Progress Tracker)
 * ========================================================= */

function getLocalDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function App() {
  const [activePage, setActivePage] = useState('home');
  const [progressOpen, setProgressOpen] = useState(false);
  const [showIdCard, setShowIdCard] = useState(false);

  const [user, setUser] = useState(() => {
    try {
      const saved = window.localStorage.getItem('pitchfit_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Hồ sơ cầu thủ: chỉ kích hoạt khi người dùng đã bấm Save Profile
  const [metrics, setMetrics] = useState(() => {
    try {
      const saved = window.localStorage.getItem('pitchfit_metrics_v2');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Lưu trạng thái tick hoàn thành bữa ăn, lượng nước và bài tập theo từng ngày (Mon=0..Sun=6)
  const [dailyLogs, setDailyLogs] = useState(() => {
    try {
      const saved = window.localStorage.getItem('pitchfit_daily_logs');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const hasProfile = Boolean(
    metrics &&
      Number(metrics.height) > 0 &&
      Number(metrics.weight) > 0 &&
      Number(metrics.age) > 0
  );

  const handleSaveMetrics = (newMetrics) => {
    setMetrics(newMetrics);
    try {
      window.localStorage.setItem('pitchfit_metrics_v2', JSON.stringify(newMetrics));
    } catch {
      // Bỏ qua lỗi
    }
  };

  const updateDayLog = (dayIdx, updater) => {
    setDailyLogs((prev) => {
      const current = prev[dayIdx] || { doneMeals: {}, waterMl: 0, doneExercises: {} };
      const nextDay = typeof updater === 'function' ? updater(current) : { ...current, ...updater };
      const updated = { ...prev, [dayIdx]: nextDay };
      try {
        window.localStorage.setItem('pitchfit_daily_logs', JSON.stringify(updated));
      } catch {
        // Bỏ qua lỗi
      }
      return updated;
    });
  };

  const handleResetAllProgress = () => {
    setDailyLogs({});
    try {
      window.localStorage.removeItem('pitchfit_daily_logs');
    } catch {
      // Bỏ qua lỗi
    }
  };

  // Tính toán dữ liệu 7 ngày (Mon -> Sun) cho Tracker & Progress History từ Nutrition + Training thực tế
  const scheduleMap = useMemo(
    () => getTrainingScheduleMap(metrics),
    [metrics]
  );
  const cycleDays = useMemo(
  () => buildRollingCycleDays(metrics ? metrics.startWeekdayIdx : getTodayWeekdayIndex()),
  [metrics]
);


    const trackerData = useMemo(() => {
    if (!hasProfile) return [];
    return cycleDays.map((d) => {
      const idx = d.weekdayIdx;
      const dayKey = d.short;
      const isTrainingDay = scheduleMap[idx];
      const plan = calculatePlayerPlan(metrics, isTrainingDay);
      const meals = buildMealsForDay(plan, dayKey);
      const log = dailyLogs[idx] || { doneMeals: {}, waterMl: 0, doneExercises: {} };

      // 1. Tính % Nutrition = 80% điểm bữa ăn + 20% điểm uống nước
      const completedMealsCount = meals.filter((m) => log.doneMeals && log.doneMeals[m.id]).length;
      const mealScore = meals.length > 0 ? (completedMealsCount / meals.length) * 80 : 0;
      const waterScore = Math.min(1, (log.waterMl || 0) / plan.waterTargetMl) * 20;
      const nutritionPct = Math.round(mealScore + waterScore);

      // 2. Tính % Training dựa trên mức Nutrition hiện tại & các bài tập của ngày đó
      const exercises = buildExercisesForDay(plan, idx, isTrainingDay, nutritionPct);
      const completedExCount = exercises.filter(
        (ex) => log.doneExercises && log.doneExercises[ex.id]
      ).length;
      const trainingPct =
        exercises.length > 0 ? Math.round((completedExCount / exercises.length) * 100) : 0;

      return {
        id: d.offset + 1,
        weekdayIdx: idx,
        day: `${dayKey} (${isTrainingDay ? 'Train' : 'Rest'})`,
        shortDay: dayKey,
        isTrainingDay,
        nutrition: nutritionPct,
        training: trainingPct,
        overall: Math.round((nutritionPct + trainingPct) / 2),
      };
    });
  }, [hasProfile, metrics, cycleDays, scheduleMap, dailyLogs]);


  // Ngày hiện tại trong tuần (Mon=0 .. Sun=6)
  const todayWeekdayIdx = (new Date().getDay() + 6) % 7;

  const streakCount = useMemo(() => {
    if (!user || !hasProfile || trackerData.length === 0) return 0;
    let count = 0;
    for (let i = todayWeekdayIdx; i >= 0; i -= 1) {
      const row = trackerData[i];
      if (row && row.nutrition >= 80 && row.training >= 80) {
        count += 1;
      } else {
        break;
      }
    }
    return count;
  }, [user, hasProfile, trackerData, todayWeekdayIdx]);

  const handleLogin = (newUser) => {
    setUser(newUser);
    try {
      window.localStorage.setItem('pitchfit_user', JSON.stringify(newUser));
    } catch {
      // Bỏ qua lỗi
    }
  };

  const handleLogout = () => {
    setUser(null);
    try {
      window.localStorage.removeItem('pitchfit_user');
    } catch {
      // Bỏ qua lỗi
    }
  };

  return h(
    'div',
    { className: 'app-layout' },
    h(Sidebar, {
      activePage,
      setActivePage,
      progressOpen,
      setProgressOpen,
      user,
      onOpenIdCard: () => setShowIdCard(true),
    }),
    h(
      'main',
      { className: 'main-content' },
      activePage === 'home' &&
        h(HomeView, {
          onGoTracker: () => setActivePage('tracker'),
          user,
          showIdCard,
          streakCount,
          metrics,
          onSaveMetrics: handleSaveMetrics,
        }),
      activePage === 'tracker' &&
        h(TrackerView, {
          hasProfile,
          metrics,
          data: trackerData,
          onGoHome: () => setActivePage('home'),
          onReset: handleResetAllProgress,
        }),

      activePage === 'nutrition' &&
        h(NutritionView, {
          hasProfile,
          metrics,
          scheduleMap,
          cycleDays,
          dailyLogs,
          updateDayLog,
          defaultDayIdx: todayWeekdayIdx,
          onGoHome: () => setActivePage('home'),
        }),
      activePage === 'training' &&
        h(TrainingView, {
          hasProfile,
          metrics,
          scheduleMap,
          cycleDays,
          dailyLogs,
          updateDayLog,
          trackerData,
          defaultDayIdx: todayWeekdayIdx,
          onGoHome: () => setActivePage('home'),
        })
    ),
    h(FloatingAiCoach, { metrics }),
    showIdCard &&
      h(UserIdCardModal, {
        user,
        onClose: () => setShowIdCard(false),
        onLogin: handleLogin,
        onLogout: handleLogout,
      })
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(h(App));