export function clockLabel(minutesFromNine: number): string {
  const total = 9 * 60 + Math.round(minutesFromNine);
  const h = Math.floor(total / 60) % 24;
  const m = total % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function waitLabel(min: number): string {
  if (min <= 0) return "now";
  if (min < 60) return `${Math.round(min)} min`;
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  return m ? `${h}h ${m}m` : `${h}h`;
}

export function tokenLabel(token: number): string {
  return `#${String(token).padStart(3, "0")}`;
}

export function pct(n: number, d: number): number {
  return d === 0 ? 0 : Math.round((n / d) * 100);
}