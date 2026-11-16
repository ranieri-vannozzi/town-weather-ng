import { Pipe, PipeTransform } from '@angular/core';
import type { WmoWeatherCode } from '../../domain/weather';
import { WeatherCondition, weatherCondition } from './weather-condition';

@Pipe({ name: 'weatherCondition' })
export class WeatherConditionPipe implements PipeTransform {
  public transform(code: WmoWeatherCode | null): WeatherCondition {
    return weatherCondition(code);
  }
}
