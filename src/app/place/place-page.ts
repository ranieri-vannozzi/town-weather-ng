import { Component, computed, effect, inject, input } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { Skeleton } from 'primeng/skeleton';
import { of } from 'rxjs';
import { GeocodingService } from '../api/geocoding/geocoding.service';
import { FavoriteToggle } from '../favorites/favorite-toggle';
import { APP_TITLE } from '../app-title';
import { EMPTY_STATE, toLoadState } from '../shared/async/load-state';
import { RetryButton } from '../shared/async/retry-button';
import { retryableLoad } from '../shared/async/retryable-load';
import { PlaceLocationPipe } from '../shared/place/place-location.pipe';
import { PlaceWeather } from '../weather/place-weather';

// Open-Meteo ids are positive Int32 values: anything else cannot be a place and needs no request.
function parsePlaceId(value: string): number | null {
  const id = Number(value);
  return /^[1-9]\d{0,9}$/.test(value) && id <= 2_147_483_647 ? id : null;
}

@Component({
  selector: 'app-place-page',
  imports: [FavoriteToggle, PlaceLocationPipe, PlaceWeather, RetryButton, Skeleton],
  templateUrl: './place-page.html',
})
export class PlacePage {
  public readonly id = input.required<string>();

  protected readonly load = retryableLoad(this.id, (value) => {
    const id = parsePlaceId(value);
    return id === null
      ? of(EMPTY_STATE)
      : this._geocoding.findById(id).pipe(toLoadState((place) => place === null));
  });
  // Compared by id, so an equal place never restarts the forecast request.
  protected readonly place = computed(
    () => {
      const state = this.load.state();
      return state.status === 'success' ? state.data : null;
    },
    { equal: (previous, current) => previous?.id === current?.id },
  );
  // One live region that is always in the DOM: a region inserted with its text is often not read.
  protected readonly announcement = computed(() => {
    const state = this.load.state();
    switch (state.status) {
      case 'success':
        return `Showing ${state.data?.name ?? ''}`;
      case 'empty':
        return 'Place not found';
      case 'error':
        return 'The place could not be loaded';
      default:
        return 'Loading the place...';
    }
  });

  private readonly _title = inject(Title);
  private readonly _geocoding = inject(GeocodingService);

  constructor() {
    // The route has no static title, so this effect is its only writer while the page is shown.
    effect(() => {
      const state = this.load.state();
      if (state.status === 'success' && state.data) {
        this._title.setTitle(`${state.data.name} | ${APP_TITLE}`);
      } else {
        this._title.setTitle(
          state.status === 'empty' ? `Place not found | ${APP_TITLE}` : APP_TITLE,
        );
      }
    });
  }
}
