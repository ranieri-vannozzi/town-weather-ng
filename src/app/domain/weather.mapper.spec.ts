import type { ForecastResponseDto } from '../api/forecast/forecast.dto';
import { toForecast } from './weather.mapper';

const RESPONSE: ForecastResponseDto = {
  current: {
    temperature_2m: 16.5,
    apparent_temperature: 15,
    relative_humidity_2m: 64,
    wind_speed_10m: 10.3,
    weather_code: 3,
  },
  daily: {
    time: ['2026-11-17', '2026-11-18'],
    weather_code: [80, 3],
    temperature_2m_max: [18.6, 19.6],
    temperature_2m_min: [13, 15.3],
  },
};

describe('toForecast', () => {
  it('should map the current weather', () => {
    expect(toForecast(RESPONSE).current).toEqual({
      temperature: 16.5,
      apparentTemperature: 15,
      humidity: 64,
      windSpeed: 10.3,
      weatherCode: 3,
    });
  });

  it('should join the daily arrays into one forecast per day', () => {
    expect(toForecast(RESPONSE).daily).toEqual([
      { date: '2026-11-17', minTemperature: 13, maxTemperature: 18.6, weatherCode: 80 },
      { date: '2026-11-18', minTemperature: 15.3, maxTemperature: 19.6, weatherCode: 3 },
    ]);
  });

  it('should keep the values a model has no data for as null', () => {
    const forecast = toForecast({
      current: {
        temperature_2m: null,
        apparent_temperature: null,
        relative_humidity_2m: null,
        wind_speed_10m: null,
        weather_code: null,
      },
      daily: { ...RESPONSE.daily, weather_code: [null, 3], temperature_2m_min: [13, null] },
    });

    expect(Object.values(forecast.current)).toEqual([null, null, null, null, null]);
    expect(forecast.daily[0]?.weatherCode).toBeNull();
    expect(forecast.daily[1]?.minTemperature).toBeNull();
  });

  it('should keep zero readings, which are not missing data', () => {
    const forecast = toForecast({
      current: { ...RESPONSE.current, temperature_2m: 0, wind_speed_10m: 0 },
      daily: { ...RESPONSE.daily, weather_code: [0, 0], temperature_2m_min: [0, -2] },
    });

    expect(forecast.current).toEqual(expect.objectContaining({ temperature: 0, windSpeed: 0 }));
    expect(forecast.daily[0]).toEqual(
      expect.objectContaining({ minTemperature: 0, weatherCode: 0 }),
    );
  });

  it('should return no days when the daily arrays are empty', () => {
    const empty = { time: [], weather_code: [], temperature_2m_max: [], temperature_2m_min: [] };

    expect(toForecast({ ...RESPONSE, daily: empty }).daily).toEqual([]);
  });
});
