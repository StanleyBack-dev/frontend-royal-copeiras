import { CloseContractWithoutSignatureService } from "../../services/pdf/close-contract-without-signature.service.js";
import { buildContractActivationController } from "./contract-activation.controller.js";

export function closeContractWithoutSignatureController() {
  return buildContractActivationController(
    new CloseContractWithoutSignatureService(),
  );
}
