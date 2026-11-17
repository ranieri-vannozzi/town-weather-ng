import { Component, ElementRef, inject, viewChild } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import type { Place } from './domain/place';
import { LocationSearch } from './search/location-search';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, LocationSearch],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  host: { class: 'flex min-h-dvh flex-col' },
})
export class App {
  private readonly _router = inject(Router);
  private readonly _main = viewChild.required<ElementRef<HTMLElement>>('main');

  protected showPlace(place: Place): void {
    void this._router.navigate(['/places', place.id]);
  }

  // With <base href="/">, following "#main-content" would navigate to "/" and reload the app.
  protected skipToMain(event: Event): void {
    event.preventDefault();
    this._main().nativeElement.focus();
  }
}
