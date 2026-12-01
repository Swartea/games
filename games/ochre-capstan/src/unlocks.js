import { LEVELS } from './levels.js';
import { isRecord, MEDALS } from './medals.js';

const SAVE_KEY = 'rivet-yard-field-records-v1';

export function readRecords() {
  const records = {};
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
    for (const level of LEVELS) {
      const result = saved?.[level.id];
      if (result && Object.hasOwn(MEDALS, result.medal) &&
        Number.isFinite(result.parts) && Number.isFinite(result.seconds)) {
        records[level.id] = result;
      }
    }
  } catch {
    // A blocked or invalid save leaves the work board usable.
  }
  return records;
}

export function levelAvailable(level, records) {
  const index = LEVELS.indexOf(level);
  return index <= 1 || Boolean(records[LEVELS[index - 1].id]);
}

export function toolAvailable(tool, level, records) {
  if (level.id === 'yard') return true;
  const stamp = LEVELS.find(mode => mode.unlock === tool);
  return !stamp || Boolean(records[stamp.id]);
}

export function recordWin(level, result, records, persist = true) {
  const next = LEVELS[LEVELS.indexOf(level) + 1];
  const first = !records[level.id];
  const best = isRecord(result, records[level.id]);
  if (best) {
    records[level.id] = result;
    if (persist) {
      try { localStorage.setItem(SAVE_KEY, JSON.stringify(records)); } catch {
        // The current run's unlocks still work without browser storage.
      }
    }
  }
  return { ...result, level, next, first, best, tool: first ? level.unlock : null };
}
