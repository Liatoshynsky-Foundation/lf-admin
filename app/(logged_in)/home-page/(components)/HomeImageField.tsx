import { Box, FormHelperText } from '@mui/material';

import { IMAGE_REQUIRED_MESSAGE, isImageMissing } from './homePageValidation';
import { PAGE_IDS } from '~/constants/pageBlocks';
import { ImageContent } from '~/shared/components/block/content-types/image-content/ImageContent';
import { CONTENT_TYPE, type ImageContentItem } from '~/types/blocks/contentTypes';
import type { LocalizedJSON } from '~/types/common';
import type { HomeImage } from '~/types/store/pages/home';

type EditableImage = HomeImage & { caption?: LocalizedJSON };

interface HomeImageFieldProps<T extends EditableImage> {
  blockId: string;
  label: string;
  image: T;
  locale: 'uk' | 'en';
  onChange: (next: T) => void;
}

const EMPTY_CAPTION: LocalizedJSON = {
  uk: { type: 'doc', content: [] },
  en: { type: 'doc', content: [] }
};

export const HomeImageField = <T extends EditableImage>({
  blockId,
  label,
  image,
  locale,
  onChange
}: Readonly<HomeImageFieldProps<T>>) => {
  const showCaption = image.caption !== undefined;

  const item: ImageContentItem = {
    id: `${blockId}-${label}`,
    type: CONTENT_TYPE.IMAGE,
    label,
    showCaption,
    value: {
      src: image.src,
      alt: image.alt,
      crop: image.crop,
      caption: image.caption ?? EMPTY_CAPTION,
      generatedSrc: image.src
    }
  };

  const handleChange = ({ value }: ImageContentItem) =>
    onChange({
      ...image,
      src: value.src,
      alt: value.alt,
      crop: value.crop ?? null,
      ...(showCaption && { caption: value.caption })
    });

  return (
    <Box>
      <ImageContent item={item} locale={locale} pageId={PAGE_IDS.HOME} blockId={blockId} onChange={handleChange} />
      {isImageMissing(image) && <FormHelperText error>{IMAGE_REQUIRED_MESSAGE}</FormHelperText>}
    </Box>
  );
};
