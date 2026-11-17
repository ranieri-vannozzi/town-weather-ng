import { Component, computed, inject, input } from '@angular/core';
import { ButtonDirective, ButtonLabel } from 'primeng/button';
import type { Place } from '../domain/place';
import { FavoritesStore } from './favorites-store';

@Component({
  selector: 'app-favorite-toggle',
  imports: [ButtonDirective, ButtonLabel],
  template: `
    <button
      pButton
      type="button"
      [outlined]="!pressed()"
      [attr.aria-pressed]="pressed()"
      (click)="store.toggle(place())"
    >
      <span aria-hidden="true">{{ pressed() ? '★' : '☆' }}</span>
      <span pButtonLabel>Favorite</span>
    </button>
  `,
})
export class FavoriteToggle {
  public readonly place = input.required<Place>();

  protected readonly store = inject(FavoritesStore);
  protected readonly pressed = computed(() => this.store.isFavorite(this.place().id));
}
