// A small seeded random number generator (mulberry32): the same seed gives the same sparks, dust
// and embers, which is what keeps the screenshot scenes and every match repeatable.

export function createRandom(seed) {
  let a = seed | 0;
  return function random() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ (t >>> 14);
    return (t >>> 0) / 4294967296;
  };
}
