import { weatherCondition } from './weather-condition';
import { WeatherConditionPipe } from './weather-condition.pipe';

const DOCUMENTED_WMO_CODES = [
  0, 1, 2, 3, 45, 48, 51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 71, 73, 75, 77, 80, 81, 82, 85, 86,
  95, 96, 99,
];

describe('weatherCondition', () => {
  it('should describe a known WMO code', () => {
    expect(weatherCondition(63)).toEqual({ description: 'Moderate rain', icon: '🌧️' });
  });

  it.each(DOCUMENTED_WMO_CODES)('should describe the documented code %i', (code) => {
    expect(weatherCondition(code).description).not.toBe('Not available');
  });

  it('should fall back to an unknown condition for a code outside the WMO table', () => {
    expect(weatherCondition(42)).toEqual({ description: 'Not available', icon: '❔' });
  });

  it('should fall back to an unknown condition when the API has no data', () => {
    expect(weatherCondition(null).description).toBe('Not available');
  });
});

describe('WeatherConditionPipe', () => {
  it('should return the condition of a code', () => {
    expect(new WeatherConditionPipe().transform(0)).toEqual({
      description: 'Clear sky',
      icon: '☀️',
    });
  });
});
