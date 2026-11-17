import { Component, computed, input } from '@angular/core';
import { MISSING_MEASURE } from './format-measure';

// A lone dash is read as "dash" or skipped, so screen readers get words instead.
@Component({
  selector: 'app-measure',
  template: `<span [attr.aria-hidden]="missing() || null">{{ value() }}</span>
    @if (missing()) {
      <span class="sr-only">not available</span>
    }`,
})
export class Measure {
  public readonly value = input.required<string>();

  protected readonly missing = computed(() => this.value() === MISSING_MEASURE);
}
