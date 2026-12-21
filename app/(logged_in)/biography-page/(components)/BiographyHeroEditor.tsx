import { Box } from '@mui/material';
import { memo } from 'react';

import { BiographyImageField, IMAGE_REQUIRED_MESSAGE } from './BiographyImageField';
import { QUOTE_REQUIRED_MESSAGE } from './BiographyItemEditor';
import { BiographyTextField } from './BiographyTextField';
import { fieldErrorKey, HERO_ERROR_PREFIX, heroTitleErrorKey } from './biographyValidation';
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
// The site shows this title when the page has no saved title yet.
const DEFAULT_HERO_TITLE: LocalizedText = { uk: 'Життєпис', en: 'Biography' };

const TITLE_REQUIRED_MESSAGE = 'Заголовок не може бути порожнім';
const OTHER_LOCALE_TITLE_MESSAGE = {
  uk: 'Заповніть заголовок і в англійській версії',
  en: 'Заповніть заголовок і в українській версії'
};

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

  const otherLocale = locale === 'uk' ? 'en' : 'uk';
  const getTitleError = () => {
    if (errors.has(heroTitleErrorKey(locale))) return TITLE_REQUIRED_MESSAGE;
    if (errors.has(heroTitleErrorKey(otherLocale))) return OTHER_LOCALE_TITLE_MESSAGE[locale];
    return undefined;
  };

  const hasQuoteError = errors.has(fieldErrorKey(HERO_ERROR_PREFIX, 'quote'));
  const hasImageError = errors.has(fieldErrorKey(HERO_ERROR_PREFIX, 'image'));

  return (
    <CollapsibleBlock title="Початок сторінки">
      <Box display="flex" flexDirection="column" gap="32px" data-testid="biography-hero-editor">
        <BiographyTextField
          title="Заголовок"
          label="Заголовок"
          multiline={false}
          value={(hero.title ?? DEFAULT_HERO_TITLE)[locale]}
          errorMessage={getTitleError()}
          onChange={(value) => onChange({ ...hero, title: { ...(hero.title ?? DEFAULT_HERO_TITLE), [locale]: value } })}
        />
        <BiographyTextField
          title="Текст цитати"
          label="Текст цитати"
          value={hero.quote?.text?.[locale]}
          errorMessage={hasQuoteError ? QUOTE_REQUIRED_MESSAGE : undefined}
          onChange={(value) => updateQuote('text', value)}
        />
        <BiographyTextField
          title="Підпис до цитати"
          label="Текст підпису"
          value={hero.quote?.source?.[locale]}
          onChange={(value) => updateQuote('source', value)}
        />
        <BiographyImageField
          id="hero-image"
          label="Головне фото"
          image={hero.image}
          locale={locale}
          showCaption={false}
          errorMessage={hasImageError ? IMAGE_REQUIRED_MESSAGE : undefined}
          onChange={(image) => onChange({ ...hero, image })}
        />
        <BiographyTextField
          title="Підпис до фото"
          label="Текст підпису"
          value={hero.image.caption?.mainText?.[locale]}
          onChange={(value) => updateCaption('mainText', value)}
        />
        <BiographyTextField
          title="Роки під фото"
          label="Роки"
          multiline={false}
          value={hero.image.caption?.yearText?.[locale]}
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
