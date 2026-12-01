import { Fragment } from "react";
import type { ChangeEvent, FormEvent, ReactNode } from "react";
import Checkbox from "@/components/atoms/Checkbox";
import Input from "@/components/atoms/Input";
import Select from "@/components/atoms/Select";
import Textarea from "@/components/atoms/Textarea";
import FormActionBar from "@/components/molecules/FormActionBar";
import { Button, Card } from "@/design-system";

export interface FormField {
  name: string;
  label: string;
  type?: string;
  options?: { value: string; label: string }[];
  placeholder?: string;
  required?: boolean;
  readOnly?: boolean;
  disabled?: boolean;
  maxLength?: number;
  inputMode?:
    | "text"
    | "email"
    | "tel"
    | "search"
    | "url"
    | "none"
    | "numeric"
    | "decimal";
  colSpan?: 1 | 2;
  as?: "input" | "select" | "textarea";
}

export interface GenericFormProps<T> {
  fields: FormField[];
  values: T;
  setValues: (values: T) => void;
  onSubmit: (e: FormEvent) => void;
  errors?: Partial<Record<Extract<keyof T, string>, string>>;
  saving?: boolean;
  submitDisabled?: boolean;
  onCancel?: () => void;
  contentAfterFieldName?: string;
  contentAfterField?: ReactNode;
  children?: ReactNode;
  /** Renders without the card frame, e.g. inside a modal. */
  bare?: boolean;
}

type FieldChange = ChangeEvent<
  HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
>;

function FormFieldControl({
  field,
  value,
  error,
  onChange,
}: {
  field: FormField;
  value: unknown;
  error?: string;
  onChange: (event: FieldChange) => void;
}) {
  const wrapperClassName = field.colSpan === 2 ? "md:col-span-2" : undefined;

  if (field.type === "checkbox") {
    return (
      <Checkbox
        className="md:col-span-2"
        label={field.label}
        name={field.name}
        checked={Boolean(value)}
        onChange={onChange}
        disabled={field.disabled}
        error={error}
      />
    );
  }

  const common = {
    label: field.required ? `${field.label} *` : field.label,
    name: field.name,
    value: value as string | number | undefined,
    onChange,
    required: field.required,
    disabled: field.disabled,
    error,
    wrapperClassName,
  };

  if (field.as === "select" && field.options) {
    return (
      <Select {...common}>
        {field.options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </Select>
    );
  }

  if (field.as === "textarea") {
    return (
      <Textarea
        {...common}
        rows={3}
        placeholder={field.placeholder}
        readOnly={field.readOnly}
        maxLength={field.maxLength}
      />
    );
  }

  return (
    <Input
      {...common}
      type={field.type || "text"}
      placeholder={field.placeholder}
      readOnly={field.readOnly}
      maxLength={field.maxLength}
      inputMode={field.inputMode}
    />
  );
}

export default function GenericForm<T extends object>({
  fields,
  values,
  setValues,
  onSubmit,
  errors,
  saving = false,
  submitDisabled = false,
  onCancel,
  contentAfterFieldName,
  contentAfterField,
  children,
  bare = false,
}: GenericFormProps<T>) {
  const valuesRecord = values as Record<string, unknown>;
  const errorsRecord = (errors ?? {}) as Record<string, string | undefined>;

  function handleChange({ target }: FieldChange) {
    const value =
      target instanceof HTMLInputElement && target.type === "checkbox"
        ? target.checked
        : target.value;

    setValues({ ...values, [target.name]: value });
  }

  const grid =
    fields.length > 0 ? (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {fields.map((field) => (
          <Fragment key={field.name}>
            <FormFieldControl
              field={field}
              value={valuesRecord[field.name]}
              error={errorsRecord[field.name]}
              onChange={handleChange}
            />
            {contentAfterFieldName === field.name && contentAfterField ? (
              <div className="md:col-span-2">{contentAfterField}</div>
            ) : null}
          </Fragment>
        ))}
      </div>
    ) : null;

  const actions = (
    <>
      {onCancel ? (
        <Button variant="cancel" onClick={onCancel} disabled={saving}>
          Cancelar
        </Button>
      ) : null}
      <Button type="submit" loading={saving} disabled={submitDisabled}>
        {saving ? "Salvando..." : "Salvar"}
      </Button>
    </>
  );

  return (
    <form className="w-full" onSubmit={onSubmit}>
      {bare ? (
        <>
          {grid}
          {children ? <div className="mt-6">{children}</div> : null}
          <div className="mt-6 grid auto-cols-fr grid-flow-col gap-2 sm:flex sm:justify-end">
            {actions}
          </div>
        </>
      ) : (
        <>
          {grid ? <Card className="p-4 sm:p-6">{grid}</Card> : null}
          {/* The other sections bring their own frame. */}
          {children ? (
            <div className={grid ? "mt-4 space-y-4" : undefined}>
              {children}
            </div>
          ) : null}
          <FormActionBar>{actions}</FormActionBar>
        </>
      )}
    </form>
  );
}
