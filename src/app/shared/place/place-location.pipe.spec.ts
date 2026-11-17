import type { Place } from '../../domain/place';
import { PlaceLocationPipe } from './place-location.pipe';

const FIRENZE: Place = { id: 3176959, name: 'Firenze', latitude: 43.78, longitude: 11.25 };

describe('PlaceLocationPipe', () => {
  const pipe = new PlaceLocationPipe();

  it('should join the region and the country', () => {
    expect(pipe.transform({ ...FIRENZE, region: 'Toscana', country: 'Italia' })).toBe(
      'Toscana, Italia',
    );
  });

  it('should skip the areas that only repeat the place name', () => {
    const singapore = { ...FIRENZE, name: 'Singapore', region: 'Singapore', country: 'Singapore' };

    expect(pipe.transform(singapore)).toBe('');
  });

  it('should list an area once when the region and the country match', () => {
    expect(pipe.transform({ ...FIRENZE, region: 'Monaco', country: 'Monaco' })).toBe('Monaco');
  });

  it('should be empty when the place has no areas', () => {
    expect(pipe.transform(FIRENZE)).toBe('');
  });
});
