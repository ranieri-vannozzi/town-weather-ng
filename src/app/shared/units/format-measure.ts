import { formatNumber } from '@angular/common';

export const MISSING_MEASURE = '-';

export function formatMeasure(value: number | null, unit: string, locale: string): string {
  if (value === null || !Number.isFinite(value)) {
    return MISSING_MEASURE;
  }
  // A no-break space keeps the number and its unit on the same line.
  return `${formatNumber(value, locale, '1.0-0')}\u00a0${unit}`;
}
