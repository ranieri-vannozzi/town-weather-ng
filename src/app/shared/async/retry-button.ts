import { Component, input, output } from '@angular/core';
import { Button } from 'primeng/button';

@Component({
  selector: 'app-retry-button',
  imports: [Button],
  template: `
    <p-button
      [label]="retrying() ? 'Trying again...' : 'Try again'"
      [outlined]="true"
      (onClick)="retry.emit()"
    />
  `,
})
export class RetryButton {
  public readonly retry = output();
  public readonly retrying = input.required<boolean>();
}
