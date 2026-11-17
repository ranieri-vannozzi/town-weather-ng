import { Observable } from 'rxjs';
import { TestScheduler } from 'rxjs/testing';
import type { Place } from '../domain/place';
import { EMPTY_STATE, IDLE_STATE, LOADING_STATE, LoadState } from '../shared/async/load-state';
import { searchPlaces } from './search-places';

const ROMA: Place = { id: 3169070, name: 'Roma', latitude: 41.89, longitude: 12.51 };
const OPTIONS = { searchDebounceMs: 3, minQueryLength: 2 };

const idle = IDLE_STATE;
const loading = LOADING_STATE;
const empty = EMPTY_STATE;
const found: LoadState<readonly Place[]> = { status: 'success', data: [ROMA] };

describe('searchPlaces', () => {
  let scheduler: TestScheduler;

  beforeEach(() => {
    scheduler = new TestScheduler((actual, expected) => expect(actual).toEqual(expected));
  });

  it('should search only once the user stops typing', () => {
    scheduler.run(({ cold, hot, expectObservable }) => {
      const queries = hot('-a-b-c------', { a: 'R', b: 'Ro', c: 'Rom' });
      const search = vi.fn(() => cold('--r|', { r: [ROMA] }));

      expectObservable(searchPlaces(queries, { search }, OPTIONS)).toBe('--------l-s-', {
        l: loading,
        s: found,
      });
      scheduler.flush();
      expect(search).toHaveBeenCalledExactlyOnceWith('Rom');
    });
  });

  it('should not search again for the same trimmed query', () => {
    scheduler.run(({ cold, hot, expectObservable }) => {
      const queries = hot('-a-----b-----', { a: 'Roma', b: ' Roma ' });
      const search = vi.fn(() => cold('-r|', { r: [ROMA] }));

      expectObservable(searchPlaces(queries, { search }, OPTIONS)).toBe('----ls-------', {
        l: loading,
        s: found,
      });
      scheduler.flush();
      expect(search).toHaveBeenCalledTimes(1);
    });
  });

  it('should go back to idle without a request when the query is too short', () => {
    scheduler.run(({ hot, expectObservable }) => {
      const queries = hot('-a------', { a: ' R ' });
      const search = vi.fn<(query: string) => Observable<readonly Place[]>>();

      expectObservable(searchPlaces(queries, { search }, OPTIONS)).toBe('----i---', { i: idle });
      scheduler.flush();
      expect(search).not.toHaveBeenCalled();
    });
  });

  it('should drop the answer of a query the user has moved on from', () => {
    scheduler.run(({ cold, hot, expectObservable }) => {
      const queries = hot('-a----b------', { a: 'Rom', b: 'Roma' });
      const answers: Record<string, Observable<readonly Place[]>> = {
        Rom: cold('--------x|', { x: [] }),
        Roma: cold('-r|', { r: [ROMA] }),
      };
      const search = (query: string): Observable<readonly Place[]> => answers[query] ?? cold('|');

      expectObservable(searchPlaces(queries, { search }, OPTIONS)).toBe('----l----ls--', {
        l: loading,
        s: found,
      });
    });
  });

  it('should report no matches as empty', () => {
    scheduler.run(({ cold, hot, expectObservable }) => {
      const queries = hot('-a-------', { a: 'zzqxw' });

      expectObservable(
        searchPlaces(queries, { search: () => cold('-x|', { x: [] }) }, OPTIONS),
      ).toBe('----le---', { l: loading, e: empty });
    });
  });

  it('should keep searching after a failed request', () => {
    scheduler.run(({ cold, hot, expectObservable }) => {
      const failure = new Error('offline');
      const queries = hot('-a-----b-------', { a: 'Rom', b: 'Roma' });
      const search = (query: string): Observable<readonly Place[]> =>
        query === 'Rom' ? cold('-#', undefined, failure) : cold('-r|', { r: [ROMA] });

      expectObservable(searchPlaces(queries, { search }, OPTIONS)).toBe('----lx----ls---', {
        l: loading,
        x: { status: 'error', error: failure },
        s: found,
      });
    });
  });

  it('should search the same query again after a failure', () => {
    scheduler.run(({ cold, hot, expectObservable }) => {
      const failure = new Error('offline');
      const queries = hot('-a-----b-------', { a: 'Roma', b: 'Roma ' });
      const search = vi
        .fn<(query: string) => Observable<readonly Place[]>>()
        .mockReturnValueOnce(cold('-#', undefined, failure))
        .mockReturnValueOnce(cold('-r|', { r: [ROMA] }));

      expectObservable(searchPlaces(queries, { search }, OPTIONS)).toBe('----lx----ls---', {
        l: loading,
        x: { status: 'error', error: failure },
        s: found,
      });
    });
  });
});
