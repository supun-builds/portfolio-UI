/** Where the cube has room, in px from the top left of the page, and how large it may be there. */
export interface Stop { x: number; y: number; scale: number }

/** A quarter turn for every so many times its own size. A real cube turns once per size; slower is calmer to look at. */
const SIZES_PER_QUARTER = 1.7;
/** Sideways turn, in degrees for every size it moves sideways. */
const YAW_PER_SIZE = 32;

/** The place across the page and the size at a height, easing from one stop to the next. The stops go from top to bottom. */
export function placeAt(stops: Stop[], y: number) {
  const next = stops.findIndex((s) => s.y > y);
  if (next === 0) return stops[0];
  if (next < 0) return stops[stops.length - 1];
  const a = stops[next - 1], b = stops[next];
  const t = (y - a.y) / (b.y - a.y), eased = t * t * (3 - 2 * t);
  return { x: a.x + (b.x - a.x) * eased, scale: a.scale + (b.scale - a.scale) * eased };
}

/** Position on the screen and turn, in degrees, for a share of the whole scroll (0 to 1). It depends on nothing else, so it plays the same backwards. */
export function poseAt(stops: Stop[], share: number, scrollable: number, size: number) {
  const first = stops[0], last = stops[stops.length - 1];
  const top = first.y + (last.y - scrollable - first.y) * share;
  const { x, scale } = placeAt(stops, top + share * scrollable);
  // Whole turns, so it lands flat on a side at the end.
  const turns = Math.max(1, Math.round((last.y - first.y) / (size * SIZES_PER_QUARTER * 4)));
  // Quarter turns between the start and the end, so it shows the same corner at both.
  const width = first.x - last.x, turn = (width / size) * YAW_PER_SIZE;
  const perPx = Math.abs(width) > size ? (Math.round(turn / 90) * 90) / width : YAW_PER_SIZE / size;
  return { x, top, scale, roll: -360 * turns * share, yaw: (x - last.x) * perPx };
}

type Vector = [number, number, number];
const RAD = Math.PI / 180;
/** The same turns as CSS rotateX and rotateY, where y points down. */
const aroundX = ([x, y, z]: Vector, deg: number): Vector => {
  const c = Math.cos(deg * RAD), s = Math.sin(deg * RAD);
  return [x, y * c - z * s, y * s + z * c];
};
const aroundY = ([x, y, z]: Vector, deg: number): Vector => {
  const c = Math.cos(deg * RAD), s = Math.sin(deg * RAD);
  return [x * c + z * s, y, z * c - x * s];
};

/** How each side of the cube is turned from the front, as [rotateX, rotateY]. */
export const SIDES = [[0, 0], [0, 180], [0, 90], [0, -90], [90, 0], [-90, 0]] as const;

/**
 * The light on one side: pink from the left and the floor, blue from the right. It stays there while the cube turns.
 * up, right: how much the side faces the sky and the right. level: how much it is a wall.
 * front: how much it faces the viewer, below 0 when it is turned away.
 * down, left: the directions of the floor and of the left on that side, as CSS angles.
 */
export function lightOn([turnX, turnY]: (typeof SIDES)[number], roll: number, yaw: number) {
  const world = (v: Vector) => aroundX(aroundY(aroundY(aroundX(v, turnX), turnY), yaw), roll);
  const facing = world([0, 0, 1]), across = world([1, 0, 0]), along = world([0, 1, 0]);
  return {
    front: facing[2],
    up: Math.max(0, -facing[1]),
    right: Math.min(1, Math.max(0, 0.5 + facing[0] * 0.75)),
    level: Math.min(1, 1 + facing[1]), // 0 for the top, 1 for the walls and the underside
    down: Math.atan2(across[1], -along[1]) / RAD,
    left: Math.atan2(-across[0], along[0]) / RAD,
  };
}

/** The neon of its edges and numbers: pink on the left, blue on the right. */
const INK_LEFT = [255, 62, 190], INK_RIGHT = [56, 190, 255];
/** A side is painted again only when its light changes by this share or its angles by this many degrees. The small cube of phones needs less. */
const STEPS = [0.04, 4], STEPS_SMALL = [0.12, 15];
const snap = (n: number, step: number) => +(Math.round(n / step) * step).toFixed(3);

/** The light on one side as CSS variables for .cube-side, or null when it is turned away and nobody sees it. */
export function paintOn(side: (typeof SIDES)[number], roll: number, yaw: number, small: boolean): Record<`--${string}`, string> | null {
  const light = lightOn(side, roll, yaw);
  if (light.front < -0.25) return null;
  const [share, angle] = small ? STEPS_SMALL : STEPS;
  const right = snap(light.right, share);
  return {
    "--up": `${snap(light.up, share)}`,
    "--right": `${right}`,
    "--level": `${snap(light.level, share)}`,
    "--down": `${snap(light.down, angle)}deg`,
    "--left": `${snap(light.left, angle)}deg`,
    "--ink": INK_LEFT.map((c, k) => Math.round(c + (INK_RIGHT[k] - c) * right)).join(" "),
  };
}
