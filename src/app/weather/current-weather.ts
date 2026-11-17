import { Component, input } from '@angular/core';
import type { CurrentWeather as CurrentWeatherModel } from '../domain/weather';
import { HumidityPipe } from '../shared/units/humidity.pipe';
import { Measure } from '../shared/units/measure';
import { TemperaturePipe } from '../shared/units/temperature.pipe';
import { WindSpeedPipe } from '../shared/units/wind-speed.pipe';
import { WeatherConditionPipe } from '../shared/weather/weather-condition.pipe';

@Component({
  selector: 'app-current-weather',
  imports: [HumidityPipe, Measure, TemperaturePipe, WeatherConditionPipe, WindSpeedPipe],
  templateUrl: './current-weather.html',
})
export class CurrentWeather {
  public readonly weather = input.required<CurrentWeatherModel>();
}
