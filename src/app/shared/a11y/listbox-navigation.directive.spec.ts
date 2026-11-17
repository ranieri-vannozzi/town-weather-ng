import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ListboxNavigation } from './listbox-navigation.directive';

@Component({
  imports: [ListboxNavigation],
  template: `
    <input
      appListboxNavigation
      optionIdPrefix="option"
      [open]="open()"
      [optionCount]="count()"
      (optionChosen)="chosen.push($event)"
      (dismissed)="dismissals = dismissals + 1"
      (openRequested)="openRequests = openRequests + 1"
    />
    @for (option of [0, 1, 2]; track option) {
      <div [id]="'option-' + option"></div>
    }
  `,
})
class Host {
  public chosen: number[] = [];
  public dismissals = 0;
  public openRequests = 0;
  public readonly count = signal(3);
  public readonly open = signal(true);
}

describe('ListboxNavigation', () => {
  let fixture: ComponentFixture<Host>;
  let input: HTMLInputElement;
  let scrollIntoView: ReturnType<typeof vi.fn<Element['scrollIntoView']>>;

  async function press(key: string): Promise<KeyboardEvent> {
    const event = new KeyboardEvent('keydown', { key, cancelable: true });
    input.dispatchEvent(event);
    await fixture.whenStable();
    return event;
  }

  function activeDescendant(): string | null {
    return input.getAttribute('aria-activedescendant');
  }

  beforeEach(async () => {
    // jsdom does not implement scrolling.
    scrollIntoView = vi.fn<Element['scrollIntoView']>();
    Element.prototype.scrollIntoView = scrollIntoView;
    fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const element = (fixture.nativeElement as HTMLElement).querySelector('input');
    if (!element) {
      throw new Error('The host input is missing');
    }
    input = element;
  });

  it('should start with no active option', () => {
    expect(activeDescendant()).toBeNull();
  });

  it('should move down through the options and wrap to the first', async () => {
    await press('ArrowDown');
    expect(activeDescendant()).toBe('option-0');

    await press('ArrowDown');
    await press('ArrowDown');
    expect(activeDescendant()).toBe('option-2');

    await press('ArrowDown');
    expect(activeDescendant()).toBe('option-0');
  });

  it('should move up from no active option to the last one', async () => {
    await press('ArrowUp');

    expect(activeDescendant()).toBe('option-2');
  });

  it('should keep the caret still while moving between options', async () => {
    expect((await press('ArrowDown')).defaultPrevented).toBe(true);
  });

  it('should scroll the active option into view', async () => {
    await press('ArrowDown');

    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'nearest' });
  });

  it('should choose the active option with Enter', async () => {
    await press('ArrowDown');
    await press('ArrowDown');

    const enter = await press('Enter');

    expect(fixture.componentInstance.chosen).toEqual([1]);
    expect(enter.defaultPrevented).toBe(true);
  });

  it('should let Enter through when no option is active', async () => {
    const enter = await press('Enter');

    expect(fixture.componentInstance.chosen).toEqual([]);
    expect(enter.defaultPrevented).toBe(false);
  });

  it('should leave modified arrows and IME composition to the browser', async () => {
    const shiftDown = new KeyboardEvent('keydown', {
      key: 'ArrowDown',
      shiftKey: true,
      cancelable: true,
    });
    input.dispatchEvent(shiftDown);
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', isComposing: true }));
    await fixture.whenStable();

    expect(shiftDown.defaultPrevented).toBe(false);
    expect(activeDescendant()).toBeNull();
    expect(fixture.componentInstance.chosen).toEqual([]);
  });

  it('should let ArrowUp move the caret when the list is closed', async () => {
    fixture.componentInstance.open.set(false);
    await fixture.whenStable();

    expect((await press('ArrowUp')).defaultPrevented).toBe(false);
  });

  it('should dismiss the list with Escape', async () => {
    await press('Escape');

    expect(fixture.componentInstance.dismissals).toBe(1);
  });

  it('should ask to open a closed list with ArrowDown', async () => {
    fixture.componentInstance.open.set(false);
    await fixture.whenStable();

    await press('ArrowDown');

    expect(fixture.componentInstance.openRequests).toBe(1);
    expect(activeDescendant()).toBeNull();
  });

  it('should forget the active option when the options change', async () => {
    await press('ArrowDown');

    fixture.componentInstance.count.set(2);
    await fixture.whenStable();

    expect(activeDescendant()).toBeNull();
  });
});
