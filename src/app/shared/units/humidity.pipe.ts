import { LOCALE_ID, Pipe, PipeTransform, inject } from '@angular/core';
import type { Percent } from '../../domain/weather';
import { formatMeasure } from './format-measure';

@Pipe({ name: 'humidity' })
export class HumidityPipe implements PipeTransform {
  private readonly _locale = inject(LOCALE_ID);

  public transform(value: Percent | null): string {
    return formatMeasure(value, '%', this._locale);
  }
}
