import type { ReactNode } from "react";
import GenericForm, {
  type FormField,
} from "@/components/organisms/GenericForm";
import ManagementPanelTemplate from "@/components/templates/management/ManagementPanelTemplate";

interface RecordFormTemplateProps<T extends object> {
  title: string;
  description?: string;
  values: T;
  setValues: (values: T) => void;
  fields: FormField[];
  onSubmit: (values: T) => Promise<void>;
  errors?: Partial<Record<Extract<keyof T, string>, string>>;
  saving?: boolean;
  onCancel?: () => void;
  /** More sections of the form, after its fields. */
  children?: ReactNode;
}

/** The page of a record that is just a form. */
export default function RecordFormTemplate<T extends object>({
  title,
  description,
  values,
  onSubmit,
  ...form
}: RecordFormTemplateProps<T>) {
  return (
    <ManagementPanelTemplate title={title} description={description}>
      <GenericForm
        {...form}
        values={values}
        onSubmit={(event) => {
          event.preventDefault();
          void onSubmit(values);
        }}
      />
    </ManagementPanelTemplate>
  );
}
