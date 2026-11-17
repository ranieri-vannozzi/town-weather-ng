import { DOCUMENT, Injectable, inject } from '@angular/core';
import { Observable, filter, fromEvent, map } from 'rxjs';

// Private browsing, blocked cookies and a full quota make localStorage throw, even on access.
@Injectable({ providedIn: 'root' })
export class BrowserStorage {
  private readonly _window = inject(DOCUMENT).defaultView;

  public read(key: string): string | null {
    try {
      return this._window?.localStorage.getItem(key) ?? null;
    } catch {
      return null;
    }
  }

  public write(key: string, value: string): boolean {
    if (!this._window) {
      return false;
    }
    try {
      this._window.localStorage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  }

  // Fired only by the other tabs of the same origin, never by this tab's own writes.
  public changes(key: string): Observable<string | null> {
    return this._window
      ? fromEvent<StorageEvent>(this._window, 'storage').pipe(
          filter((event) => event.key === key || event.key === null),
          map(() => this.read(key)),
        )
      : new Observable<never>();
  }
}
