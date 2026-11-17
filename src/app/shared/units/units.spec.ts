import { TestBed } from '@angular/core/testing';
import { MISSING_MEASURE, formatMeasure } from './format-measure';
import { HumidityPipe } from './humidity.pipe';
import { TemperaturePipe } from './temperature.pipe';
import { WindSpeedPipe } from './wind-speed.pipe';

const NBSP = '\u00a0';

describe('formatMeasure', () => {
  it('should round the value and append the unit', () => {
    expect(formatMeasure(16.5, '°C', 'en-US')).toBe(`17${NBSP}°C`);
  });

  it('should keep negative values', () => {
    expect(formatMeasure(-3.6, '°C', 'en-US')).toBe(`-4${NBSP}°C`);
  });

  it('should round halves away from zero on both sides', () => {
    expect(formatMeasure(2.5, '°C', 'en-US')).toBe(`3${NBSP}°C`);
    expect(formatMeasure(-2.5, '°C', 'en-US')).toBe(`-3${NBSP}°C`);
  });

  it('should never render a negative zero', () => {
    expect(formatMeasure(-0.4, '°C', 'en-US')).toBe(`0${NBSP}°C`);
  });

  it('should group thousands in the given locale', () => {
    expect(formatMeasure(1234, 'km/h', 'en-US')).toBe(`1,234${NBSP}km/h`);
  });

  it('should render a dash when the API has no data', () => {
    expect(formatMeasure(null, '°C', 'en-US')).toBe(MISSING_MEASURE);
  });

  it('should render a dash rather than a made-up reading for a non-finite value', () => {
    expect(formatMeasure(Number.NaN, '°C', 'en-US')).toBe(MISSING_MEASURE);
  });
});

describe('unit pipes', () => {
  it('should format a temperature in degrees Celsius', () => {
    const pipe = TestBed.runInInjectionContext(() => new TemperaturePipe());

    expect(pipe.transform(21.2)).toBe(`21${NBSP}°C`);
    expect(pipe.transform(null)).toBe(MISSING_MEASURE);
  });

  it('should format a wind speed in kilometres per hour', () => {
    const pipe = TestBed.runInInjectionContext(() => new WindSpeedPipe());

    expect(pipe.transform(10.3)).toBe(`10${NBSP}km/h`);
    expect(pipe.transform(null)).toBe(MISSING_MEASURE);
  });

  it('should format a relative humidity in percent', () => {
    const pipe = TestBed.runInInjectionContext(() => new HumidityPipe());

    expect(pipe.transform(64.6)).toBe(`65${NBSP}%`);
    expect(pipe.transform(null)).toBe(MISSING_MEASURE);
  });
});
