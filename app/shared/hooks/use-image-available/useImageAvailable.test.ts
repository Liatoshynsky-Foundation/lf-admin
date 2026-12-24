import { act, renderHook } from '@testing-library/react';

import { useImageAvailable } from './useImageAvailable';

class MockImage {
  static last: MockImage;
  onerror: (() => void) | null = null;
  src = '';

  constructor() {
    MockImage.last = this;
  }
}

describe('useImageAvailable', () => {
  const OriginalImage = global.Image;

  beforeAll(() => {
    global.Image = MockImage as unknown as typeof Image;
  });

  afterAll(() => {
    global.Image = OriginalImage;
  });

  it('returns false when the image fails to load', () => {
    const { result } = renderHook(() => useImageAvailable('https://cdn.example.org/missing.png'));

    expect(result.current).toBe(true);
    act(() => MockImage.last.onerror?.());
    expect(result.current).toBe(false);
  });

  it('stays true for an empty source', () => {
    const { result } = renderHook(() => useImageAvailable(''));

    expect(result.current).toBe(true);
  });
});
