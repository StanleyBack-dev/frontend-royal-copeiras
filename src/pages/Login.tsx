import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { loginWithPassword, useLoginForm } from "../features/auth";
import Input from "../components/atoms/Input";
import Button from "../components/atoms/Button";
import Checkbox from "../components/atoms/Checkbox";
import PasswordInput from "../components/molecules/PasswordInput";
import AccessTemplate from "../components/templates/access/AccessTemplate";
import { useToast } from "../shared/toast/useToast";
import { authRoutePaths, routePaths } from "../router";
import { useAuthSession } from "../features/auth";
import { AuthApiError } from "../api/auth/methods/http-error";

export default function Login() {
  const navigate = useNavigate();
  const { showError, showSuccess, showToast } = useToast();
  const {
    setSession,
    isAuthenticated,
    requiresPasswordChange,
    isInitializing,
  } = useAuthSession();

  useEffect(() => {
    if (isInitializing || !isAuthenticated) return;

    navigate(
      requiresPasswordChange
        ? authRoutePaths.firstAccessChangePassword
        : routePaths.dashboard,
      { replace: true },
    );
  }, [isAuthenticated, isInitializing, navigate, requiresPasswordChange]);

  const { form, updateField, errors, submit, submitting } = useLoginForm({
    onSuccess: async ({ identifier, password }) => {
      try {
        const session = await loginWithPassword({
          username: identifier,
          password,
        });

        if (!session.authenticated) {
          showError(
            "Falha no login",
            "Não foi possível autenticar com estas credenciais.",
          );
          return;
        }

        setSession(session);
        showSuccess("Login realizado", `Bem-vindo, ${session.user.name}.`);

        if (session.mustChangePassword) {
          showToast({
            variant: "info",
            title: "Alteração de senha pendente",
            description:
              "Seu usuário requer troca de senha no primeiro acesso.",
          });

          navigate(authRoutePaths.firstAccessChangePassword, {
            replace: true,
          });
          return;
        }

        navigate(routePaths.dashboard, { replace: true });
      } catch (error) {
        const message =
          error instanceof AuthApiError || error instanceof Error
            ? error.message
            : "Não foi possível realizar o login. Tente novamente.";

        showError("Erro ao entrar", message);
      }
    },
  });

  return (
    <AccessTemplate
      title="Acesse sua conta"
      description="Informe seu usuário e sua senha para continuar."
      footer={
        <>
          &copy; {new Date().getFullYear()} Royal Copeiras. Todos os direitos
          reservados.
        </>
      }
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
        noValidate
        className="flex flex-col gap-5"
      >
        <Input
          label="Usuário"
          type="text"
          placeholder="Digite seu usuário"
          value={form.identifier}
          onChange={(e) => updateField("identifier", e.target.value)}
          error={errors.identifier}
          autoComplete="username"
          autoFocus
        />

        <PasswordInput
          label="Senha"
          placeholder="Digite sua senha"
          value={form.password}
          onChange={(e) => updateField("password", e.target.value)}
          error={errors.password}
          autoComplete="current-password"
        />

        <Checkbox
          label="Lembrar meu usuário"
          checked={form.rememberMe}
          onChange={(e) => updateField("rememberMe", e.target.checked)}
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          loading={submitting}
          className="w-full mt-1"
        >
          Entrar
        </Button>

        <button
          type="button"
          className="min-h-11 text-sm font-semibold text-brand-ink hover:underline"
          onClick={() => navigate(authRoutePaths.passwordRecovery)}
        >
          Esqueci minha senha
        </button>
      </form>
    </AccessTemplate>
  );
}
