export const CHAR_RAMP = " .'`^,:;Il!i~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$";
export const SHORT_RAMP = " ·-~+=*#%@";

export function getCharIndex(density: number, ramp: string = CHAR_RAMP): number {
  const idx = Math.floor(density * (ramp.length - 1));
  return Math.max(0, Math.min(ramp.length - 1, idx));
}
