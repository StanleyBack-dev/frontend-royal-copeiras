import { executeGraphql } from "../../../../shared/http/graphql-client.js";
import { EVENT_ROSTER_ENTRY_FIELDS } from "./event-roster-entry.fields.js";

export class GetEventRosterService {
  async execute(userId, idEvents, context = {}) {
    const query = `
      query GetEventRoster($input: GetEventRosterInputDto!) {
        getEventRoster(input: $input) {
          success
          message
          code
          data {
            idEvents
            entries {
              ${EVENT_ROSTER_ENTRY_FIELDS}
            }
          }
        }
      }
    `;

    const data = await executeGraphql({
      query,
      variables: { input: { idEvents } },
      userId,
      authorization: context.authorization,
      cookieHeader: context.cookieHeader,
      requestId: context.requestId,
    });

    return data.getEventRoster;
  }
}
