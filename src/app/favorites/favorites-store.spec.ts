import { TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';
import type { Place } from '../domain/place';
import { BrowserStorage } from '../shared/storage/browser-storage';
import { FavoritesStore } from './favorites-store';

const KEY = 'town-weather.favorites';
const ROMA: Place = { id: 3169070, name: 'Roma', latitude: 41.89, longitude: 12.51 };
const LONDON: Place = { id: 2643743, name: 'London', latitude: 51.51, longitude: -0.13 };

describe('FavoritesStore', () => {
  let stored: Map<string, string>;
  let writable: boolean;
  let otherTabs: Subject<string | null>;

  function createStore(): FavoritesStore {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: BrowserStorage,
          useValue: {
            read: (key: string) => stored.get(key) ?? null,
            write: (key: string, value: string) => writable && stored.set(key, value).has(key),
            changes: () => otherTabs,
          },
        },
      ],
    });
    return TestBed.inject(FavoritesStore);
  }

  beforeEach(() => {
    stored = new Map();
    writable = true;
    otherTabs = new Subject();
  });

  it('should add a place and persist it', () => {
    const store = createStore();

    store.toggle(ROMA);

    expect(store.favorites()).toEqual([ROMA]);
    expect(store.isFavorite(ROMA.id)).toBe(true);
    expect(JSON.parse(stored.get(KEY) ?? '')).toEqual([ROMA]);
  });

  it('should remove a favorite when it is toggled again', () => {
    const store = createStore();
    store.toggle(ROMA);

    store.toggle(ROMA);

    expect(store.favorites()).toEqual([]);
    expect(stored.get(KEY)).toBe('[]');
  });

  it('should restore the favorites saved before a reload', () => {
    stored.set(KEY, JSON.stringify([ROMA, LONDON]));

    expect(createStore().favorites()).toEqual([ROMA, LONDON]);
  });

  it('should remove a favorite by id', () => {
    stored.set(KEY, JSON.stringify([ROMA, LONDON]));
    const store = createStore();

    store.remove(ROMA.id);

    expect(store.favorites()).toEqual([LONDON]);
  });

  it.each(['not json', '{"id":1}', 'null'])(
    'should start empty from the stored value %s',
    (value) => {
      stored.set(KEY, value);

      expect(createStore().favorites()).toEqual([]);
    },
  );

  it('should drop the stored entries that are not places', () => {
    stored.set(
      KEY,
      JSON.stringify([
        ROMA,
        { id: 'x', name: 'Broken' },
        { ...LONDON, id: -1 },
        { ...LONDON, region: {} },
        null,
        42,
      ]),
    );

    expect(createStore().favorites()).toEqual([ROMA]);
  });

  it('should drop only a bad population, not the favorite', () => {
    stored.set(
      KEY,
      JSON.stringify([
        { ...ROMA, population: '2.3M' },
        { ...LONDON, population: -5 },
      ]),
    );

    expect(createStore().favorites()).toEqual([ROMA, LONDON]);
  });

  it('should keep a place once when it is stored twice', () => {
    stored.set(KEY, JSON.stringify([ROMA, LONDON, ROMA]));

    expect(createStore().favorites()).toEqual([ROMA, LONDON]);
  });

  it('should adopt the favorites saved by another tab', () => {
    const store = createStore();
    store.toggle(ROMA);

    otherTabs.next(JSON.stringify([ROMA, LONDON]));

    expect(store.favorites()).toEqual([ROMA, LONDON]);
  });

  it('should tell when the favorites cannot be saved', () => {
    writable = false;
    const store = createStore();

    store.toggle(ROMA);

    expect(store.favorites()).toEqual([ROMA]);
    expect(store.persistent()).toBe(false);
  });
});
