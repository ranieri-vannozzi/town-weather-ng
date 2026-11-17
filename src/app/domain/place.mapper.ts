import type { GeocodingResultDto } from '../api/geocoding/geocoding.dto';
import type { Place } from './place';

export function toPlace(dto: GeocodingResultDto): Place {
  return {
    id: dto.id,
    name: dto.name,
    latitude: dto.latitude,
    longitude: dto.longitude,
    region: dto.admin1,
    subregion: dto.admin2,
    country: dto.country,
    countryCode: dto.country_code,
  };
}
