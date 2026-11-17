import type { GeocodingResultDto } from '../api/geocoding/geocoding.dto';
import { toPlace } from './place.mapper';

describe('toPlace', () => {
  it('should map the administrative areas and the country', () => {
    const dto: GeocodingResultDto = {
      id: 3176959,
      name: 'Firenze',
      latitude: 43.77925,
      longitude: 11.24626,
      admin1: 'Toscana',
      admin2: 'Provincia di Firenze',
      country: 'Italia',
      country_code: 'IT',
    };

    expect(toPlace(dto)).toEqual({
      id: 3176959,
      name: 'Firenze',
      latitude: 43.77925,
      longitude: 11.24626,
      region: 'Toscana',
      subregion: 'Provincia di Firenze',
      country: 'Italia',
      countryCode: 'IT',
    });
  });

  it('should leave out the areas a result does not have', () => {
    const place = toPlace({ id: 1, name: 'Atlantis', latitude: 0, longitude: 0 });

    expect(place.region).toBeUndefined();
    expect(place.country).toBeUndefined();
  });

  it('should treat the empty areas sent by the API as missing', () => {
    const berlin = toPlace({
      id: 2950159,
      name: 'Berlin',
      latitude: 52.52,
      longitude: 13.41,
      admin1: 'Berlin',
      admin2: '',
      country: ' ',
      country_code: '',
    });

    expect(berlin.region).toBe('Berlin');
    expect(berlin.subregion).toBeUndefined();
    expect(berlin.country).toBeUndefined();
    expect(berlin.countryCode).toBeUndefined();
  });

  it('should trim the name and the areas', () => {
    const berlin = toPlace({
      id: 2950159,
      name: 'Berlin ',
      latitude: 52.52,
      longitude: 13.41,
      admin1: ' Berlin ',
      country: 'Deutschland ',
    });

    expect(berlin.name).toBe('Berlin');
    expect(berlin.region).toBe('Berlin');
    expect(berlin.country).toBe('Deutschland');
  });

  it('should keep a known population and drop a missing one', () => {
    const base = { id: 1, name: 'Paris', latitude: 48.85, longitude: 2.35 };

    expect(toPlace({ ...base, population: 2138551 }).population).toBe(2138551);
    expect(toPlace({ ...base, population: 0 }).population).toBeUndefined();
    expect(toPlace(base).population).toBeUndefined();
  });
});
