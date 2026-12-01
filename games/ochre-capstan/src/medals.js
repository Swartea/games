export const MEDALS = {
  bronze: { name: 'Bronze', color: '#cf936e', rank: 1 },
  silver: { name: 'Silver', color: '#c2d5d3', rank: 2 },
  gold: { name: 'Gold', color: '#f8c575', rank: 3 },
};

export function gradeRun(level, parts, seconds) {
  const qualifies = limits => parts <= limits[0] && seconds <= limits[1];
  const medal = qualifies(level.gold) ? 'gold' : qualifies(level.silver) ? 'silver' : 'bronze';
  return { medal, parts, seconds };
}

export function isRecord(result, previous) {
  if (!previous) return true;
  const rank = MEDALS[result.medal].rank - MEDALS[previous.medal].rank;
  return rank > 0 || (rank === 0 && (result.parts < previous.parts ||
    (result.parts === previous.parts && result.seconds < previous.seconds)));
}

export function targetText(limits) {
  return `≤${limits[0]} parts · ≤${limits[1]} s`;
}
