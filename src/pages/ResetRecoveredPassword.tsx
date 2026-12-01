import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../components/atoms/Button";
import PasswordInput from "../components/molecules/PasswordInput";
import AccessTemplate from "../components/templates/access/AccessTemplate";
import { AuthApiError } from "../api/auth/methods/http-error";
import { completePasswordRecovery } from "../features/auth/services/password-recovery.service";
import {
  clearPasswordRecoverySession,
  getPasswordRecoverySession,
} from "../features/auth/utils/passwordRecoveryStorage";
import { authRoutePaths } from "../router";
import { useToast } from "../shared/toast/useToast";

export default function ResetRecoveredPassword() {
  const navigate = useNavigate();
  const { showError, showSuccess } = useToast();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<{
    newPassword?: string;
    confirmPassword?: string;
  }>({});
  const [recoverySession, setRecoverySession] = useState(
    getPasswordRecoverySession(),
  );

  useEffect(() => {
    if (recoverySession) {
      return;
    }

    navigate(authRoutePaths.passwordRecovery, { replace: true });
  }, [navigate, recoverySession]);

  if (!recoverySession) {
    return null;
  }

  async function handleSubmit() {
    const currentRecoverySession = recoverySession;

    if (!currentRecoverySession) {
      navigate(authRoutePaths.passwordRecovery, { replace: true });
      return;
    }

    const nextErrors: { newPassword?: string; confirmPassword?: string } = {};

    if (newPassword.length < 8) {
      nextErrors.newPassword = "A nova senha deve ter pelo menos 8 caracteres";
    }

    if (confirmPassword !== newPassword) {
      nextErrors.confirmPassword = "As senhas não conferem";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      await completePasswordRecovery(
        currentRecoverySession.recoveryToken,
        newPassword,
      );
      clearPasswordRecoverySession();
      showSuccess(
        "Senha redefinida",
        "Sua senha foi atualizada. Faça login com a nova senha.",
      );
      navigate(authRoutePaths.login, { replace: true });
    } catch (error) {
      const message =
        error instanceof AuthApiError || error instanceof Error
          ? error.message
          : "Não foi possível redefinir a senha.";

      if (
        error instanceof AuthApiError &&
        error.code === "AUTH_PASSWORD_RECOVERY_NOT_ALLOWED"
      ) {
        clearPasswordRecoverySession();
        setRecoverySession(null);
      }

      showError("Falha ao redefinir senha", message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AccessTemplate
      title="Definir nova senha"
      description={`Escolha uma nova senha para a conta ${recoverySession.email}.`}
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void handleSubmit();
        }}
        className="flex flex-col gap-5"
        noValidate
      >
        <PasswordInput
          label="Nova senha"
          value={newPassword}
          onChange={(event) => setNewPassword(event.target.value)}
          error={errors.newPassword}
          autoComplete="new-password"
          autoFocus
        />

        <PasswordInput
          label="Confirmar nova senha"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          error={errors.confirmPassword}
          autoComplete="new-password"
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          loading={submitting}
          className="w-full"
        >
          Salvar nova senha
        </Button>
      </form>
    </AccessTemplate>
  );
}
