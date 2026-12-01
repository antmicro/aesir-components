import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { describe, expect, test, vi } from 'vitest';
import { AesirCalendar } from '../src/components/aesir-calendar/index.js';

const initialDate = { start: '2026-09-16', end: '2026-09-16' };

describe('AesirCalendar', () => {
  test('selects a single day within the allowed dates', async () => {
    const user = userEvent.setup();
    const onselect = vi.fn();
    render(AesirCalendar, { value: initialDate, min: initialDate.start, onselect });
    const unavailable = screen.getByRole('button', { name: 'Tuesday, September 15, 2026' });
    const selected = screen.getByRole('button', { name: 'Thursday, September 17, 2026' });

    expect(unavailable.disabled).toBe(true);
    await user.click(selected);
    expect(selected.getAttribute('aria-pressed')).toBe('true');
    expect(onselect).toHaveBeenCalledExactlyOnceWith({ start: '2026-09-17', end: '2026-09-17' });
  });

  test('previews a range with the keyboard before confirming its ordered endpoints', async () => {
    const user = userEvent.setup();
    const onselect = vi.fn();
    render(AesirCalendar, { mode: 'range', value: initialDate, onselect });
    const start = screen.getByRole('button', { name: 'Friday, September 18, 2026' });
    const end = screen.getByRole('button', { name: 'Wednesday, September 16, 2026' });

    await user.click(start);
    expect(onselect).toHaveBeenCalledExactlyOnceWith({ start: '2026-09-18', end: '' });
    await user.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(document.activeElement).toBe(end);
    expect(end.classList.contains('in-preview')).toBe(true);
    expect(end.getAttribute('aria-pressed')).toBe('false');
    expect(onselect).toHaveBeenCalledTimes(1);

    await user.keyboard('{Enter}');
    expect(onselect).toHaveBeenLastCalledWith({ start: '2026-09-16', end: '2026-09-18' });
    expect(end.getAttribute('aria-pressed')).toBe('true');
  });
});
