import { act, renderHook } from '@testing-library/react';

import { createBiographyHero, createBiographySections } from './biography.fixtures';
import { DEFAULT_HERO_TITLE, useBiographyContent } from './useBiographyContent';
import { useStore } from '~/store';
import type { BiographyBlocksMap, BiographyYear, ExcerptSection } from '~/types/store/pages/biography';

const getStoredBlocks = () => useStore.getState().blocks.biography;
const getStoredSections = () => getStoredBlocks().biographyContent ?? [];

const loadPage = (biographyContent: BiographyYear[]) => {
  const pageBlocks: BiographyBlocksMap = { heroSection: createBiographyHero(), biographyContent };
  useStore.setState({
    blocks: { biography: pageBlocks },
    originalBlocks: { biography: pageBlocks },
    blocksOrder: { biography: ['heroSection'] }
  });
};

describe('useBiographyContent', () => {
  beforeEach(() => {
    useStore.setState({ blocks: {}, originalBlocks: {}, blocksOrder: {}, isChanged: false });
  });

  it('is not loaded when the page blocks are missing', () => {
    const { result } = renderHook(() => useBiographyContent());

    expect(result.current.isLoaded).toBe(false);
    expect(result.current.sections).toEqual([]);
    expect(result.current.hero).toBeUndefined();
  });

  it('returns the hero and the year sections in the stored order', () => {
    loadPage(createBiographySections());
    const { result } = renderHook(() => useBiographyContent());

    expect(result.current.isLoaded).toBe(true);
    expect(result.current.hero).toEqual(createBiographyHero());
    expect(result.current.sections.map((section) => section.id)).toEqual(['year-1900', 'year-1910']);
  });

  it('updates only the edited year label and marks the page as changed', () => {
    loadPage(createBiographySections());
    const { result } = renderHook(() => useBiographyContent());

    act(() => result.current.updateYearTitle(1, '1911'));

    expect(getStoredSections().map((section) => section.yearTitle)).toEqual(['1900-1910', '1911']);
    expect(useStore.getState().isChanged).toBe(true);
    expect(getStoredBlocks().heroSection).toEqual(createBiographyHero());
  });

  it('replaces only the edited item', () => {
    loadPage(createBiographySections());
    const { result } = renderHook(() => useBiographyContent());
    const excerpt = result.current.sections[0].items[1] as ExcerptSection;

    act(() =>
      result.current.updateItem(0, 1, { ...excerpt, quote: { ...excerpt.quote, source: { uk: 'Нове', en: 'Source' } } })
    );

    const [chronology, updated] = getStoredSections()[0].items;
    expect((updated as ExcerptSection).quote.source.uk).toBe('Нове');
    expect(chronology).toEqual(createBiographySections()[0].items[0]);
    expect(getStoredSections()[1]).toEqual(createBiographySections()[1]);
  });

  it('adds missing ids once on load without marking the page as changed', () => {
    const sections = createBiographySections().map((section) => ({
      ...section,
      id: '',
      items: section.items.map((item) => ({ ...item, id: '' }))
    }));
    loadPage(sections);
    const { result } = renderHook(() => useBiographyContent());

    const ids = getStoredSections().flatMap((section) => [section.id, ...section.items.map((item) => item.id)]);
    expect(ids.every(Boolean)).toBe(true);
    expect(new Set(ids).size).toBe(ids.length);
    expect(useStore.getState().isChanged).toBe(false);

    act(() => result.current.updateYearTitle(0, '1900'));

    const idsAfterEdit = getStoredSections().flatMap((section) => [
      section.id,
      ...section.items.map((item) => item.id)
    ]);
    expect(idsAfterEdit).toEqual(ids);
  });

  it('adds the default hero title once on load without marking the page as changed', () => {
    const { title: _title, ...heroWithoutTitle } = createBiographyHero();
    const pageBlocks: BiographyBlocksMap = { heroSection: heroWithoutTitle, biographyContent: createBiographySections() };
    useStore.setState({ blocks: { biography: pageBlocks }, originalBlocks: { biography: pageBlocks } });

    const { result } = renderHook(() => useBiographyContent());

    expect(result.current.isLoaded).toBe(true);
    expect(result.current.hero?.title).toEqual(DEFAULT_HERO_TITLE);
    expect(useStore.getState().originalBlocks.biography.heroSection?.title).toEqual(DEFAULT_HERO_TITLE);
    expect(useStore.getState().isChanged).toBe(false);
  });

  it('marks the page as unchanged when the value is changed back', () => {
    loadPage(createBiographySections());
    const { result } = renderHook(() => useBiographyContent());

    act(() => result.current.updateYearTitle(0, '1900-1911'));
    expect(useStore.getState().isChanged).toBe(true);

    act(() => result.current.updateYearTitle(0, '1900-1910'));
    expect(useStore.getState().isChanged).toBe(false);
  });

  it('keeps the update functions the same between renders', () => {
    loadPage(createBiographySections());
    const { result, rerender } = renderHook(() => useBiographyContent());
    const { updateHero, updateItem, updateYearTitle } = result.current;

    act(() => result.current.updateYearTitle(0, '1900'));
    rerender();

    expect(result.current.updateHero).toBe(updateHero);
    expect(result.current.updateItem).toBe(updateItem);
    expect(result.current.updateYearTitle).toBe(updateYearTitle);
  });

  it('updates the hero section', () => {
    loadPage(createBiographySections());
    const { result } = renderHook(() => useBiographyContent());
    const hero = { ...createBiographyHero(), noteText: { uk: 'Нова примітка', en: 'Note' } };

    act(() => result.current.updateHero(hero));

    expect(getStoredBlocks().heroSection).toEqual(hero);
    expect(getStoredSections()).toEqual(createBiographySections());
  });
});
