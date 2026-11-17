import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Observable, of, throwError } from 'rxjs';
import { GeocodingService } from '../api/geocoding/geocoding.service';
import { WEATHER_CONFIG } from '../config/weather-config';
import type { Place } from '../domain/place';
import { LocationSearch } from './location-search';

const ROMA: Place = {
  id: 3169070,
  name: 'Roma',
  latitude: 41.89,
  longitude: 12.51,
  country: 'Italia',
};

describe('LocationSearch', () => {
  let fixture: ComponentFixture<LocationSearch>;
  let search: ReturnType<typeof vi.fn<(query: string) => Observable<readonly Place[]>>>;

  function element(): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  async function type(text: string): Promise<void> {
    const input = element().querySelector('input');
    if (!input) {
      throw new Error('The search input is missing');
    }
    input.value = text;
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    // The debounce is 0 here (its timing is covered by the searchPlaces marble tests).
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();
  }

  beforeEach(async () => {
    Element.prototype.scrollIntoView = vi.fn();
    search = vi.fn(() => of([ROMA]));
    TestBed.configureTestingModule({
      imports: [LocationSearch],
      providers: [
        { provide: GeocodingService, useValue: { search } },
        { provide: WEATHER_CONFIG, useValue: { searchDebounceMs: 0, minQueryLength: 2 } },
      ],
    });
    fixture = TestBed.createComponent(LocationSearch);
    await fixture.whenStable();
  });

  it('should list the places matching the typed text', async () => {
    await type('Roma');

    expect(search).toHaveBeenCalledExactlyOnceWith('Roma');
    expect(element().querySelector('input')?.getAttribute('aria-expanded')).toBe('true');
    expect(element().querySelector('[role="option"]')?.textContent).toContain('Roma');
    expect(element().querySelector('[role="status"]')?.textContent).toContain('1 place found');
  });

  function subtitle(): string {
    const text = element().querySelector('[role="option"] .text-sm')?.textContent ?? '';
    return text.replace(/\s+/g, ' ').trim();
  }

  it('should show the population to tell places with the same name apart', async () => {
    search.mockReturnValue(of([{ ...ROMA, population: 2318895 }]));

    await type('Roma');

    expect(subtitle()).toBe('Italia · 2.3M people');
  });

  it('should show only the areas when the population is unknown', async () => {
    await type('Roma');

    expect(subtitle()).toBe('Italia');
  });

  it('should not start with a separator when the place has no area to show', async () => {
    search.mockReturnValue(of([{ ...ROMA, country: undefined, population: 2318895 }]));

    await type('Roma');

    expect(subtitle()).toBe('2.3M people');
  });

  it('should emit the chosen place and reset the search', async () => {
    const chosen: Place[] = [];
    fixture.componentInstance.placeSelected.subscribe((place) => chosen.push(place));
    await type('Roma');

    element()
      .querySelector('[role="option"]')
      ?.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
    await fixture.whenStable();

    expect(chosen).toEqual([ROMA]);
    expect(element().querySelector('input')?.value).toBe('');
    expect(element().querySelector('input')?.getAttribute('aria-expanded')).toBe('false');
  });

  it('should choose a place with the keyboard', async () => {
    const chosen: Place[] = [];
    fixture.componentInstance.placeSelected.subscribe((place) => chosen.push(place));
    await type('Roma');
    const input = element().querySelector('input');

    input?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    await fixture.whenStable();
    expect(input?.getAttribute('aria-activedescendant')).toBe('location-search-option-0');
    expect(element().querySelector('[role="option"]')?.getAttribute('aria-selected')).toBe('true');

    input?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    await fixture.whenStable();
    expect(chosen).toEqual([ROMA]);
  });

  it('should not reopen the previous results once a place is chosen', async () => {
    await type('Roma');
    const input = element().querySelector('input');
    input?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    input?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    await fixture.whenStable();

    input?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    await fixture.whenStable();

    expect(input?.getAttribute('aria-expanded')).toBe('false');
  });

  it('should close the list with Escape', async () => {
    await type('Roma');
    const input = element().querySelector('input');

    input?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await fixture.whenStable();

    expect(input?.getAttribute('aria-expanded')).toBe('false');
  });

  it('should ignore a right click on a place', async () => {
    const chosen: Place[] = [];
    fixture.componentInstance.placeSelected.subscribe((place) => chosen.push(place));
    await type('Roma');

    element()
      .querySelector('[role="option"]')
      ?.dispatchEvent(new MouseEvent('mousedown', { button: 2, bubbles: true, cancelable: true }));

    expect(chosen).toEqual([]);
  });

  it('should announce when nothing matches', async () => {
    search.mockReturnValue(of([]));

    await type('zzqxw');

    expect(element().querySelector('[role="status"]')?.textContent).toContain('No places found');
  });

  it('should announce a failed search', async () => {
    search.mockReturnValue(throwError(() => new Error('offline')));

    await type('Roma');

    expect(element().querySelector('[role="status"]')?.textContent).toContain('unavailable');
  });
});
