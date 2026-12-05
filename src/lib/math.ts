export function clamp(value: number, min = 0, max = 100): number {
  return Math.min(Math.max(value, min), max);
}

export function round(value: number, precision = 3): number {
  return parseFloat(value.toFixed(precision));
}

export function adjust(
  value: number,
  fromMin: number,
  fromMax: number,
  toMin: number,
  toMax: number,
): number {
  return round(toMin + ((toMax - toMin) * (value - fromMin)) / (fromMax - fromMin));
}
