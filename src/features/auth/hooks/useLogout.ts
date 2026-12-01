import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthApiError } from "../../../api/auth/methods/http-error";
import { authRoutePaths } from "../../../router/navigation/paths";
import { useToast } from "../../../shared/toast/useToast";
import { useAuthSession } from "../context/useAuthSession";
import { logoutCurrentSession } from "../services/auth.service";

export function useLogout() {
  const navigate = useNavigate();
  const { clearSession } = useAuthSession();
  const { showSuccess, showError } = useToast();
  const [loggingOut, setLoggingOut] = useState(false);

  async function logout() {
    setLoggingOut(true);

    try {
      await logoutCurrentSession();
      showSuccess("Sessão encerrada", "Logout realizado com sucesso.");
    } catch (error) {
      const message =
        error instanceof AuthApiError || error instanceof Error
          ? error.message
          : "Não foi possível encerrar a sessão no servidor.";

      showError("Logout parcial", message);
    } finally {
      clearSession();
      setLoggingOut(false);
      navigate(authRoutePaths.login, { replace: true });
    }
  }

  return { logout, loggingOut };
}
