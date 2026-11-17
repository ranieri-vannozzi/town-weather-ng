import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonDirective } from 'primeng/button';
import type { Place } from '../domain/place';
import { PlaceLocationPipe } from '../shared/place/place-location.pipe';
import { FavoritesStore } from './favorites-store';

@Component({
  selector: 'app-favorite-list',
  imports: [ButtonDirective, PlaceLocationPipe, RouterLink],
  templateUrl: './favorite-list.html',
})
export class FavoriteList {
  protected readonly store = inject(FavoritesStore);
  protected readonly announcement = signal('');

  private readonly _heading = viewChild.required<ElementRef<HTMLElement>>('heading');

  // The removed button takes the focus with it: the heading keeps the user in the section.
  protected remove(place: Place): void {
    this.store.remove(place.id);
    this.announcement.set(`${place.name} removed from favorites`);
    this._heading().nativeElement.focus();
  }
}
