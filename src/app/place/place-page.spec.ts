import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Observable, Subject, of, throwError } from 'rxjs';
import { ForecastService } from '../api/forecast/forecast.service';
import { GeocodingService } from '../api/geocoding/geocoding.service';
import { routeInputBinding, routes } from '../app.routes';
import type { Coordinates, Place } from '../domain/place';
import type { Forecast } from '../domain/weather';

const FIRENZE: Place = {
  id: 3176959,
  name: 'Firenze',
  latitude: 43.78,
  longitude: 11.25,
  region: 'Toscana',
  country: 'Italia',
};

const FORECAST: Forecast = {
  current: {
    temperature: 18,
    apparentTemperature: 17,
    humidity: 60,
    windSpeed: 9,
    weatherCode: 2,
  },
  daily: [],
};

describe('PlacePage', () => {
  let getForecast: ReturnType<typeof vi.fn<(place: Coordinates) => Observable<Forecast>>>;
  let findById: ReturnType<typeof vi.fn<(id: number) => Observable<Place | null>>>;
  let harness: RouterTestingHarness;

  function text(): string {
    return harness.routeNativeElement?.textContent ?? '';
  }

  beforeEach(async () => {
    findById = vi.fn(() => of(FIRENZE));
    getForecast = vi.fn(() => of(FORECAST));
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes, routeInputBinding),
        { provide: GeocodingService, useValue: { findById } },
        { provide: ForecastService, useValue: { getForecast } },
      ],
    });
    harness = await RouterTestingHarness.create();
  });

  it('should restore the place from the id in the URL', async () => {
    await harness.navigateByUrl('/places/3176959');

    expect(findById).toHaveBeenCalledExactlyOnceWith(3176959);
    expect(harness.routeNativeElement?.querySelector('h2')?.textContent).toBe('Firenze');
    expect(text()).toContain('Toscana, Italia');
    expect(TestBed.inject(Title).getTitle()).toBe('Firenze | Town Weather');
  });

  it('should show the current weather of the place', async () => {
    await harness.navigateByUrl('/places/3176959');

    expect(getForecast).toHaveBeenCalledExactlyOnceWith(FIRENZE);
    expect(text()).toContain('Current weather');
    expect(text()).toContain('Partly cloudy');
  });

  it('should not ask for a forecast when there is no place', async () => {
    findById.mockReturnValue(of(null));

    await harness.navigateByUrl('/places/1');

    expect(getForecast).not.toHaveBeenCalled();
  });

  it('should announce the loading of the place', async () => {
    findById.mockReturnValue(new Subject<Place | null>());

    await harness.navigateByUrl('/places/3176959');

    expect(harness.routeNativeElement?.querySelector('[role="status"]')?.textContent).toContain(
      'Loading the place',
    );
    expect(TestBed.inject(Title).getTitle()).toBe('Town Weather');
  });

  it('should load the new place when the id changes', async () => {
    await harness.navigateByUrl('/places/3176959');
    findById.mockReturnValue(of({ ...FIRENZE, id: 3169070, name: 'Roma' }));

    await harness.navigateByUrl('/places/3169070');

    expect(findById).toHaveBeenLastCalledWith(3169070);
    expect(harness.routeNativeElement?.querySelector('h2')?.textContent).toBe('Roma');
  });

  it('should report an unknown place', async () => {
    findById.mockReturnValue(of(null));

    await harness.navigateByUrl('/places/1');

    expect(text()).toContain('Place not found');
    expect(TestBed.inject(Title).getTitle()).toBe('Place not found | Town Weather');
  });

  it.each(['abc', '0', '2147483648', '3176959.5'])(
    'should report the malformed id %s without asking the API',
    async (id) => {
      await harness.navigateByUrl(`/places/${id}`);

      expect(findById).not.toHaveBeenCalled();
      expect(text()).toContain('Place not found');
    },
  );

  it('should keep the not found title across two malformed ids', async () => {
    await harness.navigateByUrl('/places/abc');
    await harness.navigateByUrl('/places/xyz');

    expect(TestBed.inject(Title).getTitle()).toBe('Place not found | Town Weather');
  });

  it('should ignore an id in the query string', async () => {
    await harness.navigateByUrl('/places/3176959?id=1');

    expect(findById).toHaveBeenCalledExactlyOnceWith(3176959);
  });

  it('should tell a failed lookup apart from an unknown place', async () => {
    findById.mockReturnValue(throwError(() => new Error('offline')));

    await harness.navigateByUrl('/places/3176959');

    expect(harness.routeNativeElement?.querySelector('[role="status"]')?.textContent).toContain(
      'could not be loaded',
    );
    expect(text()).not.toContain('Place not found');
  });

  it('should keep the focused retry button on screen while the place loads again', async () => {
    const retried = new Subject<Place | null>();
    findById
      .mockReturnValueOnce(throwError(() => new Error('offline')))
      .mockReturnValueOnce(retried);
    await harness.navigateByUrl('/places/3176959');
    const button = harness.routeNativeElement?.querySelector<HTMLButtonElement>('p-button button');
    button?.focus();

    button?.click();
    await harness.fixture.whenStable();

    expect(findById).toHaveBeenNthCalledWith(2, 3176959);
    expect(button?.isConnected).toBe(true);
    expect(document.activeElement).toBe(button);
    expect(button?.textContent).toContain('Trying again');

    retried.next(FIRENZE);
    await harness.fixture.whenStable();

    expect(harness.routeNativeElement?.querySelector('h2')?.textContent).toBe('Firenze');
  });

  it('should show placeholders while the place loads', async () => {
    findById.mockReturnValue(new Subject<Place | null>());

    await harness.navigateByUrl('/places/3176959');

    expect(harness.routeNativeElement?.querySelector('p-skeleton')).not.toBeNull();
  });

  it('should send unknown paths to the home page', async () => {
    await harness.navigateByUrl('/nowhere');

    expect(TestBed.inject(Router).url).toBe('/');
    expect(text()).toContain('Search for a city');
  });
});
