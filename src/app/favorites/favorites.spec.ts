import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type { Place } from '../domain/place';
import { FavoriteList } from './favorite-list';
import { FavoriteToggle } from './favorite-toggle';
import { FavoritesStore } from './favorites-store';

const ROMA: Place = {
  id: 3169070,
  name: 'Roma',
  latitude: 41.89,
  longitude: 12.51,
  region: 'Lazio',
  country: 'Italia',
};

describe('favorites UI', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  it('should toggle a place and expose the pressed state', async () => {
    const fixture = TestBed.createComponent(FavoriteToggle);
    fixture.componentRef.setInput('place', ROMA);
    await fixture.whenStable();
    const button = (fixture.nativeElement as HTMLElement).querySelector('button');

    expect(button?.getAttribute('aria-pressed')).toBe('false');

    button?.click();
    await fixture.whenStable();

    expect(button?.getAttribute('aria-pressed')).toBe('true');
    expect(TestBed.inject(FavoritesStore).isFavorite(ROMA.id)).toBe(true);
  });

  it('should list the favorites with a link to each place', async () => {
    TestBed.inject(FavoritesStore).toggle(ROMA);
    const fixture = TestBed.createComponent(FavoriteList);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('a')?.getAttribute('href')).toBe('/places/3169070');
    expect(element.textContent).toContain('Lazio, Italia');
  });

  it('should keep the focus in the section after removing a favorite', async () => {
    TestBed.inject(FavoritesStore).toggle(ROMA);
    const fixture = TestBed.createComponent(FavoriteList);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;

    element
      .querySelector<HTMLButtonElement>('button[aria-label="Remove Roma from favorites"]')
      ?.click();
    await fixture.whenStable();

    expect(element.querySelector('li')).toBeNull();
    expect(element.textContent).toContain('No favorites yet');
    expect(document.activeElement).toBe(element.querySelector('h2'));
    expect(element.querySelector('[role="status"]')?.textContent).toBe(
      'Roma removed from favorites',
    );
  });
});
