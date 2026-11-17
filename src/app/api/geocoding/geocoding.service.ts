import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of, throwError } from 'rxjs';
import { WEATHER_CONFIG } from '../../config/weather-config';
import type { Place } from '../../domain/place';
import { toPlace } from '../../domain/place.mapper';
import type { GeocodingResultDto, GeocodingSearchResponseDto } from './geocoding.dto';

@Injectable({ providedIn: 'root' })
export class GeocodingService {
  private readonly _http = inject(HttpClient);
  private readonly _config = inject(WEATHER_CONFIG);

  public search(name: string): Observable<readonly Place[]> {
    return this._http
      .get<GeocodingSearchResponseDto>(`${this._config.geocodingApiUrl}/search`, {
        params: {
          name,
          count: this._config.searchResultsLimit,
          language: this._config.language,
          format: 'json',
        },
      })
      .pipe(map((response) => (response.results ?? []).map((dto) => toPlace(dto))));
  }

  // Open-Meteo answers an unknown id with HTTP 400, not 404; callers pass only valid Int32 ids.
  public findById(id: number): Observable<Place | null> {
    return this._http
      .get<GeocodingResultDto>(`${this._config.geocodingApiUrl}/get`, {
        params: { id, language: this._config.language, format: 'json' },
      })
      .pipe(
        map((dto) => toPlace(dto)),
        catchError((error: unknown) =>
          error instanceof HttpErrorResponse && error.status === 400
            ? of(null)
            : throwError(() => error),
        ),
      );
  }
}
