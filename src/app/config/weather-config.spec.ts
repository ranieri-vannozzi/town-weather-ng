import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { WEATHER_CONFIG } from './weather-config';

describe('WEATHER_CONFIG', () => {
  it('should search location names in the language of the app locale', () => {
    TestBed.configureTestingModule({ providers: [{ provide: LOCALE_ID, useValue: 'it-IT' }] });

    expect(TestBed.inject(WEATHER_CONFIG).language).toBe('it');
  });

  it('should be immutable', () => {
    expect(Object.isFrozen(TestBed.inject(WEATHER_CONFIG))).toBe(true);
  });
});
