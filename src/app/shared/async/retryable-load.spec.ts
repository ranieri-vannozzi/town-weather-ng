import { WritableSignal, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Subject, throwError } from 'rxjs';
import { toLoadState } from './load-state';
import { RetryableLoad, retryableLoad } from './retryable-load';

describe('retryableLoad', () => {
  let id: WritableSignal<number>;
  let requests: { id: number; response: Subject<string> }[];
  let load: RetryableLoad<string>;

  beforeEach(() => {
    id = signal(1);
    requests = [];
    load = TestBed.runInInjectionContext(() =>
      retryableLoad(id, (value) => {
        const response = new Subject<string>();
        requests.push({ id: value, response });
        return response.pipe(toLoadState());
      }),
    );
    TestBed.tick();
  });

  it('should load the source value and load again when it changes', () => {
    requests[0]?.response.next('Firenze');
    expect(load.state()).toEqual({ status: 'success', data: 'Firenze' });

    id.set(2);
    TestBed.tick();

    expect(requests.map((request) => request.id)).toEqual([1, 2]);
    expect(requests[0]?.response.observed).toBe(false);
    expect(load.state()).toEqual({ status: 'loading' });
  });

  it('should stay retrying until the retried load settles', () => {
    requests[0]?.response.error(new Error('offline'));
    expect(load.state().status).toBe('error');

    load.retry();
    expect(load.state()).toEqual({ status: 'loading' });
    expect(load.retrying()).toBe(true);

    requests[1]?.response.next('Firenze');
    expect(load.state().status).toBe('success');
    expect(load.retrying()).toBe(false);
  });

  it('should ignore a retry while the previous one is running', () => {
    requests[0]?.response.error(new Error('offline'));

    load.retry();
    load.retry();

    expect(requests).toHaveLength(2);
  });

  it('should not report a first load as a retry', () => {
    expect(load.state()).toEqual({ status: 'loading' });
    expect(load.retrying()).toBe(false);
  });

  it('should end the retry when the source changes before the retried load settles', () => {
    requests[0]?.response.error(new Error('offline'));
    load.retry();

    id.set(2);
    TestBed.tick();

    expect(load.state()).toEqual({ status: 'loading' });
    expect(load.retrying()).toBe(false);
  });

  it('should accept a new retry after a retried load fails synchronously', () => {
    const failing = TestBed.runInInjectionContext(() =>
      retryableLoad(signal(1), () => throwError(() => new Error('offline')).pipe(toLoadState())),
    );
    TestBed.tick();

    failing.retry();

    expect(failing.state().status).toBe('error');
    expect(failing.retrying()).toBe(false);
  });
});
