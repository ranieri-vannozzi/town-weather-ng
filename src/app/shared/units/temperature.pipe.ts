import { LOCALE_ID, Pipe, PipeTransform, inject } from '@angular/core';
import type { Celsius } from '../../domain/weather';
import { formatMeasure } from './format-measure';

@Pipe({ name: 'temperature' })
export class TemperaturePipe implements PipeTransform {
  private readonly _locale = inject(LOCALE_ID);

  public transform(value: Celsius | null): string {
    return formatMeasure(value, '°C', this._locale);
  }
}
