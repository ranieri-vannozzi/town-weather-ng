import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PopulationPipe } from './population.pipe';

describe('PopulationPipe', () => {
  let pipe: PopulationPipe;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [{ provide: LOCALE_ID, useValue: 'en-US' }] });
    pipe = TestBed.runInInjectionContext(() => new PopulationPipe());
  });

  it('should abbreviate large populations', () => {
    expect(pipe.transform(2138551)).toBe('2.1M people');
    expect(pipe.transform(24782)).toBe('24.8K people');
  });

  it('should leave small populations as they are', () => {
    expect(pipe.transform(146)).toBe('146 people');
  });

  it('should use the singular for one person', () => {
    expect(pipe.transform(1)).toBe('1 person');
  });
});
