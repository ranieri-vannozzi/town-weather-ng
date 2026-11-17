import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { WEATHER_CONFIG } from '../../config/weather-config';
import type { Coordinates } from '../../domain/place';
import type { Forecast } from '../../domain/weather';
import { toForecast } from '../../domain/weather.mapper';
import type { CurrentWeatherDto, DailyForecastDto, ForecastResponseDto } from './forecast.dto';

// Records, not arrays: a DTO field missing from the request fails to compile.
const CURRENT_VARIABLES: Record<keyof CurrentWeatherDto, true> = {
  temperature_2m: true,
  apparent_temperature: true,
  relative_humidity_2m: true,
  wind_speed_10m: true,
  weather_code: true,
};

const DAILY_VARIABLES: Record<Exclude<keyof DailyForecastDto, 'time'>, true> = {
  weather_code: true,
  temperature_2m_max: true,
  temperature_2m_min: true,
};

@Injectable({ providedIn: 'root' })
export class ForecastService {
  private readonly _http = inject(HttpClient);
  private readonly _config = inject(WEATHER_CONFIG);

  public getForecast({ latitude, longitude }: Coordinates): Observable<Forecast> {
    return this._http
      .get<ForecastResponseDto>(`${this._config.forecastApiUrl}/forecast`, {
        params: {
          latitude,
          longitude,
          current: Object.keys(CURRENT_VARIABLES).join(','),
          daily: Object.keys(DAILY_VARIABLES).join(','),
          // Daily dates in the place's time zone, not in UTC.
          timezone: 'auto',
          forecast_days: this._config.forecastDays,
          temperature_unit: 'celsius',
          wind_speed_unit: 'kmh',
        },
      })
      .pipe(map((dto) => toForecast(dto)));
  }
}
