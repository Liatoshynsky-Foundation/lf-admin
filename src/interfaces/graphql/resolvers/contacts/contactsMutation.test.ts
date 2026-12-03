import { GraphQLError } from 'graphql';

import { validInput } from './__mock__/contacts';
import { ContactsMutation } from './contactsMutation';
import { contactsErrors, contactsValidationErrors } from '~/back-constants/errors';
import type { Contacts } from '~/domain/entities/Contacts';
import type { IContactsRepository, UpdateContactsInput } from '~/domain/repositories/contactsRepository';
import { createMockContext } from '~/interfaces/graphql/resolvers/testUtils';
import { zContactsSchema } from '~/validators/contacts.schema';

const updatedContacts = { ...validInput } as Contacts;

describe('ContactsMutation', () => {
  const updateContacts = jest.fn<Promise<Contacts | null>, [UpdateContactsInput]>();
  const repository: jest.Mocked<Partial<IContactsRepository>> = { updateContacts };
  const authorizedContext = createMockContext(true, 'contactsRepository', repository);
  const unauthorizedContext = createMockContext(false, 'contactsRepository', repository);

  beforeEach(() => jest.clearAllMocks());

  const expectValidationError = async (input: UpdateContactsInput, message: string) => {
    await expect(ContactsMutation.updateContacts({}, { input }, authorizedContext)).rejects.toMatchObject({
      message: 'Invalid contacts input',
      extensions: {
        code: 'CONTACTS_VALIDATION_ERROR',
        issues: expect.arrayContaining([expect.objectContaining({ message })])
      }
    });
    expect(updateContacts).not.toHaveBeenCalled();
  };

  describe('updateContacts', () => {
    it('validates, normalizes, and updates contacts', async () => {
      updateContacts.mockResolvedValue(updatedContacts);
      const input = {
        ...validInput,
        contactInformation: { ...validInput.contactInformation, email: ' contact@example.com ' }
      };

      await expect(ContactsMutation.updateContacts({}, { input }, authorizedContext)).resolves.toEqual(updatedContacts);
      expect(updateContacts).toHaveBeenCalledWith(validInput);
    });

    it('accepts and persists existing LinkedIn and TikTok entries', async () => {
      updateContacts.mockResolvedValue(updatedContacts);
      const input: UpdateContactsInput = {
        ...validInput,
        socialNetworks: [
          { icon: 'linkedin', link: 'https://linkedin.com/foundation' },
          { icon: 'tiktok', link: 'https://tiktok.com/@foundation' }
        ]
      };

      await expect(ContactsMutation.updateContacts({}, { input }, authorizedContext)).resolves.toEqual(updatedContacts);
      expect(updateContacts).toHaveBeenCalledWith(input);
    });

    it('returns a not-found GraphQLError when the repository returns null', async () => {
      updateContacts.mockResolvedValue(null);

      await expect(ContactsMutation.updateContacts({}, { input: validInput }, authorizedContext)).rejects.toEqual(
        new GraphQLError(contactsErrors.CONTACTS_NOT_FOUND, { extensions: { code: 'CONTACTS_NOT_FOUND' } })
      );
    });

    it('maps the repository not-found sentinel to GraphQL', async () => {
      updateContacts.mockRejectedValue(new Error('CONTACTS_NOT_FOUND'));

      await expect(ContactsMutation.updateContacts({}, { input: validInput }, authorizedContext)).rejects.toEqual(
        new GraphQLError(contactsErrors.CONTACTS_NOT_FOUND, { extensions: { code: 'CONTACTS_NOT_FOUND' } })
      );
    });

    it('accepts empty optional contact fields and trims their values before persistence', async () => {
      updateContacts.mockResolvedValue(updatedContacts);
      const input = {
        ...validInput,
        contactInformation: {
          foundationName: { uk: '  ', en: ' Foundation ' },
          address: { uk: '', en: ' Kyiv ' },
          phone: '  ',
          email: ' contact@example.com '
        }
      };

      await expect(ContactsMutation.updateContacts({}, { input }, authorizedContext)).resolves.toEqual(updatedContacts);
      expect(updateContacts).toHaveBeenCalledWith({
        ...validInput,
        contactInformation: {
          foundationName: { uk: '', en: 'Foundation' },
          address: { uk: '', en: 'Kyiv' },
          phone: '',
          email: 'contact@example.com'
        }
      });
    });

    it('rejects localized text longer than 150 characters', async () => {
      await expectValidationError(
        {
          ...validInput,
          contactInformation: {
            ...validInput.contactInformation,
            foundationName: { uk: 'x'.repeat(151), en: 'Foundation' }
          }
        },
        contactsValidationErrors.LOCALIZED_FIELD_TOO_LONG
      );
    });

    it('checks the email schema rule inside the mutation', async () => {
      await expectValidationError(
        { ...validInput, contactInformation: { ...validInput.contactInformation, email: 'invalid-email' } },
        contactsValidationErrors.EMAIL_INVALID
      );
    });

    it('checks the phone schema rule inside the mutation', async () => {
      await expectValidationError(
        { ...validInput, contactInformation: { ...validInput.contactInformation, phone: '380441234567' } },
        contactsValidationErrors.PHONE_INVALID
      );
    });

    it('accepts and normalizes an international E.164 phone number', async () => {
      updateContacts.mockResolvedValue(updatedContacts);
      const input = {
        ...validInput,
        contactInformation: {
          ...validInput.contactInformation,
          phone: '+44 (20) 7946-0123'
        }
      };

      await expect(ContactsMutation.updateContacts({}, { input }, authorizedContext)).resolves.toEqual(updatedContacts);
      expect(updateContacts).toHaveBeenCalledWith({
        ...validInput,
        contactInformation: {
          ...validInput.contactInformation,
          phone: '+442079460123'
        }
      });
    });

    it('rejects a phone number containing non-E.164 characters', async () => {
      await expectValidationError(
        { ...validInput, contactInformation: { ...validInput.contactInformation, phone: '+44ABC2079460123' } },
        contactsValidationErrors.PHONE_INVALID
      );
    });

    it('accepts an empty optional phone number', async () => {
      updateContacts.mockResolvedValue(updatedContacts);
      const input = {
        ...validInput,
        contactInformation: { ...validInput.contactInformation, phone: '' }
      };

      await expect(ContactsMutation.updateContacts({}, { input }, authorizedContext)).resolves.toEqual(updatedContacts);
      expect(updateContacts).toHaveBeenCalledWith(input);
    });

    it('checks the social network icon schema rule inside the mutation', async () => {
      await expectValidationError(
      { ...validInput, socialNetworks: [{ icon: 'unsupported', link: validInput.socialNetworks[0].link }] } as unknown as UpdateContactsInput,
      contactsValidationErrors.PLATFORM_INVALID
      );
    });

    it('requires a non-whitespace social network link', async () => {
      await expectValidationError(
        { ...validInput, socialNetworks: [{ icon: 'facebook', link: '   ' }] },
        contactsValidationErrors.LINK_REQUIRED
      );
    });

    it('rejects social network links longer than 150 trimmed characters', async () => {
      await expectValidationError(
        { ...validInput, socialNetworks: [{ icon: 'facebook', link: ` https://${'a'.repeat(143)} ` }] },
        contactsValidationErrors.LINK_TOO_LONG
      );
    });

    it('trims social network links and does not require URL syntax or a protocol', async () => {
      updateContacts.mockResolvedValue(updatedContacts);
      const input = {
        ...validInput,
        socialNetworks: [{ icon: 'facebook' as const, link: ' example.com/social ' }]
      };

      await expect(ContactsMutation.updateContacts({}, { input }, authorizedContext)).resolves.toEqual(updatedContacts);
      expect(updateContacts).toHaveBeenCalledWith({
        ...validInput,
        socialNetworks: [{ icon: 'facebook', link: 'example.com/social' }]
      });
    });

    it('accepts a social network link exactly 150 trimmed characters long', async () => {
      updateContacts.mockResolvedValue(updatedContacts);
      const link = `https://${'a'.repeat(142)}`;
      const input = {
        ...validInput,
        socialNetworks: [{ icon: 'facebook' as const, link: ` ${link} ` }]
      };

      await expect(ContactsMutation.updateContacts({}, { input }, authorizedContext)).resolves.toEqual(updatedContacts);
      expect(updateContacts).toHaveBeenCalledWith({
        ...validInput,
        socialNetworks: [{ icon: 'facebook', link }]
      });
    });

    it('rethrows unexpected validation errors', async () => {
      const error = new Error('unexpected validation error');
      const parse = jest.spyOn(zContactsSchema, 'parse').mockImplementationOnce(() => {
        throw error;
      });

      await expect(ContactsMutation.updateContacts({}, { input: validInput }, authorizedContext)).rejects.toBe(error);
      parse.mockRestore();
    });

    it('rejects unauthorized users before validation or persistence', async () => {
      await expect(ContactsMutation.updateContacts({}, { input: validInput }, unauthorizedContext)).rejects.toMatchObject({
        extensions: { code: 'UNAUTHENTICATED' }
      });
      expect(updateContacts).not.toHaveBeenCalled();
    });
  });
});
