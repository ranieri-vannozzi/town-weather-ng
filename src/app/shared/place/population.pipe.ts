import { LOCALE_ID, Pipe, PipeTransform, inject } from '@angular/core';

@Pipe({ name: 'population' })
export class PopulationPipe implements PipeTransform {
  private readonly _locale = inject(LOCALE_ID);
  private readonly _format = new Intl.NumberFormat(this._locale, {
    notation: 'compact',
    maximumFractionDigits: 1,
  });

  // The noun keeps "2.3M" from reading as an unexplained number.
  public transform(population: number): string {
    return `${this._format.format(population)} ${population === 1 ? 'person' : 'people'}`;
  }
}
