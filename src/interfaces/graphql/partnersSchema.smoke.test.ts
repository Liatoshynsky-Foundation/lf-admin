import { loadFilesSync } from '@graphql-tools/load-files';
import { mergeTypeDefs } from '@graphql-tools/merge';
import { makeExecutableSchema } from '@graphql-tools/schema';

describe('GraphQL schema (partners SDL wiring)', () => {
  it('exposes the partners query and mutation', () => {
    const typeDefs = mergeTypeDefs(loadFilesSync('src/interfaces/graphql/schemas/**/*.graphql'));
    const schema = makeExecutableSchema({ typeDefs });

    expect(schema.getType('PartnerItem')).toBeDefined();
    expect(schema.getType('PartnerItemInput')).toBeDefined();
    expect(schema.getQueryType()?.getFields().partnerItems).toBeDefined();
    expect(schema.getMutationType()?.getFields().updatePartnerItems).toBeDefined();
  });
});
