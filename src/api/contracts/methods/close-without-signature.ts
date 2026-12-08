import {
  postContractActivation,
  type ContractActivationResult,
} from "./contract-activation";

export function closeContractWithoutSignature(
  idContracts: string,
): Promise<ContractActivationResult> {
  return postContractActivation(idContracts, "close-without-signature");
}
