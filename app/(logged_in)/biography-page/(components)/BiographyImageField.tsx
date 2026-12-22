import { Box, FormHelperText } from '@mui/material';

import { PAGE_IDS } from '~/constants/pageBlocks';
import { ImageContent } from '~/shared/components/block/content-types/image-content/ImageContent';
import type { ImageContentItem } from '~/types/blocks/contentTypes';
import type { CropResult } from '~/types/common';
import type { LocalizedRichText } from '~/types/store/pages/biography';

interface ImageWithCaption {
  src: string;
  alt: LocalizedRichText;
  crop?: CropResult | null;
  caption?: unknown;
}

interface BiographyImageFieldProps<T extends ImageWithCaption> {
  id: string;
  label: string;
  image: T;
  locale: 'uk' | 'en';
  showCaption?: boolean;
  errorMessage?: string;
  onChange: (next: T) => void;
}

export const IMAGE_REQUIRED_MESSAGE = 'Додайте зображення';

const EMPTY_CAPTION = { uk: '', en: '' };

export const BiographyImageField = <T extends ImageWithCaption>({
  id,
  label,
  image,
  locale,
  showCaption = true,
  errorMessage,
  onChange
}: BiographyImageFieldProps<T>) => {
  const caption = showCaption ? (image.caption ?? EMPTY_CAPTION) : EMPTY_CAPTION;
  const item = {
    id,
    type: 'image',
    label,
    showCaption,
    value: { src: image.src, alt: image.alt, crop: image.crop, caption, generatedSrc: image.src }
  } as ImageContentItem;

  const handleChange = (next: ImageContentItem) => {
    const { src, alt, crop } = next.value;
    const isCaptionChanged = next.value.caption !== item.value.caption;

    onChange({ ...image, src, alt, crop, ...(isCaptionChanged && { caption: next.value.caption }) });
  };

  return (
    <Box>
      <ImageContent item={item} locale={locale} pageId={PAGE_IDS.BIOGRAPHY} blockId={id} onChange={handleChange} />
      {errorMessage && <FormHelperText error>{errorMessage}</FormHelperText>}
    </Box>
  );
};
