import type { Contract } from "../../../api/contracts/schema";
import type { ComboboxOption } from "../../../design-system";

export function toContractOption(contract: Contract): ComboboxOption {
  return { value: contract.idContracts, label: contract.contractNumber };
}
