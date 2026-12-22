'use client';

import { Stack } from '@mui/material';
import { useEffect, useMemo } from 'react';

import { BiographyHeroEditor } from './BiographyHeroEditor';
import { getBiographyErrors } from './biographyValidation';
import { BiographyYearSection } from './BiographyYearSection';
import { useBiographyContent } from './useBiographyContent';
import { PAGE_IDS } from '~/constants/pageBlocks';
import { EditBlockSkeleton } from '~/shared/components/edit-block-skeleton/EditBlockSkeleton';
import { EmptyState } from '~/shared/components/empty-state';
import { useUnsavedChanges } from '~/shared/hooks/use-unsaved-changes/useUnsavedChanges';
import { useStore } from '~/store';

const VALIDITY_KEY = `${PAGE_IDS.BIOGRAPHY}:content`;

export const BiographyEditor = () => {
  const locale = useStore((state) => state.locale);
  const isChanged = useStore((state) => state.isChanged);
  const setFieldValidity = useStore((state) => state.setFieldValidity);
  const { isLoaded, hero, sections, updateHero, updateYearTitle, updateItem } = useBiographyContent();

  // A stable string key keeps the same Set between renders while the errors are the same,
  // so memoized sections do not re-render on every keystroke.
  const errorsKey = [...getBiographyErrors(sections, locale, hero)].join('|');
  const errors = useMemo(() => new Set(errorsKey ? errorsKey.split('|') : []), [errorsKey]);
  const hasErrors = errors.size > 0;

  useUnsavedChanges(isChanged);

  // sections and hero are in the deps on purpose: discardChanges clears invalidFields,
  // and this effect sets the validity again after the content is restored.
  useEffect(() => {
    setFieldValidity(VALIDITY_KEY, hasErrors);
  }, [hasErrors, sections, hero, setFieldValidity]);

  useEffect(() => () => setFieldValidity(VALIDITY_KEY, false), [setFieldValidity]);

  if (!isLoaded) return <EditBlockSkeleton />;

  if (!hero && sections.length === 0) {
    return (
      <EmptyState
        title="Секції біографії відсутні"
        description="На сторінці «Біографія» ще немає секцій для редагування."
        dataTestId="biography-editor-empty"
      />
    );
  }

  return (
    <Stack gap={3} data-testid="biography-editor">
      {hero && <BiographyHeroEditor hero={hero} locale={locale} errors={errors} onChange={updateHero} />}
      {sections.map((section, sectionIndex) => (
        <BiographyYearSection
          key={section.id}
          section={section}
          sectionIndex={sectionIndex}
          locale={locale}
          errors={errors}
          onYearTitleChange={updateYearTitle}
          onItemChange={updateItem}
        />
      ))}
    </Stack>
  );
};
