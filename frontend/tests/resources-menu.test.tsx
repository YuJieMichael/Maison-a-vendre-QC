// @vitest-environment jsdom
import {act} from 'react';
import {createRoot} from 'react-dom/client';
import {expect, it, vi} from 'vitest';
import {ResourcesMenu} from '../src/resources-menu';

it.each([true, false])('keeps the resource links open on repeated activation (hover: %s)', async hover => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  vi.stubGlobal('matchMedia', () => ({matches: hover}));
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);

  try {
    await act(async () => root.render(<ResourcesMenu lang="fr" active={false} onNavigate={vi.fn()} />));
    const menu = container.querySelector('details')!;
    const trigger = menu.querySelector('summary')!;
    const enter = new PointerEvent('pointerover', {bubbles: true, pointerType: hover ? 'mouse' : 'touch'});
    await act(async () => { trigger.dispatchEvent(enter); });
    expect(menu.open).toBe(hover);

    await act(async () => trigger.click());
    expect(menu.open).toBe(true);
    await act(async () => trigger.click());
    expect(menu.open).toBe(true);

    menu.querySelector('a')!.focus();
    const escape = new KeyboardEvent('keydown', {key: 'Escape', bubbles: true});
    await act(async () => { document.activeElement!.dispatchEvent(escape); });
    expect(menu.open).toBe(false);
    expect(document.activeElement).toBe(trigger);
  } finally {
    await act(async () => root.unmount());
    container.remove();
    vi.unstubAllGlobals();
  }
});
