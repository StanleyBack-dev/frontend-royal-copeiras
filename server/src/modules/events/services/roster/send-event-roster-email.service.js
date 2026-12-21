import { executeGraphql } from "../../../../shared/http/graphql-client.js";

export class SendEventRosterEmailService {
  async execute(userId, input, context = {}) {
    const mutation = `
      mutation SendEventRosterEmail($input: SendEventRosterEmailInputDto!) {
        sendEventRosterEmail(input: $input) {
          success
          message
          code
          data {
            idEvents
            sentCount
            employeesWithoutEmail
            failedEmails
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

    return data.sendEventRosterEmail;
  }
}
