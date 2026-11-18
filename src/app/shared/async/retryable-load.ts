import { Signal, computed } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Observable, Subject, map, startWith, switchMap } from 'rxjs';
import { LOADING_STATE, LoadState } from './load-state';

export interface RetryableLoad<T> {
  readonly state: Signal<LoadState<T>>;
  readonly retrying: Signal<boolean>;
  readonly retry: () => void;
}

// Call it in an injection context: the subscription ends with the component that creates it.
export function retryableLoad<S, T>(
  source: Signal<S>,
  load: (value: S) => Observable<LoadState<T>>,
): RetryableLoad<T> {
  const retries = new Subject<void>();
  // Derived in the stream, so a new source value or a synchronous failure always ends the retry.
  const result = toSignal(
    toObservable(source).pipe(
      switchMap((value) =>
        retries.pipe(
          map(() => true),
          startWith(false),
          switchMap((retried) =>
            load(value).pipe(
              map((state) => ({ state, retrying: retried && state.status === 'loading' })),
            ),
          ),
        ),
      ),
    ),
    { initialValue: { state: LOADING_STATE, retrying: false } },
  );
  const retrying = computed(() => result().retrying);

  return {
    state: computed(() => result().state),
    retrying,
    retry: () => {
      if (!retrying()) {
        retries.next();
      }
    },
  };
}
