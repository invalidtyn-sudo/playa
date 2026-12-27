// Pure progress/indexing for the fitness overview courses.
// Course identity is semantic and independent of its title or collection order.
// Progress lives in athlete history (no separate localStorage counter or migration).
const courseProgress = (() => {
  const groups = ['bodyweight', 'band'];
  const levels = ['foundation', 'beginner', 'intermediate', 'advanced'];
  const prefix = 'fitness-course.v1.';
  const validCount = n => Number.isInteger(n) && n >= 1 && n <= 7;
  const validWeeks = n => Number.isInteger(n) && n >= 1 && n <= 52;

  function courseId(group, level, count) {
    const g = Number.isInteger(group) ? groups[group] : group;
    const l = Number.isInteger(level) ? levels[level] : level;
    if (!groups.includes(g) || !levels.includes(l) || !validCount(count)) {
      throw new RangeError('Invalid course group, level or weekly frequency');
    }
    return prefix + g + '.' + l + '.' + count;
  }

  function parseId(id) {
    if (typeof id !== 'string' || !id.startsWith(prefix)) return null;
    const [group, level, frequency, ...extra] = id.slice(prefix.length).split('.');
    const count = Number(frequency);
    if (extra.length || !groups.includes(group) || !levels.includes(level) ||
        !validCount(count) || String(count) !== frequency) return null;
    return { group, level, count };
  }

  function layout(count, weeks = 8) {
    if (!validCount(count) || !validWeeks(weeks)) throw new RangeError('Invalid course length');
    return Array.from({ length: weeks }, (_, k) => ({
      week: k + 1,
      days: Array.from({ length: count }, (_, j) => ({
        day: k * count + j + 1,
        week: k + 1,
        slot: j + 1
      }))
    }));
  }

  function marker(id, day, weeks = 8) {
    const parsed = parseId(id);
    if (!parsed || !validWeeks(weeks) || !Number.isInteger(day) ||
        day < 1 || day > parsed.count * weeks) throw new RangeError('Invalid course day');
    return { id, day };
  }

  function sameTask(a, b) {
    return a && b && a.key === b.key && a.mode === b.mode && a.i === b.i &&
      a.j === b.j && (a.side ?? null) === (b.side ?? null);
  }

  // "Done" by itself is not enough: v53's end() also sets done on early exit.
  // Every planned task must have an actual record; skipping the last task cannot
  // accidentally credit a course day. Lower rep counts still count as performed
  // (the existing adaptive training system uses actual reps and perceived effort).
  // This is a workout-adherence indicator, never a medical readiness test.
  function completedRun(run) {
    if (!run || run.done !== true || !Array.isArray(run.list) || !run.list.length ||
        run.at !== run.list.length || !Array.isArray(run.records) ||
        run.records.length !== run.list.length ||
        (run.skipped != null && (!Array.isArray(run.skipped) || run.skipped.length))) return false;
    return run.list.every((task, i) => {
      const record = run.records[i];
      if (!sameTask(task, record)) return false;
      if (record.mode === 'reps') return Number.isInteger(record.reps) && record.reps > 0;
      return Number.isFinite(record.seconds) && record.seconds >= 0;
    });
  }

  function status(history, id, count, weeks = 8) {
    const schedule = layout(count, weeks);
    const total = count * weeks;
    const parsed = parseId(id);
    if (!parsed || parsed.count !== count) throw new RangeError('Course ID does not match schedule');
    const done = new Set();
    // Old records lack explicit course ID/day/completion status. They remain
    // in athlete history, but cannot be guessed from the title or auto-credit.
    for (const h of Array.isArray(history) ? history : []) {
      if (!h || h.mode !== 'fitness' || h.courseComplete !== true ||
          h.course?.id !== id || !Number.isInteger(h.course.day) ||
          h.course.day < 1 || h.course.day > total ||
          !Array.isArray(h.records) || h.records.length === 0 ||
          (h.skipped != null && (!Array.isArray(h.skipped) || h.skipped.length))) continue;
      done.add(h.course.day);
    }
    const nextDay = schedule.flatMap(w => w.days).find(d => !done.has(d.day))?.day ?? null;
    const blocks = schedule.map(w => ({
      week: w.week,
      total: w.days.length,
      completed: w.days.filter(d => done.has(d.day)).length,
      days: w.days.map(d => ({
        ...d,
        status: done.has(d.day) ? 'completed' : d.day === nextDay ? 'current' : 'available'
      }))
    }));
    return {
      total,
      completed: done.size,
      percent: Math.floor(done.size / total * 100),
      nextDay, // null indicates entire course completed; completed days remain replayable.
      currentWeek: nextDay === null ? weeks : Math.ceil(nextDay / count),
      days: blocks.flatMap(w => w.days),
      weeks: blocks
    };
  }

  return { courseId, parseId, layout, marker, completedRun, status };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = courseProgress;
