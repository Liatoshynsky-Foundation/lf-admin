import { authMutation as AdminMutation } from './admin/AuthMutation';
import { authQuery as AuthQuery } from './admin/AuthQuery';
import { AssetsMutation, AssetsQuery } from './assets/Query';
import { CaseMutation } from './case/caseMutation';
import { CaseQuery } from './case/caseQuery';
import { CaseType } from './case/caseType';
import { CompositionsMutation } from './compositions/compositionsMutation';
import { CompositionsQuery } from './compositions/compositionsQuery';
import { ContactsMutation } from './contacts/contactsMutation';
import { ContactsQuery } from './contacts/contactsQuery';
import { EventsMutation } from './events/eventsMutation';
import { EventsQuery } from './events/eventsQuery';
import { FaqMutation } from './faq/faqMutation';
import { FaqQuery } from './faq/faqQuery';
import { FundMutation } from './fund/fundMutation';
import { FundQuery } from './fund/fundQuery';
import { MediaMentionsMutation } from './media-mentions/mediaMentionMutation';
import { MediaMentionsQuery } from './media-mentions/mediaMentionQuery';
import { NewsMutation } from './news/newsMutation';
import { NewsQuery } from './news/newsQuery';
import { OpusMutation } from './opus/opusMutation';
import { OpusQuery } from './opus/opusQuery';
import { PageMutation } from './page/PageMutation';
import { Query as AdminQuery } from './page/Query';
import { PartnersMutation } from './partners/partnersMutation';
import { PartnersQuery } from './partners/partnersQuery';
import { PaymentDetailsMutation } from './payment-details/paymentDetailsMutation';
import { PaymentDetailsQuery } from './payment-details/paymentDetailsQuery';
import { ResearchWorkMutation } from './research-work/researchWorkMutation';
import { ResearchWorkQuery } from './research-work/researchWorkQuery';

export const resolvers = {
  Mutation: {
    ...AdminMutation,
    ...PageMutation,
    ...NewsMutation,
    ...MediaMentionsMutation,
    ...EventsMutation,
    ...OpusMutation,
    ...AssetsMutation,
    ...CompositionsMutation,
    ...CaseMutation,
    ...FundMutation,
    ...ContactsMutation,
    ...ResearchWorkMutation,
    ...PaymentDetailsMutation,
    ...FaqMutation,
    ...PartnersMutation
  },
  Query: {
    ...AdminQuery,
    ...AuthQuery,
    ...NewsQuery,
    ...MediaMentionsQuery,
    ...EventsQuery,
    ...OpusQuery,
    ...AssetsQuery,
    ...CompositionsQuery,
    ...CaseQuery,
    ...FundQuery,
    ...ContactsQuery,
    ...ResearchWorkQuery,
    ...PaymentDetailsQuery,
    ...FaqQuery,
    ...PartnersQuery
  },
  Case: {
    ...CaseType
  }
};
