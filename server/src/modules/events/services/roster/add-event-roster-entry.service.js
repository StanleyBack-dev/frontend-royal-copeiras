import { executeGraphql } from "../../../../shared/http/graphql-client.js";
import { EVENT_ROSTER_ENTRY_FIELDS } from "./event-roster-entry.fields.js";

export class AddEventRosterEntryService {
  async execute(userId, input, context = {}) {
    const mutation = `
      mutation AddEventRosterEntry($input: AddEventRosterEntryInputDto!) {
        addEventRosterEntry(input: $input) {
          success
          message
          code
          data {
            ${EVENT_ROSTER_ENTRY_FIELDS}
          }
        }
      }
    `;

    const data = await executeGraphql({
      query: mutation,
      variables: { input },
      userId,
      authorization: context.authorization,
      cookieHeader: context.cookieHeader,
      requestId: context.requestId,
    });

    return data.addEventRosterEntry;
  }
}
