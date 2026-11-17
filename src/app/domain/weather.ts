export type Celsius = number;
export type KilometresPerHour = number;
export type Percent = number;
export type WmoWeatherCode = number;
// yyyy-mm-dd in the place's time zone. DatePipe reads it as a local calendar date, so it must
// get no timezone argument: one would move the date to the previous or the next day.
export type LocalDate = string;

// Open-Meteo returns null for a variable its models have no data for.
export interface CurrentWeather {
  readonly temperature: Celsius | null;
  readonly apparentTemperature: Celsius | null;
  readonly humidity: Percent | null;
  readonly windSpeed: KilometresPerHour | null;
  readonly weatherCode: WmoWeatherCode | null;
}

export interface DailyForecast {
  readonly date: LocalDate;
  readonly minTemperature: Celsius | null;
  readonly maxTemperature: Celsius | null;
  readonly weatherCode: WmoWeatherCode | null;
}

export interface Forecast {
  readonly current: CurrentWeather;
  readonly daily: readonly DailyForecast[];
}
