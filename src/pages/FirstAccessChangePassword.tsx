import { useNavigate } from "react-router-dom";
import Button from "../components/atoms/Button";
import PasswordInput from "../components/molecules/PasswordInput";
import AccessTemplate from "../components/templates/access/AccessTemplate";
import {
  changePasswordFirstAccess,
  useAuthSession,
  useChangePasswordForm,
} from "../features/auth";
import { routePaths } from "../router";
import { useToast } from "../shared/toast/useToast";
import { AuthApiError } from "../api/auth/methods/http-error";

export default function FirstAccessChangePassword() {
  const navigate = useNavigate();
  const { showSuccess, showError } = useToast();
  const { markPasswordChanged } = useAuthSession();

  const { form, errors, submitting, updateField, submit } =
    useChangePasswordForm({
      onSuccess: async ({ currentPassword, newPassword }) => {
        try {
          await changePasswordFirstAccess({
            currentPassword,
            newPassword,
          });

          markPasswordChanged();

          showSuccess(
            "Senha atualizada",
            "Sua senha foi alterada com sucesso.",
          );

          navigate(routePaths.dashboard, { replace: true });
        } catch (error) {
          const message =
            error instanceof AuthApiError || error instanceof Error
              ? error.message
              : "Não foi possível atualizar sua senha.";

          showError("Falha ao alterar senha", message);
        }
      },
    });

  return (
    <AccessTemplate
      title="Alteração obrigatória de senha"
      description="No primeiro acesso, você precisa alterar sua senha temporária."
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
        className="flex flex-col gap-5"
        noValidate
      >
        <PasswordInput
          label="Senha atual"
          value={form.currentPassword}
          onChange={(e) => updateField("currentPassword", e.target.value)}
          error={errors.currentPassword}
          autoComplete="current-password"
        />

        <PasswordInput
          label="Nova senha"
          value={form.newPassword}
          onChange={(e) => updateField("newPassword", e.target.value)}
          error={errors.newPassword}
          autoComplete="new-password"
        />

        <PasswordInput
          label="Confirmar nova senha"
          value={form.confirmNewPassword}
          onChange={(e) => updateField("confirmNewPassword", e.target.value)}
          error={errors.confirmNewPassword}
          autoComplete="new-password"
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          loading={submitting}
          className="w-full"
        >
          Atualizar senha
        </Button>
      </form>
    </AccessTemplate>
  );
}
