import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router, provideRouter } from '@angular/router';
import type { Place } from './domain/place';
import { LocationSearch } from './search/location-search';
import { App } from './app';

const FIRENZE: Place = { id: 3176959, name: 'Firenze', latitude: 43.78, longitude: 11.25 };

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render the application title', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('h1')?.textContent).toContain('Town Weather');
  });

  it('should move the focus to the main content without following the link', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    const click = new MouseEvent('click', { bubbles: true, cancelable: true });

    compiled.querySelector('a[href="#main-content"]')?.dispatchEvent(click);

    expect(click.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(compiled.querySelector('main'));
  });

  it('should open the route of the place chosen in the search', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const search = fixture.debugElement.query(By.directive(LocationSearch))
      .componentInstance as LocationSearch;

    search.placeSelected.emit(FIRENZE);

    expect(navigate).toHaveBeenCalledExactlyOnceWith(['/places', 3176959]);
  });
});
