import { ConfirmContractSignatureService } from "../../services/pdf/confirm-contract-signature.service.js";
import { buildContractActivationController } from "./contract-activation.controller.js";

export function confirmContractSignatureController() {
  return buildContractActivationController(
    new ConfirmContractSignatureService(),
  );
}
