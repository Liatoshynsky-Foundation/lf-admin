'use client';

import { Box, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

import { useContacts } from '../../../shared/hooks/use-contacts/useContacts';
import {
  type ContactsUpdateInput,
  mapContactsInput,
  useUpsertContacts
} from '../../../shared/hooks/use-upsert-contacts/useUpsertContacts';
import { ContactsHeaderActions } from './ContactsHeaderActions';
import { styles } from './ContactsPageContent.styles';
import { ContactInformationBlock } from './section-blocks/ContactInformationBlock';
import { SocialNetworksBlock } from './section-blocks/SocialNetworksBlock';
import {
  type ContactInformation,
  CONTACTS_ERROR,
  CONTACTS_LOADING,
  CONTACTS_VALIDATION_ERROR,
  type ContactsLocale,
  INITIAL_CONTACT_INFORMATION,
  type SocialNetworkFormItem
} from '~/constants/contacts';
import CollapsibleBlock from '~/ds-components/collapsible-block/CollapsibleBlock';
import { ContentPageLayout } from '~/shared/components/content-page-layout/ContentPageLayout';
import { EmptyState } from '~/shared/components/empty-state';
import { useUnsavedChanges } from '~/shared/hooks/use-unsaved-changes/useUnsavedChanges';
import {
  getFormErrorsByPrefix,
  useZodFormValidation
} from '~/shared/hooks/use-zod-form-validation/useZodFormValidation';
import { zContactsSchema } from '~/validators/contacts.schema';

const areContactsEqual = (left: ContactsUpdateInput, right: ContactsUpdateInput) => {
  const leftInformation = left.contactInformation;
  const rightInformation = right.contactInformation;
  const hasSameContactInformation =
    leftInformation.foundationName.uk === rightInformation.foundationName.uk &&
    leftInformation.foundationName.en === rightInformation.foundationName.en &&
    leftInformation.address.uk === rightInformation.address.uk &&
    leftInformation.address.en === rightInformation.address.en &&
    leftInformation.phone === rightInformation.phone &&
    leftInformation.email === rightInformation.email;

  return (
    hasSameContactInformation &&
    left.socialNetworks.length === right.socialNetworks.length &&
    left.socialNetworks.every((network, index) => {
      const savedNetwork = right.socialNetworks[index];
      return savedNetwork !== undefined && network.platform === savedNetwork.platform && network.link === savedNetwork.link;
    })
  );
};

const ContactsPageContent = () => {
  const { data, loading, refetch } = useContacts();
  const { updateContacts, loading: saving } = useUpsertContacts();

  const [contactInformation, setContactInformation] = useState<ContactInformation>(INITIAL_CONTACT_INFORMATION);
  const [socialNetworks, setSocialNetworks] = useState<SocialNetworkFormItem[]>([]);
  const [savedContacts, setSavedContacts] = useState<ContactsUpdateInput | null>(null);
  const { errors, validateOnSubmit, revalidateFields, clearFieldErrors, resetValidation } =
    useZodFormValidation({
      validate: (input: ContactsUpdateInput) => zContactsSchema.safeParse(mapContactsInput(input))
    });

  const contactInformationErrors = getFormErrorsByPrefix(errors, 'contactInformation');
  const socialNetworksErrors = getFormErrorsByPrefix(errors, 'socialNetworks');
  const currentContacts = { contactInformation, socialNetworks };
  const hasUnsavedChanges = savedContacts !== null && !areContactsEqual(currentContacts, savedContacts);

  useUnsavedChanges(hasUnsavedChanges);

  useEffect(() => {
    if (!data) return;

    const loadedContacts = {
      contactInformation: data.contactInformation,
      socialNetworks: data.socialNetworks.map((socialNetwork, id) => ({ ...socialNetwork, id }))
    };
    setSavedContacts(loadedContacts);
    setContactInformation(data.contactInformation);
    setSocialNetworks(loadedContacts.socialNetworks);
  }, [data]);

  const handleSave = async () => {
    const input = { contactInformation, socialNetworks };
    const validationResult = validateOnSubmit(input);
    if (!validationResult.success) {
      toast.error(CONTACTS_VALIDATION_ERROR);
      return;
    }

    const updateResult = await updateContacts(input);
    if (updateResult) {
      setSavedContacts(input);
      resetValidation();
    }
  };

  const handleContactFieldChange = (field: keyof ContactInformation, fieldLocale?: ContactsLocale) => {
    const fieldPath = ['contactInformation', field, fieldLocale].filter(Boolean).join('.');
    clearFieldErrors(fieldPath);
  };

  const handleSocialNetworkFieldChange = (index: number) => {
    clearFieldErrors(`socialNetworks.${index}.icon`, `socialNetworks.${index}.link`);
  };

  const handleContactFieldBlur = (field: keyof ContactInformation, fieldLocale?: ContactsLocale) => {
    const fieldPath = ['contactInformation', field, fieldLocale].filter(Boolean).join('.');
    revalidateFields({ contactInformation, socialNetworks }, fieldPath);
  };

  const handleSocialNetworkFieldBlur = (index: number) => {
    revalidateFields(
      { contactInformation, socialNetworks },
      `socialNetworks.${index}.icon`,
      `socialNetworks.${index}.link`
    );
  };

  if (loading) {
    return <EmptyState title={CONTACTS_LOADING.title} description={CONTACTS_LOADING.description} />;
  }

  const handleRetry = async () => {
    await refetch();
  };

  const retryAction = {
    label: CONTACTS_ERROR.retryLabel,
    onClick: handleRetry
  };

  if (!data) {
    return <EmptyState title={CONTACTS_ERROR.title} description={CONTACTS_ERROR.description} action={retryAction} />;
  }

  return (
    <ContentPageLayout
      title={<Typography variant="h4">Контакти</Typography>}
      showBackButton={false}
      rightActions={
        <ContactsHeaderActions
          onSave={() => void handleSave()}
          saving={saving}
          disabled={!hasUnsavedChanges}
        />
      }
    >
      <CollapsibleBlock title="Контакти" defaultExpanded>
        <Box sx={styles.content}>
          <ContactInformationBlock
            data={contactInformation}
            onChange={setContactInformation}
            errors={contactInformationErrors}
            onFieldChange={handleContactFieldChange}
            onFieldBlur={handleContactFieldBlur}
          />
          <SocialNetworksBlock
            items={socialNetworks}
            onChange={setSocialNetworks}
            errors={socialNetworksErrors}
            onFieldChange={handleSocialNetworkFieldChange}
            onFieldBlur={handleSocialNetworkFieldBlur}
          />
        </Box>
      </CollapsibleBlock>
    </ContentPageLayout>
  );
};

export default ContactsPageContent;
