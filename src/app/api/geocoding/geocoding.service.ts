import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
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

  // An unknown id is answered with HTTP 400, which reaches the caller as an HttpErrorResponse.
  public getById(id: number): Observable<Place> {
    return this._http
      .get<GeocodingResultDto>(`${this._config.geocodingApiUrl}/get`, {
        params: { id, language: this._config.language, format: 'json' },
      })
      .pipe(map((dto) => toPlace(dto)));
  }
}
