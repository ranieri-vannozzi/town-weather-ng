import type { GeocodingResultDto } from '../api/geocoding/geocoding.dto';
import type { Place } from './place';

// Open-Meteo sends some missing areas as "" instead of leaving the field out; blank means missing.
function optionalText(value: string | undefined): string | undefined {
  const text = value?.trim();
  return text === '' ? undefined : text;
}

export function toPlace(dto: GeocodingResultDto): Place {
  return {
    id: dto.id,
    name: dto.name.trim(),
    latitude: dto.latitude,
    longitude: dto.longitude,
    region: optionalText(dto.admin1),
    subregion: optionalText(dto.admin2),
    country: optionalText(dto.country),
    countryCode: optionalText(dto.country_code),
  };
}
