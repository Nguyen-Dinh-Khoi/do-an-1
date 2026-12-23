/* =========================================================
 * DỮ LIỆU 8 VỊ TRÍ BÓNG ĐÁ, CÔNG THỨC & CHU KỲ 7 NGÀY
 * ========================================================= */

const { useState, useMemo, useEffect, useRef } = React;
const h = React.createElement;

const WEEKDAY_KEYS = Array.of('Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun');
const WEEKDAY_LABELS = Array.of('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday');
const ROLLING_KEYS = WEEKDAY_KEYS;
const ROLLING_LABELS = WEEKDAY_LABELS;

function getTodayWeekdayIndex(date = new Date()) {
  return (date.getDay() + 6) % 7;
}

function getTodayWeekdayIdx() {
  return getTodayWeekdayIndex();
}

function buildRollingCycleDays(startWeekdayIdx = getTodayWeekdayIndex()) {
  const safeStart = ((Number(startWeekdayIdx) || 0) % 7 + 7) % 7;
  return Array.from({ length: 7 }, (_, offset) => {
    const weekdayIdx = (safeStart + offset) % 7;
    return {
      offset,
      dayNumber: offset + 1,
      weekdayIdx,
      wIdx: weekdayIdx,
      short: WEEKDAY_KEYS.at(weekdayIdx),
      label: WEEKDAY_LABELS.at(weekdayIdx),
    };
  });
}

function getRolling7Days(startIdx = getTodayWeekdayIdx()) {
  return buildRollingCycleDays(startIdx);
}

function getDefaultOffsets(count) {
  const n = Math.max(1, Math.min(7, Number(count) || 3));
  const map = {
    1: Array.of(2),
    2: Array.of(1, 4),
    3: Array.of(0, 2, 4),
    4: Array.of(0, 1, 3, 4),
    5: Array.of(0, 1, 2, 4, 5),
    6: Array.of(0, 1, 2, 3, 4, 5),
    7: Array.of(0, 1, 2, 3, 4, 5, 6),
  };
  return map[n];
}

function getDefaultTrainingOffsets(sessionsPerWeek) {
  return getDefaultOffsets(sessionsPerWeek);
}

function getTrainingScheduleMap(metricsOrSessions) {
  const isObj = metricsOrSessions && typeof metricsOrSessions === 'object';
  const sessions = isObj ? metricsOrSessions.sessions : metricsOrSessions;
  const startIdx = isObj && metricsOrSessions.startWeekdayIdx !== undefined
    ? Number(metricsOrSessions.startWeekdayIdx)
    : 0;
  const offsets = isObj && Array.isArray(metricsOrSessions.trainingOffsets)
    ? metricsOrSessions.trainingOffsets
    : getDefaultOffsets(sessions);

  // Quy đổi offset (0..6 tính từ startIdx) sang weekdayIdx (0=Mon .. 6=Sun)
  const trainWeekdays = offsets.map((off) => (startIdx + Number(off)) % 7);
  return Array.from({ length: 7 }, (_, weekdayIdx) => trainWeekdays.includes(weekdayIdx));
}

const DEFAULT_METRICS = {
  position: 'CM',
  height: '',
  weight: '',
  gender: 'Male',
  age: '',
  goal: 'Speed',
  level: 'Amateur',
  sessions: '3',
  startDayIdx: getTodayWeekdayIndex(),
  startWeekdayIdx: getTodayWeekdayIndex(),
  trainingOffsets: getDefaultOffsets(3),
};

const POSITION_DATA = {
  GK: {
    code: 'GK',
    name: 'Goalkeeper (GK)',
    coords: { top: '87%', left: '50%' },
    focus: 'Vertical leap • Explosive reflexes • Upper-body power',
    stats: { strength: 85, speed: 60, endurance: 55, agility: 90 },
    nutritionNote: 'Prioritize protein to preserve muscle mass and explosive jump; moderate carbs due to lower total distance covered.',
    extraDrill: 'High-corner diving saves (3×8) + Wall reaction ball drills (10 min)',
  },
  CB: {
    code: 'CB',
    name: 'Center Back (CB)',
    coords: { top: '72%', left: '50%' },
    focus: '1v1 duel strength • Aerial jump • 5–15m acceleration',
    stats: { strength: 90, speed: 70, endurance: 75, agility: 65 },
    nutritionNote: 'High protein intake for physical duels and steady complex carbs to keep mental focus across 90 minutes.',
    extraDrill: 'Approach header jumps (4×6) + Quick backpedal & turn sprints (6 reps)',
  },
  FB: {
    code: 'FB',
    name: 'Full Back (FB)',
    coords: { top: '68%', left: '16%' },
    focus: 'Top sprint speed • Repeated Sprint Ability (RSA) • Box-to-box stamina',
    stats: { strength: 70, speed: 90, endurance: 90, agility: 85 },
    nutritionNote: 'High energy expenditure on the flanks; prioritize carbs and electrolytes before and after training.',
    extraDrill: '30m touchline sprints with 25s rest (8 reps) + Defensive recovery runs',
  },
  CDM: {
    code: 'CDM',
    name: 'Defensive Midfielder (CDM)',
    coords: { top: '56%', left: '50%' },
    focus: 'Aerobic endurance • Tackling strength • 360° scanning & turning',
    stats: { strength: 85, speed: 70, endurance: 95, agility: 80 },
    nutritionNote: 'Build deep muscle glycogen stores (rice, oats, potatoes) to sustain high pitch coverage all match.',
    extraDrill: 'Diamond interval runs (3 sets × 4 min) + Single-leg balance stability holds',
  },
  CM: {
    code: 'CM',
    name: 'Central Midfielder (CM)',
    coords: { top: '43%', left: '34%' },
    focus: 'Box-to-box engine • Tempo control • High-volume aerobic capacity',
    stats: { strength: 76, speed: 78, endurance: 96, agility: 86 },
    nutritionNote: 'Highest total distance covered (11–13 km/match); requires steady complex carbs throughout the day and fast glycogen replenishment post-session.',
    extraDrill: 'Box-to-box tempo intervals (4×3 min) + Half-turn pass & sprint combinations',
  },
  CAM: {
    code: 'CAM',
    name: 'Attacking Midfielder (CAM)',
    coords: { top: '31%', left: '50%' },
    focus: 'Sharp change of direction • Press-resistant acceleration • Balance',
    stats: { strength: 65, speed: 80, endurance: 85, agility: 95 },
    nutritionNote: 'Choose light, easy-to-digest carbs before kickoff to stay agile and sharp in tight spaces.',
    extraDrill: 'Agility ladder footwork + Half-turn 10m burst into pockets of space',
  },
  WG: {
    code: 'WG',
    name: 'Winger (WG)',
    coords: { top: '22%', left: '84%' },
    focus: 'Long-distance burst speed • 1v1 dribbling agility • Speed endurance',
    stats: { strength: 65, speed: 95, endurance: 80, agility: 92 },
    nutritionNote: 'Keep body fat low; fuel with fast carbs pre-match and lean protein post-sprint sessions.',
    extraDrill: '25m high-speed dribble + finish (6 reps) + Eccentric hamstring mobility',
  },
  ST: {
    code: 'ST',
    name: 'Striker (ST)',
    coords: { top: '14%', left: '50%' },
    focus: '5–20m explosive bursts • Hold-up strength • Finishing power',
    stats: { strength: 88, speed: 85, endurance: 70, agility: 80 },
    nutritionNote: 'Balance protein for lower-body duel power with carbs for repeated bursts inside the penalty box.',
    extraDrill: 'Shield-and-turn one-touch finish + 15m near-post sprint cuts',
  },
};

function calculatePlayerPlan(metrics, isTrainingDay = true) {
  const m = { ...DEFAULT_METRICS, ...(metrics || {}) };
  const age = Math.max(10, Number(m.age) || 20);
  const height = Math.max(120, Number(m.height) || 175);
  const weight = Math.max(35, Number(m.weight) || 68);
  const sessions = Math.max(1, Math.min(7, Number(m.sessions) || 3));
  const warnings = new Array();

  const genderOffset = m.gender === 'Female' ? -161 : 5;
  const bmr = 10 * weight + 6.25 * height - 5 * age + genderOffset;

  let multiplier = 1.375;
  if (sessions >= 3 && sessions <= 4) multiplier = 1.55;
  else if (sessions >= 5 && sessions <= 6) multiplier = 1.725;
  else if (sessions >= 7) multiplier = 1.9;

  const tdee = Math.round(bmr * multiplier);
  let targetCalories = tdee;

  if (age < 18) {
    warnings.push('Under-18 Athlete: Calories are protected to support natural growth instead of aggressive deficits.');
    if (m.goal === 'Fat Loss') targetCalories = Math.max(tdee - 200, Math.round(bmr * 1.3));
    else if (m.goal === 'Muscle Gain' || m.goal === 'Strength') targetCalories = tdee + 250;
  } else {
    if (m.goal === 'Fat Loss') targetCalories = tdee - 400;
    else if (m.goal === 'Muscle Gain' || m.goal === 'Strength') targetCalories = tdee + 300;
    else if (m.goal === 'Speed' || m.goal === 'Endurance') targetCalories = tdee + 150;
  }

  if (!isTrainingDay) {
    targetCalories -= 300;
  }

  const minSafe = Math.round(bmr * 1.15);
  if (targetCalories < minSafe) {
    targetCalories = minSafe;
    warnings.push(`Calories auto-adjusted to safe minimum (${minSafe} kcal) to prevent fatigue.`);
  }

  const proteinPerKg = m.goal === 'Muscle Gain' || m.goal === 'Fat Loss' || m.goal === 'Strength' ? 2.0 : 1.7;
  const protein = Math.round(weight * proteinPerKg);
  const fats = Math.round((targetCalories * (isTrainingDay ? 0.25 : 0.3)) / 9);
  const carbs = Math.max(90, Math.round((targetCalories - (protein * 4 + fats * 9)) / 4));
  const baseWater = weight * 35 + (isTrainingDay ? 600 : 200);
  const waterTargetMl = Math.round(baseWater / 250) * 250;

  return {
    bmr: Math.round(bmr),
    tdee,
    calories: Math.round(targetCalories),
    protein,
    carbs,
    fats,
    waterTargetMl,
    warnings,
    posInfo: POSITION_DATA[m.position] || POSITION_DATA.CM,
    metrics: m,
    isTrainingDay,
  };
}

function buildMealsForDay(plan, dayKey) {
  const { calories, protein, carbs, fats, isTrainingDay } = plan;
  const splits = isTrainingDay
    ? Array.of(
        { slot: 'meal-1', time: '07:30 AM', title: 'Breakfast — Energy Kickstart', ratio: 0.27, desc: 'Oats, boiled eggs, banana & Greek yogurt' },
        { slot: 'meal-2', time: '11:30 AM', title: 'Pre-Training Meal — Fast Fuel', ratio: 0.25, desc: 'Grilled chicken breast, jasmine rice & steamed broccoli' },
        { slot: 'meal-3', time: '04:30 PM', title: 'Post-Training Recovery', ratio: 0.28, desc: 'Salmon or lean beef, sweet potato & mixed greens' },
        { slot: 'meal-4', time: '08:00 PM', title: 'Dinner — Lean Muscle Repair', ratio: 0.20, desc: 'Lean protein stir-fry, quinoa & light olive oil' }
      )
    : Array.of(
        { slot: 'meal-1', time: '08:00 AM', title: 'Rest Day Breakfast — Light & Protein-Rich', ratio: 0.28, desc: '2–3 eggs, whole-grain toast, avocado & berries' },
        { slot: 'meal-2', time: '12:30 PM', title: 'Midday Recovery Lunch', ratio: 0.30, desc: 'Grilled fish or chicken, moderate rice & leafy greens' },
        { slot: 'meal-3', time: '04:30 PM', title: 'Afternoon Anti-Inflammatory Snack', ratio: 0.17, desc: 'Greek yogurt, walnuts & sliced apple' },
        { slot: 'meal-4', time: '07:30 PM', title: 'Light Recovery Dinner', ratio: 0.25, desc: 'Lean beef or tofu with roasted vegetables' }
      );

  return splits.map((s) => ({
    id: `${dayKey}-${s.slot}`,
    time: s.time,
    title: s.title,
    calories: Math.round(calories * s.ratio),
    protein: Math.round(protein * s.ratio),
    carbs: Math.round(carbs * s.ratio),
    fats: Math.round(fats * s.ratio),
    items: s.desc,
  }));
}
function buildExercisesForDay(plan, dayIdx, isTrainingDay, nutritionPct = 0) {
  const { posInfo, metrics } = plan;
  const isLowFuel = nutritionPct < 50;
  const isPro = metrics.level === 'Pro' || metrics.level === 'Semi-Pro';

  if (!isTrainingDay) {
    return Array.of(
      { id: `rest-${dayIdx}-1`, name: 'Dynamic Hip & Hamstring Mobility Flow', sets: '2 rounds × 60s', rest: '30s rest', tag: 'Rest Recovery' },
      { id: `rest-${dayIdx}-2`, name: 'Foam Rolling (Quads, Calves & Glutes)', sets: '10 min total', rest: 'Continuous', tag: 'Mobility' },
      { id: `rest-${dayIdx}-3`, name: 'Light Zone-2 Walk or Easy Spin', sets: '20 min low HR', rest: 'None', tag: 'Active Rest' }
    );
  }

  const volumeScale = isLowFuel ? 'Reduced Volume (Low Fuel)' : isPro ? '4 sets' : '3 sets';
  const sessionTemplates = Array.of(
    Array.of(
      { id: `tr-${dayIdx}-1`, name: isLowFuel ? '15m Controlled Acceleration Sprints' : '10m–30m Flying Sprints', sets: isLowFuel ? '4 sets × 20m' : '6 sets × 30m', rest: '90s rest', tag: 'Speed' },
      { id: `tr-${dayIdx}-2`, name: 'Box Jumps & Landing Mechanics', sets: `${volumeScale} × 6 reps`, rest: '75s rest', tag: 'Power' },
      { id: `tr-${dayIdx}-3`, name: posInfo.extraDrill, sets: 'Position Specific', rest: '60s rest', tag: posInfo.code },
      { id: `tr-${dayIdx}-4`, name: 'Core Anti-Rotation Plank Hold', sets: '3 sets × 45s', rest: '45s rest', tag: 'Core' }
    ),
    Array.of(
      { id: `tr-${dayIdx}-1`, name: isPro ? 'Barbell Back Squat' : 'Goblet / Bodyweight Squat', sets: `${volumeScale} × 8 reps`, rest: '90s rest', tag: 'Strength' },
      { id: `tr-${dayIdx}-2`, name: 'Romanian Deadlift (Hamstring Shield)', sets: `${volumeScale} × 8 reps`, rest: '90s rest', tag: 'Hamstring' },
      { id: `tr-${dayIdx}-3`, name: 'Bulgarian Split Squat', sets: '3 sets × 8/leg', rest: '75s rest', tag: 'Balance' },
      { id: `tr-${dayIdx}-4`, name: posInfo.extraDrill, sets: 'Position Specific', rest: '60s rest', tag: posInfo.code }
    ),
    Array.of(
      { id: `tr-${dayIdx}-1`, name: '5-10-5 Pro Agility Shuttle', sets: isLowFuel ? '3 sets' : '5 sets', rest: '60s rest', tag: 'Agility' },
      { id: `tr-${dayIdx}-2`, name: isLowFuel ? 'Tempo Conditioning Runs (75%)' : 'High-Intensity Interval Runs (85%)', sets: isLowFuel ? '6 × 30s' : '10 × 30s', rest: '30s rest', tag: 'Stamina' },
      { id: `tr-${dayIdx}-3`, name: posInfo.extraDrill, sets: 'Position Specific', rest: '60s rest', tag: posInfo.code },
      { id: `tr-${dayIdx}-4`, name: 'Single-Leg Lateral Bounds', sets: '3 sets × 8/side', rest: '60s rest', tag: 'Explosive' }
    )
  );

  return sessionTemplates.at(dayIdx % sessionTemplates.length);
}

function getInitials(name) {
  if (!name) return '';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts.at(0).slice(0, 2).toUpperCase();
  return (parts.at(0).charAt(0) + parts.at(-1).charAt(0)).toUpperCase();
}

