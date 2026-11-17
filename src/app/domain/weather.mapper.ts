import type {
  CurrentWeatherDto,
  DailyForecastDto,
  ForecastResponseDto,
} from '../api/forecast/forecast.dto';
import type { CurrentWeather, DailyForecast, Forecast } from './weather';

export function toForecast(dto: ForecastResponseDto): Forecast {
  return { current: toCurrentWeather(dto.current), daily: toDailyForecasts(dto.daily) };
}

function toCurrentWeather(dto: CurrentWeatherDto): CurrentWeather {
  return {
    temperature: dto.temperature_2m,
    apparentTemperature: dto.apparent_temperature,
    humidity: dto.relative_humidity_2m,
    windSpeed: dto.wind_speed_10m,
    weatherCode: dto.weather_code,
  };
}

function toDailyForecasts(dto: DailyForecastDto): DailyForecast[] {
  return dto.time.map((date, i) => ({
    date,
    minTemperature: dto.temperature_2m_min[i] ?? null,
    maxTemperature: dto.temperature_2m_max[i] ?? null,
    weatherCode: dto.weather_code[i] ?? null,
  }));
}
