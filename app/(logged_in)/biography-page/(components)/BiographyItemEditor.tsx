import { Box } from '@mui/material';
import type { JSONContent } from '@tiptap/react';

import { BiographyImageField, IMAGE_REQUIRED_MESSAGE } from './BiographyImageField';
import { BiographyTextField } from './BiographyTextField';
import { fieldErrorKey } from './biographyValidation';
import { CustomTextField } from '~/shared/components/design-system/text-field/TextField';
import {
  BIOGRAPHY_ITEM_TYPE,
  type BiographyImage,
  type BiographyItem,
  type ChronologyListSection,
  type ExcerptSection
} from '~/types/store/pages/biography';

interface BiographyItemEditorProps {
  item: BiographyItem;
  errorPrefix: string;
  locale: 'uk' | 'en';
  errors: Set<string>;
  onChange: (next: BiographyItem) => void;
}

export const QUOTE_REQUIRED_MESSAGE = 'Текст цитати не може бути порожнім';

export const BiographyItemEditor = ({ item, errorPrefix, locale, errors, onChange }: BiographyItemEditorProps) => {
  const renderImage = (field: string, label: string, image: BiographyImage | undefined) =>
    image && (
      <BiographyImageField
        id={`${errorPrefix}-${field}`}
        label={label}
        image={image}
        locale={locale}
        errorMessage={errors.has(fieldErrorKey(errorPrefix, field)) ? IMAGE_REQUIRED_MESSAGE : undefined}
        onChange={(next) => onChange({ ...item, [field]: next } as BiographyItem)}
      />
    );

  const renderChronology = (chronology: ChronologyListSection) => {
    const handleDescriptionChange = (index: number, value: JSONContent) => {
      const listItems = chronology.listItems.map((listItem, i) =>
        i === index ? { description: { ...listItem.description, [locale]: value } } : listItem
      );
      onChange({ ...chronology, listItems });
    };

    return (
      <>
        {chronology.listItems.map((listItem, index) => (
          <CustomTextField
            key={`${errorPrefix}-${locale}-${index}`}
            fieldType="formatting"
            title={`Текст хронології ${index + 1}`}
            label="Текст"
            value={listItem.description[locale]}
            onChange={(value) => handleDescriptionChange(index, value)}
          />
        ))}
        {renderImage('additionalImage', 'Фото зліва', chronology.additionalImage)}
      </>
    );
  };

  const renderExcerpt = (excerpt: ExcerptSection) => {
    const handleQuoteChange = (field: 'text' | 'source', value: string) =>
      onChange({ ...excerpt, quote: { ...excerpt.quote, [field]: { ...excerpt.quote[field], [locale]: value } } });
    const hasError = errors.has(fieldErrorKey(errorPrefix, 'quote'));

    return (
      <>
        <BiographyTextField
          title="Текст цитати"
          label="Текст цитати"
          value={excerpt.quote.text[locale]}
          errorMessage={hasError ? QUOTE_REQUIRED_MESSAGE : undefined}
          onChange={(value) => handleQuoteChange('text', value)}
        />
        <BiographyTextField
          title="Підпис до цитати"
          label="Текст підпису"
          value={excerpt.quote.source[locale]}
          onChange={(value) => handleQuoteChange('source', value)}
        />
      </>
    );
  };

  const renderContent = () => {
    switch (item.type) {
    case BIOGRAPHY_ITEM_TYPE.CHRONOLOGY_LIST:
      return renderChronology(item);
    case BIOGRAPHY_ITEM_TYPE.EXCERPT:
      return renderExcerpt(item);
    case BIOGRAPHY_ITEM_TYPE.ONLY_IMAGE:
      return (
        <>
          {renderImage('mainImage', 'Фото справа', item.mainImage)}
          {renderImage('additionalImage', 'Фото зліва', item.additionalImage)}
        </>
      );
    case BIOGRAPHY_ITEM_TYPE.FULL_WIDTH_IMAGE:
      return renderImage('image', 'Фото на всю ширину', item.image);
    default:
      return null;
    }
  };

  return (
    <Box display="flex" flexDirection="column" gap="24px" data-testid={`biography-item-${errorPrefix}`}>
      {renderContent()}
    </Box>
  );
};
