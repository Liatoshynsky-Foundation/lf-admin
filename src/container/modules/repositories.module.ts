import { asFunction, asValue, AwilixContainer } from 'awilix';

import { assetModel } from '~/infrastructure/models/asset.model';
import CategoryModel from '~/infrastructure/models/category.model';
import CompositionModel from '~/infrastructure/models/composition.model';
import { DraftPageModel } from '~/infrastructure/models/draftPage.model';
import EventModel from '~/infrastructure/models/event.model';
import FaqModel from '~/infrastructure/models/faq.model';
import GenreModel from '~/infrastructure/models/genre.model';
import NewsModel from '~/infrastructure/models/news.model';
import OpusModel from '~/infrastructure/models/opus.model';
import PageModel from '~/infrastructure/models/page.model';
import PartnersModel from '~/infrastructure/models/partner.model';
import { RateLimit } from '~/infrastructure/models/rateLimit.model';
import { AdminRepository } from '~/infrastructure/repositories/adminRepository/adminRepository';
import { AssetRepository } from '~/infrastructure/repositories/assetRepository/assetRepository';
import { CompositionRepository } from '~/infrastructure/repositories/compositionRepository/compositionRepository';
import { EventsRepository } from '~/infrastructure/repositories/eventRepository/eventRepository';
import { FaqRepository } from '~/infrastructure/repositories/faqRepository/faqRepository';
import { MediaMentionsRepository } from '~/infrastructure/repositories/mediaMentionRepository/mediaMentionRepository';
import { NewsRepository } from '~/infrastructure/repositories/newsRepository/newsRepository';
import { OpusRepository } from '~/infrastructure/repositories/opusRepository/opusRepository';
import { PageRepository } from '~/infrastructure/repositories/pageRepository/pageRepository';
import { PartnerRepository } from '~/infrastructure/repositories/partnerRepository/partnerRepository';
import { RateLimitRepository } from '~/infrastructure/repositories/rateLimitRepository/rateLimitRepository';
import { RefreshTokenRepository } from '~/infrastructure/repositories/refreshTokenRepository/refreshTokenRepository';
import CaseModel from '~/src/infrastructure/models/case.model';
import { BrandingInfo } from '~/src/infrastructure/models/foundation-info/foundationInfoBranding';
import { ContactInfo } from '~/src/infrastructure/models/foundation-info/foundationInfoContact';
import FundModel from '~/src/infrastructure/models/fund.model';
import { MediaMentionModel } from '~/src/infrastructure/models/mediaMention.model';
import PaymentDetailsModel from '~/src/infrastructure/models/paymentDetails.model';
import ResearchWorkModel from '~/src/infrastructure/models/researchWork.model';
import { CaseRepository } from '~/src/infrastructure/repositories/caseRepository/caseRepository';
import { ContactsRepository } from '~/src/infrastructure/repositories/contactsRepository/contactsRepository';
import { FundRepository } from '~/src/infrastructure/repositories/fundRepository/fundRepository';
import { PaymentDetailsRepository } from '~/src/infrastructure/repositories/paymentDetailsRepository/paymentDetailsRepository';
import { ResearchWorkRepository } from '~/src/infrastructure/repositories/researchWorkRepository/researchWorkRepository';
import { createFundLoader } from '~/src/interfaces/graphql/resolvers/case/fundLoader';

export type RepositoriesModule = {
  assetsRepository: ReturnType<typeof AssetRepository>;
  adminRepository: ReturnType<typeof AdminRepository>;
  refreshTokenRepository: ReturnType<typeof RefreshTokenRepository>;
  pageRepository: ReturnType<typeof PageRepository>;
  newsRepository: ReturnType<typeof NewsRepository>;
  mediaMentionsRepository: ReturnType<typeof MediaMentionsRepository>;
  eventsRepository: ReturnType<typeof EventsRepository>;
  rateLimitRepository: ReturnType<typeof RateLimitRepository>;
  opusRepository: ReturnType<typeof OpusRepository>;
  compositionsRepository: ReturnType<typeof CompositionRepository>;
  fundRepository: ReturnType<typeof FundRepository>;
  caseRepository: ReturnType<typeof CaseRepository>;
  contactsRepository: ReturnType<typeof ContactsRepository>;
  fundLoader: ReturnType<typeof createFundLoader>;
  researchWorkRepository: ReturnType<typeof ResearchWorkRepository>;
  paymentDetailsRepository: ReturnType<typeof PaymentDetailsRepository>;
  faqRepository: ReturnType<typeof FaqRepository>;
  partnerRepository: ReturnType<typeof PartnerRepository>;
};

export const registerRepositories = (container: AwilixContainer) => {
  container.register({
    AssetModel: asValue(assetModel),
    PageModel: asValue(PageModel),
    DraftPageModel: asValue(DraftPageModel),
    NewsModel: asValue(NewsModel),
    MediaMentionsModel: asValue(MediaMentionModel),
    EventModel: asValue(EventModel),
    OpusModel: asValue(OpusModel),
    CompositionModel: asValue(CompositionModel),
    GenreModel: asValue(GenreModel),
    CategoryModel: asValue(CategoryModel),
    FundModel: asValue(FundModel),
    CaseModel: asValue(CaseModel),
    ContactInfo: asValue(ContactInfo),
    BrandingInfo: asValue(BrandingInfo),
    ResearchWorkModel: asValue(ResearchWorkModel),
    RateLimitModel: asValue(RateLimit),
    PaymentDetailsModel: asValue(PaymentDetailsModel),
    FaqModel: asValue(FaqModel),
    PartnersModel: asValue(PartnersModel),

    adminRepository: asFunction(AdminRepository).scoped(),
    refreshTokenRepository: asFunction(RefreshTokenRepository).scoped(),

    pageRepository: asFunction(PageRepository).scoped(),
    newsRepository: asFunction(NewsRepository).scoped(),
    mediaMentionsRepository: asFunction(MediaMentionsRepository).scoped(),
    eventsRepository: asFunction(EventsRepository).scoped(),
    opusRepository: asFunction(OpusRepository).scoped(),
    compositionsRepository: asFunction(CompositionRepository).scoped(),
    assetsRepository: asFunction(AssetRepository).scoped(),
    rateLimitRepository: asFunction(RateLimitRepository).scoped(),
    fundRepository: asFunction(FundRepository).scoped(),
    caseRepository: asFunction(CaseRepository).scoped(),
    fundLoader: asFunction(createFundLoader).scoped(),
    contactsRepository: asFunction(ContactsRepository).scoped(),
    researchWorkRepository: asFunction(ResearchWorkRepository).scoped(),
    paymentDetailsRepository: asFunction(PaymentDetailsRepository).scoped(),
    faqRepository: asFunction(FaqRepository).scoped(),
    partnerRepository: asFunction(PartnerRepository).scoped()
  });
};
