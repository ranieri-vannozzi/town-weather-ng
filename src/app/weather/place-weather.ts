import { Component, computed, inject, input } from '@angular/core';
import { Skeleton } from 'primeng/skeleton';
import { ForecastService } from '../api/forecast/forecast.service';
import type { Coordinates } from '../domain/place';
import { toLoadState } from '../shared/async/load-state';
import { RetryButton } from '../shared/async/retry-button';
import { retryableLoad } from '../shared/async/retryable-load';
import { CurrentWeather } from './current-weather';
import { DailyForecast } from './daily-forecast';

@Component({
  selector: 'app-place-weather',
  imports: [CurrentWeather, DailyForecast, RetryButton, Skeleton],
  templateUrl: './place-weather.html',
})
export class PlaceWeather {
  public readonly coordinates = input.required<Coordinates>();

  protected readonly load = retryableLoad(this.coordinates, (coordinates) =>
    this._forecast.getForecast(coordinates).pipe(toLoadState()),
  );
  // One live region that is always in the DOM: a region inserted with its text is often not read.
  protected readonly announcement = computed(() => {
    switch (this.load.state().status) {
      case 'success':
        return 'Weather loaded';
      case 'empty':
        return 'No weather data for this place';
      case 'error':
        return 'The weather could not be loaded';
      default:
        return 'Loading the weather...';
    }
  });

  private readonly _forecast = inject(ForecastService);
}
