import { Component, computed, input } from '@angular/core';
import { MISSING_MEASURE } from './format-measure';

// A lone dash is read as "dash" or skipped, so screen readers get words instead.
@Component({
  selector: 'app-measure',
  template: `
    @if (missing()) {
      <span aria-hidden="true">{{ value() }}</span><span class="sr-only">not available</span>
    } @else {
      {{ value() }}
    }
  `,
})
export class Measure {
  public readonly value = input.required<string>();

  protected readonly missing = computed(() => this.value() === MISSING_MEASURE);
}
