export interface Coordinates {
  readonly latitude: number;
  readonly longitude: number;
}

export interface Place extends Coordinates {
  readonly id: number;
  readonly name: string;
  readonly region?: string;
  readonly subregion?: string;
  readonly country?: string;
  readonly countryCode?: string;
  readonly population?: number;
}
