'use client';

import { Box, Typography } from '@mui/material';
import { useState } from 'react';

import { styles } from './PartnersPageContent.styles';
import { PARTNER_FIELD_MESSAGES, PARTNER_FIELDS, PARTNER_LOGO_BUTTONS } from '~/constants/partners';
import Button from '~/ds-components/button/Button';
import { MediaModal } from '~/shared/components/media-modal/MediaModal';
import type { MediaModalResult } from '~/shared/components/media-modal/MediaModal.types';
import { useImageAvailable } from '~/shared/hooks/use-image-available/useImageAvailable';

type PartnerLogoFieldProps = Readonly<{
  logo: string;
  alt: string;
  onChange: (logo: string) => void;
  disabled?: boolean;
}>;

export const PartnerLogoField = ({ logo, alt, onChange, disabled = false }: PartnerLogoFieldProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const isAvailable = useImageAvailable(logo);

  const handleApply = ({ selected, uploadResult }: MediaModalResult) => {
    const url = uploadResult?.url ?? (selected.kind === 'upload' ? '' : selected.src);
    if (url) onChange(url);
    setIsModalOpen(false);
  };

  return (
    <Box sx={styles.logoField}>
      <Typography variant="body2">{PARTNER_FIELDS.logo.label}</Typography>
      <Box sx={styles.logoPreview}>
        {logo && isAvailable ? (
          <Box component="img" src={logo} alt={alt} sx={styles.logoImage} />
        ) : (
          <Typography variant="body2">{PARTNER_FIELDS.logo.placeholder}</Typography>
        )}
      </Box>
      {logo && !isAvailable && (
        <Typography variant="caption" color="error">
          {PARTNER_FIELD_MESSAGES.logoUnavailable}
        </Typography>
      )}
      <Button
        variant="outlined"
        color="primary"
        size="small"
        sx={styles.logoButton}
        onClick={() => setIsModalOpen(true)}
        disabled={disabled}
      >
        {logo ? PARTNER_LOGO_BUTTONS.change : PARTNER_LOGO_BUTTONS.select}
      </Button>
      <MediaModal
        open={isModalOpen && !disabled}
        initial={{ tab: 'GALLERY' }}
        onClose={() => setIsModalOpen(false)}
        onApply={handleApply}
        directory="photos"
      />
    </Box>
  );
};
