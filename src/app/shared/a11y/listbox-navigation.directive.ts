import { DOCUMENT, Directive, computed, inject, input, linkedSignal, output } from '@angular/core';

// Combobox keyboard pattern (WAI-ARIA APG): the focus stays in the input and the active option
// is exposed through aria-activedescendant.
@Directive({
  selector: '[appListboxNavigation]',
  exportAs: 'appListboxNavigation',
  host: {
    '(keydown)': 'onKeydown($event)',
    '[attr.aria-activedescendant]': 'activeDescendant()',
  },
})
export class ListboxNavigation {
  public readonly dismissed = output();
  public readonly openRequested = output();
  public readonly optionChosen = output<number>();
  public readonly open = input.required<boolean>();
  public readonly optionCount = input.required<number>();
  public readonly optionIdPrefix = input.required<string>();
  public readonly activeIndex = computed(() => this._activeIndex());

  protected readonly activeDescendant = computed(() =>
    this.open() && this._activeIndex() >= 0 ? this.optionId(this._activeIndex()) : null,
  );

  private readonly _document = inject(DOCUMENT);
  private readonly _activeIndex = linkedSignal(() => {
    this.open();
    this.optionCount();
    return -1;
  });

  public optionId(index: number): string {
    return `${this.optionIdPrefix()}-${index}`;
  }

  public activate(index: number): void {
    this._activeIndex.set(index);
    this._document.getElementById(this.optionId(index))?.scrollIntoView({ block: 'nearest' });
  }

  protected onKeydown(event: KeyboardEvent): void {
    // Leave IME composition and modified keys (text selection, shortcuts) to the browser.
    if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
      return;
    }
    const count = this.optionCount();
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (!this.open()) {
          this.openRequested.emit();
        } else if (count > 0) {
          this.activate((this._activeIndex() + 1) % count);
        }
        break;
      case 'ArrowUp':
        if (this.open() && count > 0) {
          event.preventDefault();
          this.activate(this._activeIndex() <= 0 ? count - 1 : this._activeIndex() - 1);
        }
        break;
      case 'Enter':
        if (this.open() && this._activeIndex() >= 0) {
          event.preventDefault();
          this.optionChosen.emit(this._activeIndex());
        }
        break;
      case 'Escape':
        if (this.open()) {
          event.preventDefault();
          this.dismissed.emit();
        }
        break;
    }
  }
}
