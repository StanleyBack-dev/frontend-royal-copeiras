import { executeGraphql } from "../../../../shared/http/graphql-client.js";

export class ApplyEventRosterService {
  async execute(userId, idEvents, context = {}) {
    const mutation = `
      mutation ApplyEventRoster($input: ApplyEventRosterInputDto!) {
        applyEventRoster(input: $input) {
          success
          message
          code
          data {
            idEvents
            filledSlots
            alreadyInSlots
            withoutSlot
            skippedInactive
            openSlots
          }
        }
      }
    `;

    const data = await executeGraphql({
      query: mutation,
      variables: { input: { idEvents } },
      userId,
      authorization: context.authorization,
      cookieHeader: context.cookieHeader,
      requestId: context.requestId,
    });

    return data.applyEventRoster;
  }
}
