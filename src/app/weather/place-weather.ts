import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Button } from 'primeng/button';
import { Skeleton } from 'primeng/skeleton';
import { Subject, switchMap } from 'rxjs';
import { ForecastService } from '../api/forecast/forecast.service';
import type { Coordinates } from '../domain/place';
import { LOADING_STATE, loadWithRetries, toLoadState } from '../shared/async/load-state';
import { CurrentWeather } from './current-weather';
import { DailyForecast } from './daily-forecast';

@Component({
  selector: 'app-place-weather',
  imports: [Button, CurrentWeather, DailyForecast, Skeleton],
  templateUrl: './place-weather.html',
})
export class PlaceWeather {
  public readonly coordinates = input.required<Coordinates>();

  protected readonly state = toSignal(
    toObservable(this.coordinates).pipe(
      switchMap((coordinates) =>
        loadWithRetries(this._retries, () =>
          this._forecast.getForecast(coordinates).pipe(toLoadState()),
        ),
      ),
    ),
    { initialValue: LOADING_STATE },
  );
  // On while the retried request loads: the error and its focused button stay on screen.
  protected readonly retrying = linkedSignal<string, boolean>({
    source: () => this.state().status,
    computation: (status, previous) => status === 'loading' && (previous?.value ?? false),
  });
  // One live region that is always in the DOM: a region inserted with its text is often not read.
  protected readonly announcement = computed(() => {
    switch (this.state().status) {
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

  private readonly _retries = new Subject<void>();
  private readonly _forecast = inject(ForecastService);

  protected retry(): void {
    if (!this.retrying()) {
      this.retrying.set(true);
      this._retries.next();
    }
  }
}
