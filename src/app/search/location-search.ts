import { Component, computed, inject, output, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { InputText } from 'primeng/inputtext';
import { GeocodingService } from '../api/geocoding/geocoding.service';
import { WEATHER_CONFIG } from '../config/weather-config';
import type { Place } from '../domain/place';
import { IDLE_STATE } from '../shared/async/load-state';
import { ListboxNavigation } from '../shared/a11y/listbox-navigation.directive';
import { PlaceLocationPipe } from '../shared/place/place-location.pipe';
import { PopulationPipe } from '../shared/place/population.pipe';
import { searchPlaces } from './search-places';

@Component({
  selector: 'app-location-search',
  imports: [InputText, ListboxNavigation, PlaceLocationPipe, PopulationPipe],
  templateUrl: './location-search.html',
})
export class LocationSearch {
  public readonly placeSelected = output<Place>();

  protected readonly query = signal('');
  protected readonly state = toSignal(
    searchPlaces(toObservable(this.query), inject(GeocodingService), inject(WEATHER_CONFIG)),
    { initialValue: IDLE_STATE },
  );
  protected readonly expanded = signal(false);
  protected readonly places = computed(() => {
    const state = this.state();
    return state.status === 'success' ? state.data : [];
  });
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
  // The results of the last search outlive a cleared input until the debounce elapses.
  protected readonly listOpen = computed(
    () =>
      this.expanded() &&
      this.query().trim().length >= this._minQueryLength &&
      this.places().length > 0,
  );

  private readonly _minQueryLength = inject(WEATHER_CONFIG).minQueryLength;

  protected onInput(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
    this.expanded.set(true);
  }

  protected choose(index: number): void {
    const place = this.places()[index];
    if (place) {
      this.placeSelected.emit(place);
      this.query.set('');
      this.expanded.set(false);
    }
  }

  // mousedown, not click: cancelling it keeps the focus in the input until the place is chosen.
  protected onOptionMousedown(event: MouseEvent, index: number): void {
    event.preventDefault();
    if (event.button === 0) {
      this.choose(index);
    }
  }
}
