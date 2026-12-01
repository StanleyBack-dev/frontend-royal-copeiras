import { ShieldAlert } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button, Card, CardBody } from "../design-system";
import { routePaths, utilityRoutePaths } from "../router/navigation";
import {
  getDeniedReasonMessage,
  getDeniedViewLabel,
  type AccessDeniedRouteState,
} from "../features/auth/model/access-denied";

export default function AccessDenied() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = (location.state ?? {}) as AccessDeniedRouteState;
  const deniedViewLabel = getDeniedViewLabel(state.deniedView);
  const deniedReasonMessage = getDeniedReasonMessage(state.reasonCode);

  return (
    <div className="mx-auto w-full max-w-3xl py-10">
      <Card>
        <CardBody className="sm:p-8">
          <div className="mb-4 inline-flex rounded-full bg-danger-soft p-3 text-danger">
            <ShieldAlert size={24} />
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-fg">
            Acesso negado
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            {state.reasonCode === "PAGE_PERMISSION"
              ? `Você não possui permissão para acessar ${deniedViewLabel}.`
              : "Seu acesso a esta área foi bloqueado."}
          </p>

          <p className="mt-2 text-sm leading-relaxed text-muted">
            {deniedReasonMessage}
          </p>

          {state.deniedPathname ? (
            <p className="mt-3 break-all rounded-md bg-surface-muted px-3 py-2 text-xs text-muted">
              Caminho solicitado: {state.deniedPathname}
            </p>
          ) : null}

          <div className="mt-6 flex flex-wrap gap-3">
            <Button onClick={() => navigate(routePaths.dashboard)}>
              Ir para o painel
            </Button>
            <Button
              variant="secondary"
              onClick={() =>
                navigate(utilityRoutePaths.accessDenied, { replace: true })
              }
            >
              Atualizar
            </Button>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
