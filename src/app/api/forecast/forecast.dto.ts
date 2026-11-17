export interface CurrentWeatherDto {
  readonly temperature_2m: number | null;
  readonly apparent_temperature: number | null;
  readonly relative_humidity_2m: number | null;
  readonly wind_speed_10m: number | null;
  readonly weather_code: number | null;
}

// Parallel arrays: index i of every variable belongs to the day at time[i].
export interface DailyForecastDto {
  readonly time: readonly string[];
  readonly weather_code: readonly (number | null)[];
  readonly temperature_2m_max: readonly (number | null)[];
  readonly temperature_2m_min: readonly (number | null)[];
}

export interface ForecastResponseDto {
  readonly current: CurrentWeatherDto;
  readonly daily: DailyForecastDto;
}
