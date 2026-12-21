import { executeGraphql } from "../../../../shared/http/graphql-client.js";

export class RemoveEventRosterEntryService {
  async execute(userId, idEventRosterEntries, context = {}) {
    const mutation = `
      mutation RemoveEventRosterEntry($input: RemoveEventRosterEntryInputDto!) {
        removeEventRosterEntry(input: $input) {
          success
          message
          code
        }
      }
    `;

    const data = await executeGraphql({
      query: mutation,
      variables: { input: { idEventRosterEntries } },
      userId,
      authorization: context.authorization,
      cookieHeader: context.cookieHeader,
      requestId: context.requestId,
    });

    return data.removeEventRosterEntry;
  }
}
