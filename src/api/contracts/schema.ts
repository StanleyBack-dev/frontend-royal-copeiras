import { z } from "zod";

const nullableStringToOptional = () =>
  z.preprocess(
    (value) => (value == null ? undefined : value),
    z.string().optional(),
  );

const optionalContractText = () =>
  z.preprocess(
    (value) => (value == null ? undefined : value),
    z.string().optional().or(z.literal("")),
  );

/** CONTRATADA identity frozen into the contract (source: company profile). */
export const ContractPartySchema = z.object({
  legalName: optionalContractText(),
  tradeName: optionalContractText(),
  document: optionalContractText(),
  stateRegistration: optionalContractText(),
  municipalRegistration: optionalContractText(),
  email: optionalContractText(),
  phone: optionalContractText(),
  address: optionalContractText(),
  addressCity: optionalContractText(),
  addressState: optionalContractText(),
  addressZipCode: optionalContractText(),
  representativeName: optionalContractText(),
  representativeRole: optionalContractText(),
  representativeDocument: optionalContractText(),
  pixKey: optionalContractText(),
  pixKeyType: optionalContractText(),
  issueCity: optionalContractText(),
});

export const ContractPartyPayloadSchema = ContractPartySchema;

export const contractStatusOptions = [
  "draft",
  "generated",
  "pending_signature",
  "signed",
  "closed_without_signature",
  "rejected",
  "expired",
  "canceled",
] as const;

export const ContractSchema = z.object({
  idContracts: z.string(),
  idBudgets: z.string(),
  idLeads: nullableStringToOptional(),
  budgetNumber: z.string(),
  contractNumber: z.string(),
  status: z.enum(contractStatusOptions),
  issueDate: z.string(),
  validUntil: nullableStringToOptional(),
  effectiveDate: nullableStringToOptional(),
  expiresAt: nullableStringToOptional(),
  body: nullableStringToOptional(),
  templateVersion: z.number(),
  retentionUntil: nullableStringToOptional(),
  // Todos os campos de assinatura migrados para SignatureEntity
  sentVia: nullableStringToOptional(),
  sentAt: nullableStringToOptional(),
  notes: nullableStringToOptional(),
  contractor: z.preprocess(
    (value) => (value == null ? undefined : value),
    ContractPartySchema.optional(),
  ),
  /** The event days of its budget (YYYY-MM-DD). */
  eventDates: z.preprocess(
    (value) => (value == null ? undefined : value),
    z.array(z.string()).optional(),
  ),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const CreateContractPayloadSchema = z.object({
  idBudgets: z.string().uuid(),
  status: z.enum(contractStatusOptions).optional(),
  issueDate: z.string().trim().min(1),
  body: z.string().optional().or(z.literal("")),
  notes: z.string().optional().or(z.literal("")),
  contractor: ContractPartyPayloadSchema.optional(),
});

export const UpdateContractPayloadSchema = z.object({
  status: z.enum(contractStatusOptions).optional(),
  effectiveDate: z.string().optional().or(z.literal("")),
  expiresAt: z.string().optional().or(z.literal("")),
  body: z.string().optional().or(z.literal("")),
  templateVersion: z.number().int().min(1).max(99).optional(),
  // Todos os campos de assinatura migrados para SignatureEntity
  sentVia: z.string().optional().or(z.literal("")),
  sentAt: z.string().optional().or(z.literal("")),
  notes: z.string().optional().or(z.literal("")),
  contractor: ContractPartyPayloadSchema.optional(),
});

export type Contract = z.infer<typeof ContractSchema>;
export type ContractParty = z.infer<typeof ContractPartySchema>;
export type ContractStatus = (typeof contractStatusOptions)[number];
export type CreateContractPayload = z.infer<typeof CreateContractPayloadSchema>;
export type UpdateContractPayload = z.infer<typeof UpdateContractPayloadSchema>;
