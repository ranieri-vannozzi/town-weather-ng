import { ComponentFixture, TestBed } from '@angular/core/testing';
import type { DailyForecast as DailyForecastModel } from '../domain/weather';
import { DailyForecast } from './daily-forecast';

const DAYS: readonly DailyForecastModel[] = [
  { date: '2026-11-17', minTemperature: 8.2, maxTemperature: 16.4, weatherCode: 0 },
  { date: '2026-11-18', minTemperature: 9, maxTemperature: 14.6, weatherCode: 61 },
  { date: '2026-11-19', minTemperature: null, maxTemperature: null, weatherCode: null },
];

describe('DailyForecast', () => {
  let fixture: ComponentFixture<DailyForecast>;
  let items: HTMLLIElement[];

  // What a screen reader gets: the text outside aria-hidden subtrees.
  function spoken(item: Element): string {
    const clone = item.cloneNode(true) as Element;
    clone.querySelectorAll('[aria-hidden="true"]').forEach((hidden) => hidden.remove());
    return clone.textContent.replace(/[ \n]+/g, ' ').trim();
  }

  beforeEach(async () => {
    fixture = TestBed.createComponent(DailyForecast);
    fixture.componentRef.setInput('days', DAYS);
    await fixture.whenStable();
    items = [...(fixture.nativeElement as HTMLElement).querySelectorAll('li')];
  });

  it('should list one item per day in order', () => {
    expect(items).toHaveLength(3);
    expect(items[1]?.querySelector('[aria-hidden="true"]')?.textContent.trim()).toBe('Wed 18 Nov');
    expect(items[1]?.textContent).toContain('Slight rain');
  });

  it('should call the first day today', () => {
    expect(items[0]?.textContent).toContain('Today');
  });

  it('should read each day as a sentence to screen readers', () => {
    expect(spoken(items[0] as Element)).toBe(
      'Today, Tuesday 17 November: Clear sky, high 16\u00a0°C, low 8\u00a0°C',
    );
  });

  it.each(['Pacific/Pago_Pago', 'Pacific/Kiritimati'])(
    'should keep the calendar date of the place in the browser time zone %s',
    async (timeZone) => {
      vi.stubEnv('TZ', timeZone);
      fixture = TestBed.createComponent(DailyForecast);
      fixture.componentRef.setInput('days', DAYS);
      await fixture.whenStable();
      vi.unstubAllEnvs();

      const second = (fixture.nativeElement as HTMLElement).querySelectorAll('li')[1];
      expect(second?.querySelector('[aria-hidden="true"]')?.textContent.trim()).toBe('Wed 18 Nov');
    },
  );

  it('should say missing temperatures are not available', () => {
    expect(spoken(items[2] as Element)).toBe(
      'Thursday 19 November: Not available, high not available, low not available',
    );
  });
});
