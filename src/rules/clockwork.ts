export const ammoCapacity = 3;

type ClockworkRound = {
  elapsed: number;
  ammo: number;
  boxExpires: number;
  refillEnds: number;
  refillsLeft: number;
};

export function dropBox(round: ClockworkRound, roll: number) {
  if (round.boxExpires || round.refillsLeft || roll >= .15) return false;
  round.boxExpires = round.elapsed + 3;
  return true;
}

export function collectBox(round: ClockworkRound) {
  if (round.elapsed >= round.boxExpires) return false;
  round.boxExpires = 0;
  round.ammo = Math.min(ammoCapacity, round.ammo + 1);
  round.refillEnds = round.elapsed + 5;
  round.refillsLeft = 5;
  return true;
}

export function stepClockwork(round: ClockworkRound) {
  if (round.boxExpires && round.elapsed >= round.boxExpires) {
    round.boxExpires = 0;
    return true;
  }
  if (!round.refillsLeft) return false;
  const remaining = Math.max(0, Math.ceil(round.refillEnds - round.elapsed));
  if (remaining >= round.refillsLeft) return false;
  round.ammo = Math.min(ammoCapacity, round.ammo + round.refillsLeft - remaining);
  round.refillsLeft = remaining;
  return true;
}
