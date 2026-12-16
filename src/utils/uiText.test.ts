import { uiText } from './uiText';

it('removes whole icon sequences and preserves Arabic shaping, diacritics and newlines', () => {
  const icons = String.fromCodePoint(
    0x1f1ea,
    0x1f1ec,
    0x1f469,
    0x1f3fd,
    0x200d,
    0x1f4bb,
    0x2192,
    0xfe0f,
    0x2605,
    0x2713,
    0x31,
    0xfe0f,
    0x20e3,
  );
  const text = 'مُتَاح\u200dة ٣٦٠°\n#21 * 3 © 2026';
  expect(uiText(icons + text + icons)).toBe(text);
  expect(uiText('New' + icons + 'listing')).toBe('New listing');
  expect(uiText(icons)).toBe('');
});
