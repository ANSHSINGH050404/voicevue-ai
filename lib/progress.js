/**
 * Progress / streak helpers from attempt records.
 */

function dayKey(date) {
  const d = new Date(date);
  return d.toISOString().slice(0, 10); // YYYY-MM-DD UTC
}

/**
 * Compute current streak: consecutive calendar days (UTC) with ≥1 attempt ending today or yesterday.
 */
export function computeStreak(attempts = []) {
  if (!attempts.length) {
    return { currentStreak: 0, longestStreak: 0, activeDays: [] };
  }

  const days = new Set(
    attempts.map((a) => dayKey(a.createdAt || a.created_at || Date.now())),
  );
  const sortedDays = Array.from(days).sort();

  // Longest streak
  let longest = 1;
  let run = 1;
  for (let i = 1; i < sortedDays.length; i++) {
    const prev = new Date(sortedDays[i - 1] + "T00:00:00Z");
    const cur = new Date(sortedDays[i] + "T00:00:00Z");
    const diff = (cur - prev) / (1000 * 60 * 60 * 24);
    if (diff === 1) {
      run += 1;
      longest = Math.max(longest, run);
    } else {
      run = 1;
    }
  }
  if (sortedDays.length === 0) longest = 0;

  // Current streak: walk back from today or yesterday
  const today = dayKey(new Date());
  const yesterdayDate = new Date();
  yesterdayDate.setUTCDate(yesterdayDate.getUTCDate() - 1);
  const yesterday = dayKey(yesterdayDate);

  let cursor = null;
  if (days.has(today)) cursor = today;
  else if (days.has(yesterday)) cursor = yesterday;
  else {
    return {
      currentStreak: 0,
      longestStreak: sortedDays.length ? longest : 0,
      activeDays: sortedDays,
    };
  }

  let current = 0;
  while (cursor && days.has(cursor)) {
    current += 1;
    const d = new Date(cursor + "T00:00:00Z");
    d.setUTCDate(d.getUTCDate() - 1);
    cursor = dayKey(d);
  }

  return {
    currentStreak: current,
    longestStreak: Math.max(longest, current),
    activeDays: sortedDays,
  };
}

export function scoreSeries(attempts = [], limit = 20) {
  return [...attempts]
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
    .slice(-limit)
    .map((a) => ({
      attempt_id: a.attempt_id,
      date: a.createdAt,
      score: a.scorecard?.overall ?? null,
      jobPosition: a.jobPosition,
    }))
    .filter((p) => p.score != null);
}

export function averageScore(attempts = []) {
  const scores = attempts
    .map((a) => a.scorecard?.overall)
    .filter((n) => typeof n === "number");
  if (!scores.length) return null;
  return Math.round(scores.reduce((s, n) => s + n, 0) / scores.length);
}

/**
 * Challenge progress: unique challenge days completed based on practice slugs used.
 */
export function challengeProgress(attempts = [], challengeDays = []) {
  const completedSlugs = new Set(
    attempts
      .map((a) => {
        const id = a.interview_id || "";
        if (id.startsWith("practice-")) return id.replace(/^practice-/, "");
        return null;
      })
      .filter(Boolean),
  );

  const days = challengeDays.map((d) => ({
    ...d,
    completed: completedSlugs.has(d.slug),
  }));

  const completedCount = days.filter((d) => d.completed).length;
  const nextDay = days.find((d) => !d.completed) || null;

  return {
    days,
    completedCount,
    totalDays: days.length,
    percent: Math.round((completedCount / Math.max(days.length, 1)) * 100),
    nextDay,
    finished: completedCount >= days.length,
  };
}

export function generateReferralCode(name = "user") {
  const base = String(name)
    .replace(/[^a-zA-Z0-9]/g, "")
    .slice(0, 6)
    .toUpperCase() || "VV";
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `${base}${rand}`;
}

export function generateBatchCode() {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}
