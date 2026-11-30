import { executeGraphql } from "../../../../shared/http/graphql-client.js";

export class CloseContractWithoutSignatureService {
  async execute(userId, idContracts, context = {}) {
    const mutation = `
      mutation CloseContractWithoutSignature($input: CloseContractWithoutSignatureInputDto!) {
        closeContractWithoutSignature(input: $input) {
          success
          message
          code
        }
      }
    `;

    const data = await executeGraphql({
      query: mutation,
      variables: { input: { idContracts } },
      userId,
      authorization: context.authorization,
      cookieHeader: context.cookieHeader,
      requestId: context.requestId,
      idempotencyKey: context.idempotencyKey,
      // A timed-out attempt may still be running, so it is never repeated here;
      // the caller repeats it with the same Idempotency-Key.
      maxRetries: 0,
    });

    return data.closeContractWithoutSignature;
  }
}
