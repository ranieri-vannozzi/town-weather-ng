import { TestBed } from '@angular/core/testing';
import { BrowserStorage } from './browser-storage';

describe('BrowserStorage', () => {
  let storage: BrowserStorage;

  beforeEach(() => {
    localStorage.clear();
    storage = TestBed.inject(BrowserStorage);
  });

  afterEach(() => vi.restoreAllMocks());

  it('should write and read a value', () => {
    expect(storage.write('key', 'value')).toBe(true);
    expect(storage.read('key')).toBe('value');
  });

  it('should read nothing when the storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Blocked', 'SecurityError');
    });

    expect(storage.read('key')).toBeNull();
  });

  it('should report a write that the browser refuses', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Full', 'QuotaExceededError');
    });

    expect(storage.write('key', 'value')).toBe(false);
  });

  it('should report the value written by another tab', () => {
    const values: (string | null)[] = [];
    const subscription = storage.changes('key').subscribe((value) => values.push(value));
    localStorage.setItem('key', 'from another tab');

    window.dispatchEvent(new StorageEvent('storage', { key: 'other' }));
    window.dispatchEvent(new StorageEvent('storage', { key: 'key' }));

    expect(values).toEqual(['from another tab']);
    subscription.unsubscribe();
  });
});
