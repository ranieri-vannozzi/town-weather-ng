import { DatePipe } from '@angular/common';
import { Component, input } from '@angular/core';
import type { DailyForecast as DailyForecastModel } from '../domain/weather';
import { Measure } from '../shared/units/measure';
import { TemperaturePipe } from '../shared/units/temperature.pipe';
import { WeatherConditionPipe } from '../shared/weather/weather-condition.pipe';

@Component({
  selector: 'app-daily-forecast',
  imports: [DatePipe, Measure, TemperaturePipe, WeatherConditionPipe],
  templateUrl: './daily-forecast.html',
})
export class DailyForecast {
  public readonly days = input.required<readonly DailyForecastModel[]>();
}
