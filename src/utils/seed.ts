import seedrandom from 'seedrandom';
import type { PRNG } from 'seedrandom';

export function combineSeed(
  userSeed: string | number,
  page: number,
  index: number,
  salt: number
): string {
  const seed = typeof userSeed === 'string' ? BigInt(userSeed) : BigInt(userSeed);
  const combined = (seed * 31n + BigInt(page) * 17n + BigInt(index) * 13n + BigInt(salt)) % (2n ** 32n);
  return combined.toString();
}

export function createSeededRNG(seed: string) {
  return seedrandom(seed);
}

export function randomInt(rng: PRNG, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

export function randomChoice<T>(rng: PRNG, array: T[]): T {
  return array[randomInt(rng, 0, array.length - 1)];
}

export function calculateLikes(
  userSeed: string | number,
  index: number,
  likesParam: number
): number {
  if (likesParam <= 0) return 0;
  if (likesParam >= 10) return 10;

  const baseLikes = Math.floor(likesParam);
  const fractionalPart = likesParam - baseLikes;

  const likesSeed = combineSeed(userSeed, 0, index, 999999);
  const rng = createSeededRNG(likesSeed);

  return baseLikes + (rng() < fractionalPart ? 1 : 0);
}
