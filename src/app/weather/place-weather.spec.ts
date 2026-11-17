import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Observable, Subject, of, throwError } from 'rxjs';
import { ForecastService } from '../api/forecast/forecast.service';
import type { Coordinates } from '../domain/place';
import type { Forecast } from '../domain/weather';
import { PlaceWeather } from './place-weather';

const FIRENZE: Coordinates = { latitude: 43.78, longitude: 11.25 };

const FORECAST: Forecast = {
  current: {
    temperature: 18,
    apparentTemperature: 17,
    humidity: 60,
    windSpeed: 9,
    weatherCode: 2,
  },
  daily: [{ date: '2026-11-17', minTemperature: 9, maxTemperature: 19, weatherCode: 2 }],
};

describe('PlaceWeather', () => {
  let fixture: ComponentFixture<PlaceWeather>;
  let getForecast: ReturnType<typeof vi.fn<(place: Coordinates) => Observable<Forecast>>>;

  async function render(coordinates: Coordinates): Promise<HTMLElement> {
    fixture.componentRef.setInput('coordinates', coordinates);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  function announcement(element: HTMLElement): string {
    return element.querySelector('[role="status"]')?.textContent.trim() ?? '';
  }

  beforeEach(() => {
    getForecast = vi.fn(() => of(FORECAST));
    TestBed.configureTestingModule({
      providers: [{ provide: ForecastService, useValue: { getForecast } }],
    });
    fixture = TestBed.createComponent(PlaceWeather);
  });

  it('should show the current weather at the given coordinates', async () => {
    const element = await render(FIRENZE);

    expect(getForecast).toHaveBeenCalledExactlyOnceWith(FIRENZE);
    expect(element.textContent).toContain('Partly cloudy');
    expect(element.querySelectorAll('app-daily-forecast li')).toHaveLength(1);
    expect(announcement(element)).toBe('Weather loaded');
  });

  it('should announce that the weather is loading', async () => {
    getForecast.mockReturnValue(new Subject<Forecast>());

    const element = await render(FIRENZE);

    expect(announcement(element)).toBe('Loading the weather...');
  });

  it('should announce a failed forecast', async () => {
    getForecast.mockReturnValue(throwError(() => new Error('offline')));

    const element = await render(FIRENZE);

    expect(announcement(element)).toBe('The weather could not be loaded');
    expect(element.textContent).not.toContain('Current weather');
  });

  it('should load the forecast again when the coordinates change', async () => {
    await render(FIRENZE);

    await render({ latitude: 41.89, longitude: 12.51 });

    expect(getForecast).toHaveBeenLastCalledWith({ latitude: 41.89, longitude: 12.51 });
  });
});
