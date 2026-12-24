import { Stack } from '@mui/material';
import type { JSONContent } from '@tiptap/react';
import { memo } from 'react';

import { HomeImageField } from './HomeImageField';
import type { HomeSectionConfig, HomeTextFieldName } from './homePageSections';
import { type HomeBlockData, isTextMissing, TEXT_REQUIRED_MESSAGE } from './homePageValidation';
import { PAGE_IDS } from '~/constants/pageBlocks';
import CollapsibleBlock from '~/ds-components/collapsible-block/CollapsibleBlock';
import { mergeLocalizedValue } from '~/lib/utils/mergeLocalizedValue';
import { CustomTextField } from '~/shared/components/design-system/text-field/TextField';
import { useStore } from '~/store';
import type { HomeGalleryPhoto } from '~/types/store/pages/home';

interface HomeSectionEditorProps {
  section: HomeSectionConfig;
}

export const HomeSectionEditor = memo(function HomeSectionEditor({ section }: HomeSectionEditorProps) {
  const { blockId, title, fields, hasPhotos } = section;

  const locale = useStore((state) => state.locale);
  const block = useStore((state) => state.blocks[PAGE_IDS.HOME]?.[blockId]) as HomeBlockData | undefined;
  const setFields = useStore((state) => state.setFields);

  const updateBlock = (changes: HomeBlockData) => setFields(PAGE_IDS.HOME, blockId, changes);

  const updateText = (name: HomeTextFieldName, value: JSONContent) =>
    updateBlock({ [name]: mergeLocalizedValue(block?.[name], locale, value) });

  const updatePhoto = (next: HomeGalleryPhoto) =>
    updateBlock({ photos: block?.photos?.map((photo) => (photo.id === next.id ? next : photo)) });

  return (
    // The carousel has many photos, so its fields are rendered only while the section is open.
    <CollapsibleBlock title={title} slotProps={{ transition: { unmountOnExit: hasPhotos } }}>
      <Stack gap="32px">
        {fields.map(({ name, title: fieldTitle, required }) => (
          <CustomTextField
            key={`${name}-${locale}`}
            fieldType="formatting"
            title={fieldTitle}
            label="Текст"
            value={block?.[name]?.[locale]}
            error={required && isTextMissing(block?.[name])}
            helperText={TEXT_REQUIRED_MESSAGE}
            onChange={(value) => updateText(name, value)}
          />
        ))}
        {block?.image && (
          <HomeImageField
            blockId={blockId}
            label="Фото біля вітального тексту"
            image={block.image}
            locale={locale}
            onChange={(image) => updateBlock({ image })}
          />
        )}
        {block?.photos?.map((photo, index) => (
          <HomeImageField
            key={`${photo.id}-${locale}`}
            blockId={blockId}
            label={`Фото ${index + 1}`}
            image={photo}
            locale={locale}
            onChange={updatePhoto}
          />
        ))}
      </Stack>
    </CollapsibleBlock>
  );
});
