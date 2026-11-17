import { Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import type { Place } from '../domain/place';
import { BrowserStorage } from '../shared/storage/browser-storage';

const STORAGE_KEY = 'town-weather.favorites';
const OPTIONAL_TEXT = ['region', 'subregion', 'country', 'countryCode'] as const;

// The stored value may be edited by hand or come from an older version: keep only valid places.
function isPlace(value: unknown): value is Place {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const place = value as Record<keyof Place, unknown>;
  return (
    Number.isInteger(place.id) &&
    (place.id as number) > 0 &&
    typeof place.name === 'string' &&
    typeof place.latitude === 'number' &&
    typeof place.longitude === 'number' &&
    OPTIONAL_TEXT.every((key) => place[key] === undefined || typeof place[key] === 'string')
  );
}

function parseFavorites(json: string | null): readonly Place[] {
  try {
    const value: unknown = JSON.parse(json ?? '[]');
    // A bad population is display-only: drop it, not the whole favorite.
    const places = (Array.isArray(value) ? value.filter(isPlace) : []).map((place) =>
      typeof place.population === 'number' && place.population > 0
        ? place
        : { ...place, population: undefined },
    );
    return [...new Map(places.map((place) => [place.id, place])).values()];
  } catch {
    return [];
  }
}

@Injectable({ providedIn: 'root' })
export class FavoritesStore {
  public readonly favorites = computed(() => this._favorites());
  public readonly persistent = computed(() => this._persistent());

  private readonly _persistent = signal(true);
  private readonly _storage = inject(BrowserStorage);
  private readonly _favorites = signal(parseFavorites(this._storage.read(STORAGE_KEY)));
  private readonly _ids = computed(() => new Set(this._favorites().map((place) => place.id)));

  constructor() {
    // Another tab changed the favorites: adopt its list, or this tab would overwrite it.
    this._storage
      .changes(STORAGE_KEY)
      .pipe(takeUntilDestroyed())
      .subscribe((json) => this._favorites.set(parseFavorites(json)));
  }

  public isFavorite(id: number): boolean {
    return this._ids().has(id);
  }

  public toggle(place: Place): void {
    this._save(
      this.isFavorite(place.id)
        ? this._favorites().filter((favorite) => favorite.id !== place.id)
        : [...this._favorites(), place],
    );
  }

  public remove(id: number): void {
    this._save(this._favorites().filter((favorite) => favorite.id !== id));
  }

  private _save(favorites: readonly Place[]): void {
    this._favorites.set(favorites);
    this._persistent.set(this._storage.write(STORAGE_KEY, JSON.stringify(favorites)));
  }
}
