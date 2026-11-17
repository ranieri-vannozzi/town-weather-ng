export interface GeocodingResultDto {
  readonly id: number;
  readonly name: string;
  readonly latitude: number;
  readonly longitude: number;
  readonly admin1?: string;
  readonly admin2?: string;
  readonly country?: string;
  readonly country_code?: string;
}

// Open-Meteo omits `results` when nothing matches.
export interface GeocodingSearchResponseDto {
  readonly results?: readonly GeocodingResultDto[];
}
