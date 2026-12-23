/** Letter widths of the heading font (Anton), in em. They let CSS size the name to the full width with no script. */
const WIDTHS: Record<string, number> = {
  A: 0.49, B: 0.48, C: 0.47, D: 0.49, E: 0.41, F: 0.4, G: 0.48, H: 0.5, I: 0.23, J: 0.47, K: 0.47, L: 0.4, M: 0.75,
  N: 0.5, O: 0.49, P: 0.47, Q: 0.49, R: 0.48, S: 0.46, T: 0.4, U: 0.47, V: 0.47, W: 0.71, X: 0.48, Y: 0.45, Z: 0.41,
  ".": 0.23, "'": 0.21, " ": 0.2,
};
const DEFAULT_WIDTH = 0.52;
/** Space left between the two halves of the name for the portrait's head. */
const HEAD_GAP = 0.55;

const measure = (s: string) => [...s.toUpperCase()].reduce((sum, c) => sum + (WIDTHS[c] ?? DEFAULT_WIDTH), 0);

export interface FittedName {
  left: string;
  right: string;
  /** Total width in em, including the gap. */
  width: number;
  /** How far the gap sits from the centre of the name, in em. */
  shift: number;
}

/** Splits a name into two halves of similar width, so the portrait can stand between them. */
export function fitName(name: string): FittedName {
  const words = name.trim().split(/\s+/);
  let best = { left: words.join(" "), right: "" };
  let difference = Infinity;
  for (let i = 1; i < words.length; i++) {
    const left = words.slice(0, i).join(" ");
    const right = words.slice(i).join(" ");
    const d = Math.abs(measure(left) - measure(right));
    if (d < difference) { difference = d; best = { left, right }; }
  }
  const l = measure(best.left);
  if (!best.right) return { ...best, width: l, shift: 0 };
  const width = l + HEAD_GAP + measure(best.right);
  return { ...best, width, shift: l + HEAD_GAP / 2 - width / 2 };
}
