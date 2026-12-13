import type { LocalizedString } from '~/domain/entities/BaseContent';
import type { PartnerItem } from '~/domain/entities/Partner';

export type PartnerItemInput = {
  id?: string;
  logo: string;
  alt: LocalizedString;
  url: string;
};

export interface IPartnerRepository {
  findPartnerItems(): Promise<PartnerItem[]>;
  updatePartnerItems(items: PartnerItemInput[]): Promise<PartnerItem[]>;
}
