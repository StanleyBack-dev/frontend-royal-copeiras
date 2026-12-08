import { executeGraphql } from "../../../../shared/http/graphql-client.js";

/**
 * Runs a mutation that activates a contract, taking `{ idContracts }` and
 * answering a success response.
 */
export async function executeContractActivationMutation(
  { name, inputType },
  userId,
  idContracts,
  context = {},
) {
  const mutation = `
    mutation ActivateContract($input: ${inputType}!) {
      ${name}(input: $input) {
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

  return data[name];
}
