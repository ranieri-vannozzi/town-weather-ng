import {
  Observable,
  debounceTime,
  defer,
  distinctUntilChanged,
  map,
  of,
  switchMap,
  tap,
} from 'rxjs';
import type { GeocodingService } from '../api/geocoding/geocoding.service';
import type { WeatherConfig } from '../config/weather-config';
import type { Place } from '../domain/place';
import { IDLE_STATE, LoadState, toLoadState } from '../shared/async/load-state';

export function searchPlaces(
  queries: Observable<string>,
  geocoding: Pick<GeocodingService, 'search'>,
  { searchDebounceMs, minQueryLength }: Pick<WeatherConfig, 'searchDebounceMs' | 'minQueryLength'>,
): Observable<LoadState<readonly Place[]>> {
  return defer(() => {
    let lastFailed = false;
    return queries.pipe(
      map((query) => query.trim()),
      debounceTime(searchDebounceMs),
      // After a failure the same query must go through again, or the user could never retry it.
      distinctUntilChanged((previous, current) => !lastFailed && previous === current),
      switchMap((query) =>
        query.length < minQueryLength
          ? of(IDLE_STATE)
          : geocoding.search(query).pipe(toLoadState((places) => places.length === 0)),
      ),
      tap((state) => (lastFailed = state.status === 'error')),
    );
  });
}
