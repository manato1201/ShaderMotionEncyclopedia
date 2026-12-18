
// タイプライター(Three.js)。時刻から打たれた文字数が決まる。
export const TYPEWRITER_LOOP = 8;
export const TYPEWRITER_LINES = ["HELLO, WORLD.", "THE QUICK BROWN FOX", "JUMPS OVER 13 LAZY DOGS."];
export const TYPEWRITER_TOTAL = TYPEWRITER_LINES.join("").length;
export type TypewriterState = { typed: number; caretOn: boolean; line: number };
export function typewriterState(t: number, on: boolean): TypewriterState {
  const tt = ((t % TYPEWRITER_LOOP) + TYPEWRITER_LOOP) % TYPEWRITER_LOOP;
  let typed: number;
  if (!on) typed = TYPEWRITER_TOTAL;
  else if (tt < 5.6) typed = Math.floor((tt / 5.6) * TYPEWRITER_TOTAL);
  else if (tt < 6.6) typed = TYPEWRITER_TOTAL;
  else typed = Math.floor(((TYPEWRITER_LOOP - tt) / 1.4) * TYPEWRITER_TOTAL);
  let rest = typed, line = 0;
  while (line < TYPEWRITER_LINES.length - 1 && rest > TYPEWRITER_LINES[line]!.length) {
    rest -= TYPEWRITER_LINES[line]!.length; line++;
  }
  return { typed, caretOn: Math.floor(tt * 2) % 2 === 0, line };
}
export function typedLines(typed: number): string[] {
  const out: string[] = []; let rest = typed;
  for (const line of TYPEWRITER_LINES) {
    out.push(line.slice(0, Math.max(0, rest)));
    rest -= line.length;
  }
  return out;
}
