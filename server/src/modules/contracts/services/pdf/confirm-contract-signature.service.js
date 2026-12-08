import { executeContractActivationMutation } from "../shared/contract-activation-mutation.js";

export class ConfirmContractSignatureService {
  async execute(userId, idContracts, context = {}) {
    return executeContractActivationMutation(
      {
        name: "confirmContractSignature",
        inputType: "ConfirmContractSignatureInputDto",
      },
      userId,
      idContracts,
      context,
    );
  }
}
