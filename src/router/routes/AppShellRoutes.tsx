import { lazy, Suspense } from "react";
import type { ComponentType } from "react";
import { useAuthSession } from "@/features/auth";
import { Navigate, Route } from "react-router-dom";
import AppLayout from "../AppLayout";
import LegacyEditRedirect from "./LegacyEditRedirect";
import {
  authRoutePaths,
  budgetRoutePaths,
  contractRoutePaths,
  paymentRoutePaths,
  signatureRoutePaths,
  eventRoutePaths,
  leadRoutePaths,
  publicIntakeRoutePaths,
  routePaths,
  utilityRoutePaths,
} from "../navigation";
import RequirePageAccessRoute from "../../features/auth/guards/RequirePageAccessRoute";
import { BudgetsProviderOutlet } from "../../features/budgets";
import { ContractsProviderOutlet } from "../../features/contracts";
import { PaymentsProviderOutlet } from "../../features/payments";
import { SignaturesProviderOutlet } from "../../features/signatures";
import { LeadsProviderOutlet } from "../../features/leads";
import { EventsProviderOutlet } from "../../features/events";
import { PublicIntakeProviderOutlet } from "../../features/public-intake";
import { ManagementRoutes } from "./ManagementRoutes";

const AccessDenied = lazy(() => import("../../pages/AccessDenied"));
const Dashboard = lazy(() => import("../../pages/Dashboard"));
const BudgetForm = lazy(() => import("../../pages/budgets/BudgetForm"));
const Budgets = lazy(() => import("../../pages/budgets/Budgets"));
const ContractForm = lazy(() => import("../../pages/contracts/ContractForm"));
const Contracts = lazy(() => import("../../pages/contracts/Contracts"));
const Signatures = lazy(() => import("../../pages/signatures/Signatures"));
const Events = lazy(() => import("../../pages/events/Events"));
const EventDetail = lazy(() => import("../../pages/events/EventDetail"));
const PublicIntakeCodes = lazy(
  () => import("../../pages/public-intake/PublicIntakeCodes"),
);
const PaymentForm = lazy(() => import("../../pages/payments/PaymentForm"));
const Payments = lazy(() => import("../../pages/payments/Payments"));
const LeadForm = lazy(() => import("../../pages/leads/LeadForm"));
const Leads = lazy(() => import("../../pages/leads/Leads"));
const Profile = lazy(() => import("../../pages/Profile"));

function withPageSuspense(element: React.ReactNode) {
  return (
    <Suspense fallback={<div className="p-6 text-sm">Carregando...</div>}>
      {element}
    </Suspense>
  );
}

interface UserScopedProviderRouteProps {
  userId?: string;
  loginPath: string;
  ProviderOutlet: ComponentType<{ userId?: string }>;
}

function UserScopedProviderRoute({
  userId,
  loginPath,
  ProviderOutlet,
}: UserScopedProviderRouteProps) {
  const { session } = useAuthSession();

  const resolvedUserId = userId ?? session?.user.idUsers;

  if (!resolvedUserId) {
    return <Navigate to={loginPath} replace />;
  }

  return <ProviderOutlet userId={resolvedUserId} />;
}

interface AppShellRoutesProps {
  userId?: string;
}

export function AppShellRoutes({ userId }: AppShellRoutesProps) {
  return (
    <Route element={<AppLayout />}>
      <Route element={<RequirePageAccessRoute view="dashboard" />}>
        <Route
          path={routePaths.dashboard}
          element={withPageSuspense(<Dashboard />)}
        />
      </Route>
      {ManagementRoutes({ userId, loginPath: authRoutePaths.login })}
      <Route element={<RequirePageAccessRoute view="events" />}>
        <Route
          element={
            <UserScopedProviderRoute
              userId={userId}
              loginPath={authRoutePaths.login}
              ProviderOutlet={EventsProviderOutlet}
            />
          }
        >
          <Route
            path={eventRoutePaths.list}
            element={withPageSuspense(<Events />)}
          />
          <Route
            path={eventRoutePaths.detail()}
            element={withPageSuspense(<EventDetail />)}
          />
        </Route>
      </Route>
      <Route element={<RequirePageAccessRoute view="publicIntake" />}>
        <Route
          element={
            <UserScopedProviderRoute
              userId={userId}
              loginPath={authRoutePaths.login}
              ProviderOutlet={PublicIntakeProviderOutlet}
            />
          }
        >
          <Route
            path={publicIntakeRoutePaths.list}
            element={withPageSuspense(<PublicIntakeCodes />)}
          />
        </Route>
      </Route>
      <Route element={<RequirePageAccessRoute view="leads" />}>
        <Route
          element={
            <UserScopedProviderRoute
              userId={userId}
              loginPath={authRoutePaths.login}
              ProviderOutlet={LeadsProviderOutlet}
            />
          }
        >
          <Route
            path={leadRoutePaths.list}
            element={withPageSuspense(<Leads />)}
          />
          <Route
            path={leadRoutePaths.create}
            element={withPageSuspense(<LeadForm mode="create" />)}
          />
          <Route
            path={leadRoutePaths.edit()}
            element={withPageSuspense(<LeadForm mode="edit" />)}
          />
        </Route>
      </Route>
      <Route
        path={leadRoutePaths.legacyList}
        element={<Navigate to={leadRoutePaths.list} replace />}
      />
      <Route
        path={leadRoutePaths.legacyCreate}
        element={<Navigate to={leadRoutePaths.create} replace />}
      />
      <Route
        path={leadRoutePaths.legacyEdit()}
        element={<LegacyEditRedirect to={leadRoutePaths.edit} />}
      />
      <Route element={<RequirePageAccessRoute view="budgets" />}>
        <Route
          element={
            <UserScopedProviderRoute
              userId={userId}
              loginPath={authRoutePaths.login}
              ProviderOutlet={BudgetsProviderOutlet}
            />
          }
        >
          <Route
            path={budgetRoutePaths.list}
            element={withPageSuspense(<Budgets />)}
          />
          <Route
            path={budgetRoutePaths.create}
            element={withPageSuspense(<BudgetForm mode="create" />)}
          />
          <Route
            path={budgetRoutePaths.edit()}
            element={withPageSuspense(<BudgetForm mode="edit" />)}
          />
        </Route>
      </Route>
      <Route
        path={budgetRoutePaths.legacyList}
        element={<Navigate to={budgetRoutePaths.list} replace />}
      />
      <Route
        path={budgetRoutePaths.legacyCreate}
        element={<Navigate to={budgetRoutePaths.create} replace />}
      />
      <Route
        path={budgetRoutePaths.legacyEdit()}
        element={<LegacyEditRedirect to={budgetRoutePaths.edit} />}
      />
      <Route element={<RequirePageAccessRoute view="contracts" />}>
        <Route
          element={
            <UserScopedProviderRoute
              userId={userId}
              loginPath={authRoutePaths.login}
              ProviderOutlet={ContractsProviderOutlet}
            />
          }
        >
          <Route
            path={contractRoutePaths.list}
            element={withPageSuspense(<Contracts />)}
          />
          <Route
            path={contractRoutePaths.create}
            element={withPageSuspense(<ContractForm mode="create" />)}
          />
          <Route
            path={contractRoutePaths.edit()}
            element={withPageSuspense(<ContractForm mode="edit" />)}
          />
        </Route>
      </Route>
      <Route
        path={contractRoutePaths.legacyList}
        element={<Navigate to={contractRoutePaths.list} replace />}
      />
      <Route
        path={contractRoutePaths.legacyCreate}
        element={<Navigate to={contractRoutePaths.create} replace />}
      />
      <Route
        path={contractRoutePaths.legacyEdit()}
        element={<LegacyEditRedirect to={contractRoutePaths.edit} />}
      />
      <Route element={<RequirePageAccessRoute view="signatures" />}>
        <Route
          element={
            <UserScopedProviderRoute
              userId={userId}
              loginPath={authRoutePaths.login}
              ProviderOutlet={SignaturesProviderOutlet}
            />
          }
        >
          <Route
            path={signatureRoutePaths.list}
            element={withPageSuspense(<Signatures />)}
          />
        </Route>
      </Route>
      <Route element={<RequirePageAccessRoute view="payments" />}>
        <Route
          element={
            <UserScopedProviderRoute
              userId={userId}
              loginPath={authRoutePaths.login}
              ProviderOutlet={PaymentsProviderOutlet}
            />
          }
        >
          <Route
            path={paymentRoutePaths.list}
            element={withPageSuspense(<Payments />)}
          />
          <Route
            path={paymentRoutePaths.create}
            element={withPageSuspense(<PaymentForm mode="create" />)}
          />
          <Route
            path={paymentRoutePaths.edit()}
            element={withPageSuspense(<PaymentForm mode="edit" />)}
          />
        </Route>
      </Route>
      <Route
        path={routePaths.profile}
        element={withPageSuspense(<Profile />)}
      />
      <Route
        path={utilityRoutePaths.accessDenied}
        element={withPageSuspense(<AccessDenied />)}
      />
    </Route>
  );
}
