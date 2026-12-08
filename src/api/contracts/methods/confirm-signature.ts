import {
  postContractActivation,
  type ContractActivationResult,
} from "./contract-activation";

export function confirmContractSignature(
  idContracts: string,
): Promise<ContractActivationResult> {
  return postContractActivation(idContracts, "confirm-signature");
}
