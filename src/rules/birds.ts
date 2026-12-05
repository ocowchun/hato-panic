export type Direction = -1 | 1;
export type BirdState = "warning" | "calling" | "walking" | "crouching" | "dashing" | "hopping"
  | "perching" | "arriving" | "satisfied" | "startled" | "flying" | "gone";

export type Bird = {
  x: number;
  y: number;
  face: Direction;
  state: BirdState;
  age: number;
  walkTime: number;
  swagger?: { age: number; direction: Direction; dodge?: boolean } | null;
  hasDodged?: boolean;
  runOff?: boolean;
};

export const swaggerStates: readonly BirdState[] = ["walking", "perching", "warning", "calling", "crouching", "satisfied"];
