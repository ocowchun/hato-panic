import { art } from "./art/garden.js";
import { locations } from "./art/locations.js";

export const levels = [
  {
    id: "veranda",
    name: "Veranda",
    title: "Tea on the veranda",
    instructions: "Shoo the pigeons before they splat. Keep the teapot and bonsai intact.",
    location: art.veranda,
    verdicts: ["A spotless afternoon.", "Presentable from the veranda.", "The tea was lovely."],
    damagedVerdict: "The garden needs mending.",
    arrivals: [
      [0.5, 109, 266, -1, 3.8], [3.1, 240, 190, 1, 3],
      [7.4, 347, 235, 1, 3.6], [8.9, 172, 218, -1, 3],
      [13.2, 180, 206, -1, 3.6], [14.6, 352, 235, 1, 3.3],
      [19, 109, 266, -1, 3.8], [20.4, 321, 175, 1, 2.8],
      [24.5, 193, 224, -1, 3], [26, 346, 235, 1, 3.6],
      [30, 346, 235, 1, 3.2], [31.5, 109, 266, -1, 3.6],
      [36, 109, 266, -1, 3.8], [36.5, 348, 235, 1, 3.6], [37, 211, 207, -1, 3.2],
    ],
  },
  {
    id: "shopping-street",
    name: "Shopping Street",
    title: "Shopping Street",
    instructions: "A crouch means a dash is coming. Watch the shop props and bottles.",
    location: locations.market,
    verdicts: ["A spotless street.", "The shops can stay open.", "Time to sweep the street."],
    arrivals: [
      [0.5, 186, 222, -1, 2.6, "dash"], [4.7, 367, 189, 1, 3.1],
      [7.5, 294, 222, 1, 2.8, "dash"], [9.1, 122, 246, -1, 3.4],
      [13.2, 183, 222, -1, 2.8, "dash"], [14.9, 331, 249, 1, 3],
      [19, 110, 243, -1, 3.6], [20.3, 294, 222, 1, 2.8, "dash"],
      [24.5, 190, 222, -1, 2.8, "dash"], [26, 315, 187, 1, 3.2],
      [30, 137, 190, -1, 3.2], [31.5, 292, 222, 1, 2.7, "dash"],
      [35.8, 187, 222, -1, 2.7, "dash"], [36.4, 145, 260, -1, 3.4], [37, 355, 235, 1, 3.2],
    ],
  },
  {
    id: "hilltop-shrine",
    name: "Hilltop Shrine",
    title: "Hilltop Shrine",
    instructions: "Shoo the caller before its coo brings on its partner’s tail lift. Protect both lanterns.",
    location: locations.shrine,
    verdicts: ["A spotless shrine.", "A quiet evening returns.", "Time to sweep the steps."],
    arrivals: [
      [0.5, 181, 192, -1, 2.1, "caller", 1], [1.25, 321, 220, 1, 4, "ordinary", 1],
      [7.5, 131, 227, -1, 3.4], [9, 350, 247, 1, 3.4],
      [13, 157, 228, -1, 2.3, "caller", 2], [13.65, 326, 195, 1, 3.9, "ordinary", 2],
      [19, 307, 241, 1, 2.2, "caller", 3], [19.8, 144, 196, -1, 4, "ordinary", 3],
      [24.7, 139, 228, -1, 3.5], [26, 318, 216, 1, 3.7],
      [30, 174, 201, -1, 2.3, "caller", 4], [30.6, 322, 243, 1, 3.8, "ordinary", 4],
      [35.8, 200, 239, -1, 2.4, "caller", 5], [36.5, 322, 220, 1, 3.8, "ordinary", 5], [37.1, 122, 225, -1, 3.6],
    ],
  },
].map(level => ({
  ...level,
  // Time, landing X and Y, approach side, walk time, bird kind, and optional pair ID.
  arrivals: level.arrivals.map(([at, x, y, side, walkTime, kind = "ordinary", pair]) =>
    ({ at, x, y, side, walkTime, kind, pair })),
}));
