import { Component, ElementRef, viewChild } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LocationSearch } from './search/location-search';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, LocationSearch],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  host: { class: 'flex min-h-dvh flex-col' },
})
export class App {
  private readonly _main = viewChild.required<ElementRef<HTMLElement>>('main');

  // With <base href="/">, following "#main-content" would navigate to "/" and reload the app.
  protected skipToMain(event: Event): void {
    event.preventDefault();
    this._main().nativeElement.focus();
  }
}
