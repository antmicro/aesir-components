import '../../dist/aesir-html.min.js';
import { page, userEvent } from 'vitest/browser';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { mount } from './test-utils.js';

afterEach(() => document.body.replaceChildren());

describe('HTML date and upload contracts', () => {
  test('date picker enforces limits and reflects a selected date', async () => {
    await mount('<aesir-date-picker label="Release date" value="2026-09-15" min="2026-09-10" max="2026-09-20"></aesir-date-picker>');
    const picker = document.querySelector('aesir-date-picker');
    const onSelect = vi.fn();
    picker.addEventListener('select', onSelect);

    const trigger = page.getByRole('button', { name: /Release date/ });
    await trigger.click();
    await expect.element(page.getByRole('button', { name: 'Wednesday, September 9, 2026' })).toBeDisabled();
    await page.getByRole('button', { name: 'Wednesday, September 16, 2026' }).click();

    expect(picker.value).toBe('2026-09-16');
    expect(picker.open).toBe(false);
    expect(onSelect).toHaveBeenCalledOnce();
    expect(onSelect.mock.calls[0][0].detail).toBe('2026-09-16');
  });

  test('one calendar selects a day in single mode and a sorted range in range mode', async () => {
    await mount(`<aesir-calendar label="Log dates" value='{"start":"2026-09-16","end":"2026-09-16"}' min="2026-09-01" max="2026-10-10"></aesir-calendar>`);
    const calendar = document.querySelector('aesir-calendar');
    const first = page.getByRole('button', { name: 'Wednesday, September 16, 2026' });
    const second = page.getByRole('button', { name: 'Thursday, September 17, 2026' });
    const third = page.getByRole('button', { name: 'Friday, September 18, 2026' });
    const onSelect = vi.fn();
    calendar.addEventListener('select', onSelect);

    await second.click();
    expect(calendar.value).toEqual({ start: '2026-09-17', end: '2026-09-17' });
    calendar.mode = 'range';
    await third.click();
    expect(calendar.value).toEqual({ start: '2026-09-18', end: '' });

    await first.hover();
    await expect.element(first).toHaveClass('in-preview');
    await expect.element(second).toHaveClass('in-preview');
    await expect.element(first).toHaveAttribute('aria-pressed', 'false');
    expect(calendar.value).toEqual({ start: '2026-09-18', end: '' });
    expect(onSelect).toHaveBeenCalledTimes(2);
    await page.getByRole('button', { name: 'Previous month' }).hover();
    await expect.element(first).not.toHaveClass('in-preview');

    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
    await expect.element(first).toHaveClass('in-preview');
    await userEvent.keyboard('{Enter}');
    await expect.poll(() => calendar.shadowRoot.activeElement).toBe(first.element());
    await expect.element(second).toHaveAttribute('aria-pressed', 'true');
    expect(calendar.value).toEqual({ start: '2026-09-16', end: '2026-09-18' });
    expect(onSelect.mock.lastCall[0].detail).toEqual(calendar.value);

    await third.dblClick();
    expect(calendar.value).toEqual({ start: '2026-09-18', end: '2026-09-18' });
    await expect.element(second).toHaveAttribute('aria-pressed', 'false');
  });

  test('file upload accepts valid files, rejects invalid files, and preserves its selection', async () => {
    await mount('<aesir-file-upload label="Documents" accept=".txt"></aesir-file-upload>');
    const upload = document.querySelector('aesir-file-upload');
    const input = upload.shadowRoot.querySelector('input[type="file"]');
    const onSelect = vi.fn();
    const onReject = vi.fn();
    upload.addEventListener('select', onSelect);
    upload.addEventListener('reject', onReject);

    const valid = new File(['notes'], 'notes.txt', { type: 'text/plain' });
    const validTransfer = new DataTransfer();
    validTransfer.items.add(valid);
    Object.defineProperty(input, 'files', { configurable: true, value: validTransfer.files });
    input.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    await expect.element(page.getByText('notes.txt', { exact: true })).toBeInTheDocument();
    expect(onSelect).toHaveBeenCalledOnce();

    const invalid = new File(['image'], 'image.png', { type: 'image/png' });
    const invalidTransfer = new DataTransfer();
    invalidTransfer.items.add(invalid);
    Object.defineProperty(input, 'files', { configurable: true, value: invalidTransfer.files });
    input.dispatchEvent(new Event('change', { bubbles: true, composed: true }));

    expect(onReject).toHaveBeenCalledOnce();
    await expect.element(page.getByText('notes.txt', { exact: true })).toBeInTheDocument();
  });
});
