import { describe, expect, it } from 'vitest';
import { isNative, isProgramText, openedName, safeFileName } from './native';

describe('native helpers', () => {
  it('is off outside the app', () => {
    expect(isNative).toBe(false);
  });

  it('keeps cache file names inside the cache', () => {
    expect(safeFileName('dfa.svg')).toBe('dfa.svg');
    expect(safeFileName('..')).toBe('delta');
    expect(safeFileName('.hidden')).toBe('hidden');
    expect(safeFileName('a\\b?.png')).toBe('a_b_.png');
  });

  it('names files the OS opens', () => {
    expect(openedName('file:///private/var/mobile/Inbox/even%20zeros.delta')).toBe('even zeros.delta');
    expect(openedName('content://com.android.externalstorage.documents/document/primary%3ADownload%2Fdfa.delta')).toBe('dfa.delta');
    expect(openedName('file:///x/Machine.JFF')).toBe('Machine.jff');
    expect(openedName('file:///x/notes.txt')).toBeNull();
  });

  it('accepts only small text', () => {
    expect(isProgramText('dfa M { }')).toBe(true);
    expect(isProgramText('a\u0000b')).toBe(false);
    expect(isProgramText('x'.repeat(1_000_001))).toBe(false);
  });
});
