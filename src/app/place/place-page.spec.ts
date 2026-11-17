import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Observable, Subject, of, throwError } from 'rxjs';
import { GeocodingService } from '../api/geocoding/geocoding.service';
import { routeInputBinding, routes } from '../app.routes';
import type { Place } from '../domain/place';

const FIRENZE: Place = {
  id: 3176959,
  name: 'Firenze',
  latitude: 43.78,
  longitude: 11.25,
  region: 'Toscana',
  country: 'Italia',
};

describe('PlacePage', () => {
  let findById: ReturnType<typeof vi.fn<(id: number) => Observable<Place | null>>>;
  let harness: RouterTestingHarness;

  function text(): string {
    return harness.routeNativeElement?.textContent ?? '';
  }

  beforeEach(async () => {
    findById = vi.fn(() => of(FIRENZE));
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes, routeInputBinding),
        { provide: GeocodingService, useValue: { findById } },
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

  it('should send unknown paths to the home page', async () => {
    await harness.navigateByUrl('/nowhere');

    expect(TestBed.inject(Router).url).toBe('/');
    expect(text()).toContain('Search for a city');
  });
});
