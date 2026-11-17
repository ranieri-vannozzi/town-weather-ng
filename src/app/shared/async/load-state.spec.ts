import { Observable, Subject, firstValueFrom, of, switchMap, throwError, toArray } from 'rxjs';
import { LoadState, loadWithRetries, toLoadState } from './load-state';

function states<T>(source: Observable<LoadState<T>>): Promise<LoadState<T>[]> {
  return firstValueFrom(source.pipe(toArray()));
}

describe('toLoadState', () => {
  it('should emit loading and then the data', async () => {
    expect(await states(of(['Firenze']).pipe(toLoadState()))).toEqual([
      { status: 'loading' },
      { status: 'success', data: ['Firenze'] },
    ]);
  });

  it('should emit empty when the data matches the empty predicate', async () => {
    const result = await states(of([]).pipe(toLoadState((places) => places.length === 0)));

    expect(result).toEqual([{ status: 'loading' }, { status: 'empty' }]);
  });

  it('should turn an error into the error state and complete', async () => {
    const failure = new Error('offline');

    expect(await states(throwError(() => failure).pipe(toLoadState()))).toEqual([
      { status: 'loading' },
      { status: 'error', error: failure },
    ]);
  });

  it('should emit loading before the source answers', () => {
    const response = new Subject<number>();
    const emitted: LoadState<number>[] = [];
    const subscription = response.pipe(toLoadState()).subscribe((state) => emitted.push(state));

    expect(emitted).toEqual([{ status: 'loading' }]);

    response.next(21);
    expect(emitted.at(-1)).toEqual({ status: 'success', data: 21 });
    subscription.unsubscribe();
  });

  it('should turn an error after some data into the error state', () => {
    const response = new Subject<number>();
    const emitted: LoadState<number>[] = [];
    const failure = new Error('stream dropped');
    const subscription = response.pipe(toLoadState()).subscribe((state) => emitted.push(state));

    response.next(1);
    response.next(2);
    response.error(failure);

    expect(emitted).toEqual([
      { status: 'loading' },
      { status: 'success', data: 1 },
      { status: 'success', data: 2 },
      { status: 'error', error: failure },
    ]);
    subscription.unsubscribe();
  });

  it('should keep an outer stream alive after a failed request', () => {
    const queries = new Subject<string>();
    const emitted: LoadState<string>[] = [];
    const subscription = queries
      .pipe(
        switchMap((query) =>
          (query === 'fail' ? throwError(() => new Error(query)) : of(query)).pipe(toLoadState()),
        ),
      )
      .subscribe((state) => emitted.push(state));

    queries.next('fail');
    queries.next('Roma');

    expect(emitted.map((state) => state.status)).toEqual([
      'loading',
      'error',
      'loading',
      'success',
    ]);
    subscription.unsubscribe();
  });
});

describe('loadWithRetries', () => {
  it('should load once and then again on every retry', () => {
    const retries = new Subject<void>();
    const load = vi.fn(() => of<LoadState<number>>({ status: 'success', data: 21 }));
    const subscription = loadWithRetries(retries, load).subscribe();

    retries.next();
    retries.next();

    expect(load).toHaveBeenCalledTimes(3);
    subscription.unsubscribe();
  });

  it('should cancel a running load when the user retries', () => {
    const retries = new Subject<void>();
    const pending = new Subject<LoadState<number>>();
    const load = vi.fn(() => pending);
    const subscription = loadWithRetries(retries, load).subscribe();

    retries.next();

    expect(pending.observed).toBe(true);
    expect(load).toHaveBeenCalledTimes(2);
    subscription.unsubscribe();
    expect(pending.observed).toBe(false);
  });
});
