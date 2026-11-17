import { Pipe, PipeTransform } from '@angular/core';
import type { Place } from '../../domain/place';

@Pipe({ name: 'placeLocation' })
export class PlaceLocationPipe implements PipeTransform {
  public transform(place: Place): string {
    const areas = [place.region, place.country].filter((area) => !!area && area !== place.name);
    return [...new Set(areas)].join(', ');
  }
}
