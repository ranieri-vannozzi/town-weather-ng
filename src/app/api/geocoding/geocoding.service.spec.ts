import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { WEATHER_CONFIG, WeatherConfig } from '../../config/weather-config';
import type { GeocodingResultDto } from './geocoding.dto';
import { GeocodingService } from './geocoding.service';

const FIRENZE: GeocodingResultDto = {
  id: 3176959,
  name: 'Firenze',
  latitude: 43.77925,
  longitude: 11.24626,
  admin1: 'Toscana',
  country: 'Italia',
  country_code: 'IT',
};

describe('GeocodingService', () => {
  let service: GeocodingService;
  let http: HttpTestingController;
  let config: WeatherConfig;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: LOCALE_ID, useValue: 'it-IT' },
      ],
    });
    service = TestBed.inject(GeocodingService);
    http = TestBed.inject(HttpTestingController);
    config = TestBed.inject(WEATHER_CONFIG);
  });

  afterEach(() => http.verify());

  describe('search', () => {
    it('should query by name in the app language with the configured limit', async () => {
      const places = firstValueFrom(service.search('Firenze'));

      const request = http.expectOne((req) => req.url === `${config.geocodingApiUrl}/search`);
      expect(request.request.params.get('name')).toBe('Firenze');
      expect(request.request.params.get('count')).toBe(String(config.searchResultsLimit));
      expect(request.request.params.get('format')).toBe('json');
      expect(request.request.params.get('language')).toBe('it');
      request.flush({ results: [FIRENZE] });

      expect(await places).toEqual([expect.objectContaining({ id: 3176959, region: 'Toscana' })]);
    });

    it('should return no places when the response has no results', async () => {
      const places = firstValueFrom(service.search('zzqxw'));

      http
        .expectOne((req) => req.url === `${config.geocodingApiUrl}/search`)
        .flush({ generationtime_ms: 0.1 });

      expect(await places).toEqual([]);
    });
  });

  describe('findById', () => {
    it('should look up a place by its id', async () => {
      const place = firstValueFrom(service.findById(3176959));

      const request = http.expectOne((req) => req.url === `${config.geocodingApiUrl}/get`);
      expect(request.request.params.get('id')).toBe('3176959');
      expect(request.request.params.get('language')).toBe('it');
      request.flush(FIRENZE);

      expect(await place).toEqual(expect.objectContaining({ id: 3176959, name: 'Firenze' }));
    });

    it('should find no place when the id is unknown', async () => {
      const place = firstValueFrom(service.findById(1));

      http
        .expectOne((req) => req.url === `${config.geocodingApiUrl}/get`)
        .flush(
          { error: true, reason: 'Location ID not found.' },
          { status: 400, statusText: 'Bad Request' },
        );

      expect(await place).toBeNull();
    });

    it('should fail with the HTTP error on any other failure', async () => {
      const place = firstValueFrom(service.findById(3176959));

      http
        .expectOne((req) => req.url === `${config.geocodingApiUrl}/get`)
        .flush(null, { status: 503, statusText: 'Service Unavailable' });

      await expect(place).rejects.toBeInstanceOf(HttpErrorResponse);
    });
  });
});
