import { Component, computed, inject, output, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { InputText } from 'primeng/inputtext';
import { GeocodingService } from '../api/geocoding/geocoding.service';
import { WEATHER_CONFIG } from '../config/weather-config';
import type { Place } from '../domain/place';
import { IDLE_STATE } from '../shared/async/load-state';
import { PlaceLocationPipe } from '../shared/place/place-location.pipe';
import { searchPlaces } from './search-places';

@Component({
  selector: 'app-location-search',
  imports: [InputText, PlaceLocationPipe],
  templateUrl: './location-search.html',
})
export class LocationSearch {
  public readonly placeSelected = output<Place>();

  protected readonly query = signal('');
  protected readonly expanded = signal(false);
  protected readonly state = toSignal(
    searchPlaces(toObservable(this.query), inject(GeocodingService), inject(WEATHER_CONFIG)),
    { initialValue: IDLE_STATE },
  );
  protected readonly places = computed(() => {
    const state = this.state();
    return state.status === 'success' ? state.data : [];
  });
  protected readonly listOpen = computed(() => this.expanded() && this.places().length > 0);
  protected readonly status = computed(() => {
    const state = this.state();
    switch (state.status) {
      case 'loading':
        return { text: 'Searching...', visible: true };
      case 'success':
        return {
          text: `${state.data.length} ${state.data.length === 1 ? 'place' : 'places'} found`,
          visible: false,
        };
      case 'empty':
        return { text: 'No places found', visible: true };
      case 'error':
        return { text: 'The search is unavailable right now. Please try again.', visible: true };
      default:
        return { text: '', visible: false };
    }
  });

  protected onInput(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
    this.expanded.set(true);
  }

  // mousedown, not click: cancelling it keeps the focus in the input until the place is chosen.
  protected select(event: MouseEvent, place: Place): void {
    event.preventDefault();
    if (event.button !== 0) {
      return;
    }
    this.placeSelected.emit(place);
    this.query.set('');
    this.expanded.set(false);
  }
}
