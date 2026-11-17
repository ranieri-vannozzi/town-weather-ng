import { Component, computed, effect, inject, input, linkedSignal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { Button } from 'primeng/button';
import { Skeleton } from 'primeng/skeleton';
import { Subject, of, switchMap } from 'rxjs';
import { GeocodingService } from '../api/geocoding/geocoding.service';
import { FavoriteToggle } from '../favorites/favorite-toggle';
import { APP_TITLE } from '../app-title';
import {
  EMPTY_STATE,
  LOADING_STATE,
  loadWithRetries,
  toLoadState,
} from '../shared/async/load-state';
import { PlaceLocationPipe } from '../shared/place/place-location.pipe';
import { PlaceWeather } from '../weather/place-weather';

// Open-Meteo ids are positive Int32 values: anything else cannot be a place and needs no request.
function parsePlaceId(value: string): number | null {
  const id = Number(value);
  return /^[1-9]\d{0,9}$/.test(value) && id <= 2_147_483_647 ? id : null;
}

@Component({
  selector: 'app-place-page',
  imports: [Button, FavoriteToggle, PlaceLocationPipe, PlaceWeather, Skeleton],
  templateUrl: './place-page.html',
})
export class PlacePage {
  public readonly id = input.required<string>();

  protected readonly state = toSignal(
    toObservable(this.id).pipe(
      switchMap((value) => {
        const id = parsePlaceId(value);
        return id === null
          ? of(EMPTY_STATE)
          : loadWithRetries(this._retries, () =>
              this._geocoding.findById(id).pipe(toLoadState((place) => place === null)),
            );
      }),
    ),
    { initialValue: LOADING_STATE },
  );
  // Compared by id, so an equal place never restarts the forecast request.
  protected readonly place = computed(
    () => {
      const state = this.state();
      return state.status === 'success' ? state.data : null;
    },
    { equal: (previous, current) => previous?.id === current?.id },
  );
  // On while the retried request loads: the error and its focused button stay on screen.
  protected readonly retrying = linkedSignal<string, boolean>({
    source: () => this.state().status,
    computation: (status, previous) => status === 'loading' && (previous?.value ?? false),
  });
  // One live region that is always in the DOM: a region inserted with its text is often not read.
  protected readonly announcement = computed(() => {
    const state = this.state();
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
  private readonly _retries = new Subject<void>();
  private readonly _geocoding = inject(GeocodingService);

  constructor() {
    // The route has no static title, so this effect is its only writer while the page is shown.
    effect(() => {
      const state = this.state();
      if (state.status === 'success' && state.data) {
        this._title.setTitle(`${state.data.name} | ${APP_TITLE}`);
      } else {
        this._title.setTitle(
          state.status === 'empty' ? `Place not found | ${APP_TITLE}` : APP_TITLE,
        );
      }
    });
  }

  protected retry(): void {
    if (!this.retrying()) {
      this.retrying.set(true);
      this._retries.next();
    }
  }
}
