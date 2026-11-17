import { Component } from '@angular/core';
import { FavoriteList } from '../favorites/favorite-list';

@Component({
  selector: 'app-home-page',
  imports: [FavoriteList],
  template: `
    <p class="text-muted-color">
      Search for a city to see its current weather and the forecast for the next days.
    </p>
    <app-favorite-list class="mt-6 block" />
  `,
})
export class HomePage {}
