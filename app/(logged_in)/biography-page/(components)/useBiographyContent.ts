import isEqual from 'fast-deep-equal';
import { useCallback, useEffect } from 'react';

import { PAGE_IDS } from '~/constants/pageBlocks';
import { generateUniqueId } from '~/lib/utils/generateUniqueId';
import { useStore } from '~/store';
import type { BiographyHero, BiographyItem, BiographyYear } from '~/types/store/pages/biography';

const PAGE_ID = PAGE_IDS.BIOGRAPHY;
const EMPTY_SECTIONS: BiographyYear[] = [];

export const DEFAULT_HERO_TITLE = { uk: 'Життєпис', en: 'Biography' };

type PageBlocks = Record<string, unknown>;

const getSections = (blocks?: PageBlocks) =>
  (blocks?.biographyContent as BiographyYear[] | undefined) ?? EMPTY_SECTIONS;

const hasMissingIds = (sections: BiographyYear[]) =>
  sections.some((section) => !section.id || section.items.some((item) => !item.id));

const withIds = (sections: BiographyYear[]): BiographyYear[] =>
  sections.map((section) => ({
    ...section,
    id: section.id || generateUniqueId(),
    items: section.items.map((item) => ({ ...item, id: item.id || generateUniqueId() }))
  }));

const updatePageBlocks = (changes: PageBlocks) => {
  const { blocks, originalBlocks, blocksOrder, replacePageBlocks } = useStore.getState();
  const nextBlocks = { ...blocks[PAGE_ID], ...changes };

  replacePageBlocks(PAGE_ID, nextBlocks, blocksOrder[PAGE_ID] ?? []);

  if (isEqual(nextBlocks, originalBlocks[PAGE_ID])) {
    useStore.setState({ isChanged: false });
  }
};

const updateSection = (sectionIndex: number, update: (section: BiographyYear) => BiographyYear) => {
  const sections = getSections(useStore.getState().blocks[PAGE_ID] as PageBlocks);
  updatePageBlocks({
    biographyContent: sections.map((section, index) => (index === sectionIndex ? update(section) : section))
  });
};

export const useBiographyContent = () => {
  const pageBlocks = useStore((state) => state.blocks[PAGE_ID]) as PageBlocks | undefined;

  const sections = getSections(pageBlocks);
  const hero = pageBlocks?.heroSection as BiographyHero | undefined;

  const isHeroTitleMissing = Boolean(hero && !hero.title);
  const needsInit = hasMissingIds(sections) || isHeroTitleMissing;

  useEffect(() => {
    if (!needsInit) return;

    const { blocks, originalBlocks } = useStore.getState();
    const changes: PageBlocks = { biographyContent: withIds(sections) };
    if (hero && isHeroTitleMissing) changes.heroSection = { ...hero, title: DEFAULT_HERO_TITLE };

    const withChanges = (pages: typeof blocks) =>
      ({ ...pages, [PAGE_ID]: { ...pages[PAGE_ID], ...changes } }) as typeof blocks;

    useStore.setState({ blocks: withChanges(blocks), originalBlocks: withChanges(originalBlocks) });
  }, [needsInit, sections, hero, isHeroTitleMissing]);

  const updateYearTitle = useCallback(
    (sectionIndex: number, yearTitle: string) => updateSection(sectionIndex, (section) => ({ ...section, yearTitle })),
    []
  );

  const updateItem = useCallback(
    (sectionIndex: number, itemIndex: number, nextItem: BiographyItem) =>
      updateSection(sectionIndex, (section) => ({
        ...section,
        items: section.items.map((item, index) => (index === itemIndex ? nextItem : item))
      })),
    []
  );

  const updateHero = useCallback((nextHero: BiographyHero) => updatePageBlocks({ heroSection: nextHero }), []);

  return {
    isLoaded: pageBlocks !== undefined && !needsInit,
    hero,
    sections,
    updateHero,
    updateYearTitle,
    updateItem
  };
};
