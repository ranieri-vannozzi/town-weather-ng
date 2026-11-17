import { ComponentFixture, TestBed } from '@angular/core/testing';
import type { CurrentWeather as CurrentWeatherModel } from '../domain/weather';
import { CurrentWeather } from './current-weather';

const SUNNY: CurrentWeatherModel = {
  temperature: 21.4,
  apparentTemperature: 20.6,
  humidity: 48,
  windSpeed: 11.2,
  weatherCode: 0,
};

describe('CurrentWeather', () => {
  let fixture: ComponentFixture<CurrentWeather>;

  async function render(weather: CurrentWeatherModel): Promise<HTMLElement> {
    fixture.componentRef.setInput('weather', weather);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  function reading(element: HTMLElement, label: string): Element | null {
    const terms = [...element.querySelectorAll('dt')];
    return terms.find((dt) => dt.textContent.trim() === label)?.nextElementSibling ?? null;
  }

  beforeEach(() => {
    fixture = TestBed.createComponent(CurrentWeather);
  });

  it('should show the current readings with their units', async () => {
    const element = await render(SUNNY);

    expect(element.textContent).toContain('21\u00a0°C');
    expect(element.textContent).toContain('Clear sky');
    expect(reading(element, 'Feels like')?.textContent.trim()).toBe('21\u00a0°C');
    expect(reading(element, 'Humidity')?.textContent.trim()).toBe('48\u00a0%');
    expect(reading(element, 'Wind')?.textContent.trim()).toBe('11\u00a0km/h');
  });

  it('should hide the condition icon from screen readers', async () => {
    const element = await render(SUNNY);

    expect(element.querySelector('[aria-hidden="true"]')?.textContent).toBe('☀️');
  });

  it('should say a missing reading is not available instead of reading a dash', async () => {
    const element = await render({ ...SUNNY, humidity: null });

    const humidity = reading(element, 'Humidity');

    expect(humidity?.querySelector('[aria-hidden="true"]')?.textContent).toBe('-');
    expect(humidity?.querySelector('.sr-only')?.textContent).toBe('not available');
  });
});
