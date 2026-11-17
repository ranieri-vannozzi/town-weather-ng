import { LOCALE_ID, Pipe, PipeTransform, inject } from '@angular/core';
import type { KilometresPerHour } from '../../domain/weather';
import { formatMeasure } from './format-measure';

@Pipe({ name: 'windSpeed' })
export class WindSpeedPipe implements PipeTransform {
  private readonly _locale = inject(LOCALE_ID);

  public transform(value: KilometresPerHour | null): string {
    return formatMeasure(value, 'km/h', this._locale);
  }
}
