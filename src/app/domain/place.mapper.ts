import type { GeocodingResultDto } from '../api/geocoding/geocoding.dto';
import type { Place } from './place';

// Open-Meteo sends some missing areas as "" instead of leaving the field out; blank means missing.
function optionalText(value: string | undefined): string | undefined {
  const text = value?.trim();
  return text === '' ? undefined : text;
}

// Small places come without a population, or with 0 meaning unknown.
function optionalPopulation(value: number | undefined): number | undefined {
  return value !== undefined && value > 0 ? value : undefined;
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
    population: optionalPopulation(dto.population),
  };
}
