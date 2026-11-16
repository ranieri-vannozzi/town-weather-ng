import { InjectionToken, LOCALE_ID, inject } from '@angular/core';
import { environment } from '../../environments/environment';
import type { Environment } from '../../environments/environment.model';

export interface WeatherConfig extends Environment {
  readonly language: string;
  readonly searchDebounceMs: number;
  readonly minQueryLength: number;
  readonly searchResultsLimit: number;
  readonly forecastDays: number;
}

export const WEATHER_CONFIG = new InjectionToken<WeatherConfig>('WEATHER_CONFIG', {
  providedIn: 'root',
  factory: () =>
    Object.freeze({
      ...environment,
      language: inject(LOCALE_ID).split('-')[0],
      searchDebounceMs: 300,
      minQueryLength: 2,
      searchResultsLimit: 10,
      forecastDays: 7,
    }),
});
