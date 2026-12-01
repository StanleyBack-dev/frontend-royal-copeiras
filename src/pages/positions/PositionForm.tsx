import { useNavigate, useParams } from "react-router-dom";
import RecordFormTemplate from "@/components/templates/form/RecordFormTemplate";
import LoadingOverlay from "@/components/molecules/LoadingOverlay";
import {
  getPositionFormFields,
  positionUiCopy,
  type PositionFormValues,
  usePositionForm,
} from "@/features/positions";
import { usePositionsContext } from "@/features/positions/context/usePositionsContext";
import { useToast } from "@/shared/toast/useToast";
import { positionRoutePaths } from "@/router";

export default function PositionForm({ mode }: { mode: "create" | "edit" }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { positions, save, saving } = usePositionsContext();
  const { showError } = useToast();
  const { form, editing, errors, loadingPosition, setForm, submit } =
    usePositionForm({
      mode,
      id,
      positions,
    });

  async function handleSave(values: PositionFormValues) {
    const result = submit(values);

    if (!result.success || !result.payload) {
      showError(
        positionUiCopy.errors.invalidFormData,
        (result.errors || [positionUiCopy.errors.invalidFormData]).join("\n"),
      );
      return;
    }

    if (!(await save(result.payload, editing))) return;

    navigate(positionRoutePaths.list);
  }

  return (
    <>
      <LoadingOverlay
        open={mode === "edit" && !editing && loadingPosition}
        label="Carregando cargo..."
      />
      <RecordFormTemplate<PositionFormValues>
        title={
          mode === "edit"
            ? positionUiCopy.form.editTitle
            : positionUiCopy.form.createTitle
        }
        values={form}
        setValues={setForm}
        fields={getPositionFormFields(form, { isEditing: mode === "edit" })}
        onSubmit={handleSave}
        errors={errors}
        saving={saving}
        onCancel={() => navigate(positionRoutePaths.list)}
      />
    </>
  );
}
