import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { WEATHER_CONFIG, WeatherConfig } from '../../config/weather-config';
import type { ForecastResponseDto } from './forecast.dto';
import { ForecastService } from './forecast.service';

const FIRENZE = { latitude: 43.77925, longitude: 11.24626 };

const RESPONSE: ForecastResponseDto = {
  current: {
    temperature_2m: 16.5,
    apparent_temperature: 15,
    relative_humidity_2m: 64,
    wind_speed_10m: 10.3,
    weather_code: 3,
  },
  daily: {
    time: ['2026-11-17'],
    weather_code: [80],
    temperature_2m_max: [18.6],
    temperature_2m_min: [13],
  },
};

describe('ForecastService', () => {
  let service: ForecastService;
  let http: HttpTestingController;
  let config: WeatherConfig;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ForecastService);
    http = TestBed.inject(HttpTestingController);
    config = TestBed.inject(WEATHER_CONFIG);
  });

  afterEach(() => http.verify());

  it('should request the forecast of the coordinates in metric units and local time', async () => {
    const forecast = firstValueFrom(service.getForecast(FIRENZE));

    const request = http.expectOne((req) => req.url === `${config.forecastApiUrl}/forecast`);
    const params = request.request.params;
    expect(params.get('latitude')).toBe('43.77925');
    expect(params.get('longitude')).toBe('11.24626');
    expect(params.get('forecast_days')).toBe(String(config.forecastDays));
    expect(params.get('temperature_unit')).toBe('celsius');
    expect(params.get('wind_speed_unit')).toBe('kmh');
    expect(params.get('timezone')).toBe('auto');
    request.flush(RESPONSE);

    expect((await forecast).current.temperature).toBe(16.5);
  });

  it('should ask for every variable the mapper reads', () => {
    service.getForecast(FIRENZE).subscribe();

    const params = http.expectOne(() => true).request.params;
    expect(params.get('current')?.split(',')).toEqual(
      expect.arrayContaining(Object.keys(RESPONSE.current)),
    );
    expect(params.get('daily')?.split(',')).toEqual(
      expect.arrayContaining(Object.keys(RESPONSE.daily).filter((key) => key !== 'time')),
    );
  });

  it('should fail with the HTTP error when the API rejects the request', async () => {
    const forecast = firstValueFrom(service.getForecast({ latitude: 999, longitude: 0 }));

    http
      .expectOne(() => true)
      .flush(
        { error: true, reason: 'Latitude must be in range of -90 to 90°.' },
        { status: 400, statusText: 'Bad Request' },
      );

    await expect(forecast).rejects.toBeInstanceOf(HttpErrorResponse);
  });
});
