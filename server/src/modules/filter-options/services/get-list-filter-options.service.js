import { executeGraphql } from "../../../shared/http/graphql-client.js";

export class GetListFilterOptionsService {
  async execute(userId, list, context = {}) {
    const query = `
      query ListFilterOptions($list: FilterOptionsList!) {
        listFilterOptions(list: $list) {
          leads { value label description }
          customers { value label description }
          budgets { value label description }
          contracts { value label description }
          events { value label description }
        }
      }
    `;

    const data = await executeGraphql({
      query,
      variables: { list },
      userId,
      authorization: context.authorization,
      cookieHeader: context.cookieHeader,
      requestId: context.requestId,
    });

    return data.listFilterOptions;
  }
}
