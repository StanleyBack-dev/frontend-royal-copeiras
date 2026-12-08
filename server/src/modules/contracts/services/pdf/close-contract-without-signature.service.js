import { executeContractActivationMutation } from "../shared/contract-activation-mutation.js";

export class CloseContractWithoutSignatureService {
  async execute(userId, idContracts, context = {}) {
    return executeContractActivationMutation(
      {
        name: "closeContractWithoutSignature",
        inputType: "CloseContractWithoutSignatureInputDto",
      },
      userId,
      idContracts,
      context,
    );
  }
}
