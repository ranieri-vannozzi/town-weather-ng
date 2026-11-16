import type { Environment } from './environment.model';

// Open-Meteo's free endpoints are for non-commercial use only and rate limited. A commercial
// deployment needs the customer endpoints (https://open-meteo.com/en/pricing) behind a backend
// proxy that adds the `apikey`: the key must never ship in the bundle.
export const environment: Environment = {
  geocodingApiUrl: 'https://geocoding-api.open-meteo.com/v1',
  forecastApiUrl: 'https://api.open-meteo.com/v1',
};
