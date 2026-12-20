import { Box } from '@mui/material';
import { memo } from 'react';

import { BiographyImageField } from './BiographyImageField';
import { QUOTE_REQUIRED_MESSAGE } from './BiographyItemEditor';
import { BiographyTextField } from './BiographyTextField';
import { fieldErrorKey, HERO_ERROR_PREFIX } from './biographyValidation';
import CollapsibleBlock from '~/ds-components/collapsible-block/CollapsibleBlock';
import { CustomTextField } from '~/shared/components/design-system/text-field/TextField';
import type { BiographyHero, LocalizedText } from '~/types/store/pages/biography';

interface BiographyHeroEditorProps {
  hero: BiographyHero;
  locale: 'uk' | 'en';
  errors: Set<string>;
  onChange: (next: BiographyHero) => void;
}

const EMPTY_TEXT: LocalizedText = { uk: '', en: '' };
const TITLE_HINT = 'Якщо поле порожнє, на сайті показується «Життєпис» («Biography» англійською)';

export const BiographyHeroEditor = memo(function BiographyHeroEditor({
  hero,
  locale,
  errors,
  onChange
}: BiographyHeroEditorProps) {
  const withLocale = (field: LocalizedText | undefined, value: string): LocalizedText => ({
    ...(field ?? EMPTY_TEXT),
    [locale]: value
  });

  const updateQuote = (field: 'text' | 'source', value: string) =>
    onChange({ ...hero, quote: { ...hero.quote, [field]: withLocale(hero.quote?.[field], value) } });

  const updateCaption = (field: 'mainText' | 'yearText', value: string) =>
    onChange({
      ...hero,
      image: {
        ...hero.image,
        caption: { ...hero.image.caption, [field]: withLocale(hero.image.caption?.[field], value) }
      }
    });

  const hasQuoteError = errors.has(fieldErrorKey(HERO_ERROR_PREFIX, 'quote'));

  return (
    <CollapsibleBlock title="Початок сторінки">
      <Box display="flex" flexDirection="column" gap="32px" data-testid="biography-hero-editor">
        <BiographyTextField
          title="Заголовок"
          label="Заголовок"
          multiline={false}
          hint={TITLE_HINT}
          value={hero.title?.[locale]}
          onChange={(value) => onChange({ ...hero, title: withLocale(hero.title, value) })}
        />
        <BiographyTextField
          title="Текст цитати"
          label="Текст цитати"
          value={hero.quote?.text[locale]}
          errorMessage={hasQuoteError ? QUOTE_REQUIRED_MESSAGE : undefined}
          onChange={(value) => updateQuote('text', value)}
        />
        <BiographyTextField
          title="Підпис до цитати"
          label="Текст підпису"
          value={hero.quote?.source[locale]}
          onChange={(value) => updateQuote('source', value)}
        />
        <BiographyImageField
          id="hero-image"
          label="Головне фото"
          image={hero.image}
          locale={locale}
          showCaption={false}
          onChange={(image) => onChange({ ...hero, image })}
        />
        <BiographyTextField
          title="Підпис до фото"
          label="Текст підпису"
          value={hero.image.caption?.mainText[locale]}
          onChange={(value) => updateCaption('mainText', value)}
        />
        <BiographyTextField
          title="Роки під фото"
          label="Роки"
          multiline={false}
          value={hero.image.caption?.yearText[locale]}
          onChange={(value) => updateCaption('yearText', value)}
        />
        <CustomTextField
          key={`hero-text-${locale}`}
          fieldType="formatting"
          title="Текст про композитора"
          label="Текст"
          value={hero.biographyText?.[locale]}
          onChange={(value) => onChange({ ...hero, biographyText: { ...hero.biographyText, [locale]: value } })}
        />
        <BiographyTextField
          title="Примітка про джерела"
          label="Текст примітки"
          value={hero.noteText?.[locale]}
          onChange={(value) => onChange({ ...hero, noteText: withLocale(hero.noteText, value) })}
        />
      </Box>
    </CollapsibleBlock>
  );
});
