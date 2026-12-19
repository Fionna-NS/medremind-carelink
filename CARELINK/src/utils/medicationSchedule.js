const PRESET_START_MINUTES = {
  1: [8 * 60], // 8:00 AM
  2: [8 * 60, 20 * 60], // 8:00 AM, 8:00 PM
  3: [8 * 60, 14 * 60, 20 * 60], // 8:00 AM, 2:00 PM, 8:00 PM
  4: [7 * 60, 12 * 60, 17 * 60, 22 * 60], // 7:00 AM, 12:00 PM, 5:00 PM, 10:00 PM
  5: [7 * 60, 11 * 60, 15 * 60, 19 * 60, 23 * 60], // every ~4h daytime/evening
};

export function parseSingleTimeToMinutes(rawPart) {
  if (!rawPart || typeof rawPart !== 'string') return null;
  const normalized = rawPart
    .trim()
    .replace(/a\.m\.?/i, ' AM')
    .replace(/p\.m\.?/i, ' PM')
    .replace(/\s+/g, ' ');

  const match = normalized.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  if (!match) return null;

  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const period = match[3]?.toUpperCase();

  if (hours > 23 || minutes > 59) return null;
  if (period === 'PM' && hours < 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;

  return hours * 60 + minutes;
}

export function formatMinutesTo12h(totalMinutes) {
  const normalized = ((totalMinutes % 1440) + 1440) % 1440;
  const h24 = Math.floor(normalized / 60);
  const mins = normalized % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(mins).padStart(2, '0')} ${period}`;
}

export function getDailySlots(med) {
  const rawParts = String(med.time || '')
    .split(/[,;&]+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const parsed = rawParts.map(parseSingleTimeToMinutes).filter((v) => v !== null);
  if (parsed.length > 1) return parsed;

  const count = Math.max(1, Number(med.timesPerDay) || (parsed.length ? 1 : 0));

  // Explicit time entered + multi-dose frequency -> space evenly from that start time
  if (parsed.length === 1 && count > 1) {
    const interval = Math.round(1440 / count);
    return Array.from({ length: count }, (_, i) => (parsed[0] + i * interval) % 1440);
  }
  if (parsed.length === 1) return parsed;

  // No explicit time ("Anytime") -> use clinical preset or even split starting at 8:00 AM
  if (count > 0) {
    if (PRESET_START_MINUTES[count]) return PRESET_START_MINUTES[count];
    const start = 8 * 60;
    const interval = Math.round(1440 / count);
    return Array.from({ length: count }, (_, i) => (start + i * interval) % 1440);
  }

  return [];
}

export function toDateKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate()
  ).padStart(2, '0')}`;
}

export function shiftDateKey(dateKey, deltaDays) {
  const [y, m, d] = String(dateKey).split('-').map(Number);
  if (!y || !m || !d) return dateKey;
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + deltaDays);
  return toDateKey(dt);
}

export function isDateInCourse(med, dateKey) {
  const start = (med.startDate || '').slice(0, 10);
  const end = (med.endDate || '').slice(0, 10);
  if (start && dateKey < start) return false;
  if (end && dateKey > end) return false;
  return true;
}

export function getSlotKeys(med) {
  const slots = getDailySlots(med);
  if (slots.length > 0) {
    return slots.map((mins, idx) => ({
      idx,
      minutes: mins,
      label: formatMinutesTo12h(mins),
    }));
  }
  const count = Math.max(1, Number(med.timesPerDay) || 1);
  return Array.from({ length: count }, (_, idx) => ({
    idx,
    minutes: null,
    label: `Dose ${idx + 1}`,
  }));
}

export function getDaySlotStates(med, dateKey, now = new Date()) {
  const todayKey = toDateKey(now);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const logs = med.doseLogs || {};
  const slotDefs = getSlotKeys(med);

  if (!isDateInCourse(med, dateKey)) return [];

  return slotDefs.map((s) => {
    const key = `${dateKey}_${s.idx}`;
    if (logs[key] === 'taken') return { ...s, state: 'Taken' };
    if (med.status === 'Taken' && Object.keys(logs).length === 0 && dateKey <= todayKey) {
      return { ...s, state: 'Taken' };
    }
    if (dateKey < todayKey) return { ...s, state: 'Missed' };
    if (dateKey > todayKey) return { ...s, state: 'Upcoming' };
    if (s.minutes !== null && nowMinutes > s.minutes) return { ...s, state: 'Missed' };
    return { ...s, state: 'Upcoming' };
  });
}

export function getDaySummaryStatus(slots) {
  if (!slots.length) return 'Upcoming';
  if (slots.every((s) => s.state === 'Taken')) return 'Taken';
  if (slots.some((s) => s.state === 'Missed')) return 'Missed';
  return 'Upcoming';
}

export function getLastWeekMissedSlotCount(med, now = new Date()) {
  const todayKey = toDateKey(now);
  let total = 0;

  for (let offset = 6; offset >= 0; offset -= 1) {
    const dateKey = shiftDateKey(todayKey, -offset);
    total += getDaySlotStates(med, dateKey, now).filter(
      (slot) => slot.state === 'Missed'
    ).length;
  }

  return total;
}
