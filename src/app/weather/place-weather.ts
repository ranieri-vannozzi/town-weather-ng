import { Component, computed, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { switchMap } from 'rxjs';
import { ForecastService } from '../api/forecast/forecast.service';
import type { Coordinates } from '../domain/place';
import { LOADING_STATE, toLoadState } from '../shared/async/load-state';
import { CurrentWeather } from './current-weather';
import { DailyForecast } from './daily-forecast';

@Component({
  selector: 'app-place-weather',
  imports: [CurrentWeather, DailyForecast],
  templateUrl: './place-weather.html',
})
export class PlaceWeather {
  public readonly coordinates = input.required<Coordinates>();

  protected readonly state = toSignal(
    toObservable(this.coordinates).pipe(
      switchMap((coordinates) => this._forecast.getForecast(coordinates).pipe(toLoadState())),
    ),
    { initialValue: LOADING_STATE },
  );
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

  private readonly _forecast = inject(ForecastService);
}
