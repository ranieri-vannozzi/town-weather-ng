import { Observable, OperatorFunction, catchError, map, of, startWith, switchMap } from 'rxjs';

export type LoadState<T> =
  | { readonly status: 'idle' }
  | { readonly status: 'loading' }
  | { readonly status: 'success'; readonly data: T }
  | { readonly status: 'empty' }
  | { readonly status: 'error'; readonly error: unknown };

export const IDLE_STATE: LoadState<never> = { status: 'idle' };
export const LOADING_STATE: LoadState<never> = { status: 'loading' };
export const EMPTY_STATE: LoadState<never> = { status: 'empty' };

// Errors become a state instead of an error notification, so an outer switchMap survives them.
export function toLoadState<T>(
  isEmpty: (data: T) => boolean = () => false,
): OperatorFunction<T, LoadState<T>> {
  return (source) =>
    source.pipe(
      map((data): LoadState<T> => (isEmpty(data) ? EMPTY_STATE : { status: 'success', data })),
      startWith(LOADING_STATE),
      catchError((error: unknown) => of<LoadState<T>>({ status: 'error', error })),
    );
}

// Loads once, then again on every retry; a retry cancels a load that is still running.
export function loadWithRetries<T>(
  retries: Observable<unknown>,
  load: () => Observable<LoadState<T>>,
): Observable<LoadState<T>> {
  return retries.pipe(startWith(undefined), switchMap(load));
}
