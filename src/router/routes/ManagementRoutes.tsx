import { lazy, Suspense } from "react";
import type { ComponentType } from "react";
import { Navigate, Route } from "react-router-dom";
import { CustomersProviderOutlet } from "../../features/customers";
import { EmployeesProviderOutlet } from "../../features/employees";
import { PositionsProviderOutlet } from "../../features/positions";
import { SuppliesProviderOutlet } from "../../features/supplies";
import { UsersProviderOutlet } from "../../features/users";
import RequirePageAccessRoute from "../../features/auth/guards/RequirePageAccessRoute";
import LegacyEditRedirect from "./LegacyEditRedirect";
import {
  customerRoutePaths,
  employeeRoutePaths,
  positionRoutePaths,
  supplyRoutePaths,
  userRoutePaths,
} from "../navigation";

const CustomerForm = lazy(() => import("../../pages/customers/CustomerForm"));
const Customers = lazy(() => import("../../pages/customers/Customers"));
const EmployeeForm = lazy(() => import("../../pages/employees/EmployeeForm"));
const Employees = lazy(() => import("../../pages/employees/Employees"));
const PositionForm = lazy(() => import("../../pages/positions/PositionForm"));
const Positions = lazy(() => import("../../pages/positions/Positions"));
const SupplyForm = lazy(() => import("../../pages/supplies/SupplyForm"));
const Supplies = lazy(() => import("../../pages/supplies/Supplies"));
const UserForm = lazy(() => import("../../pages/users/UserForm"));
const Users = lazy(() => import("../../pages/users/Users"));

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
  ProviderOutlet: ComponentType<{ userId: string }>;
}

function UserScopedProviderRoute({
  userId,
  loginPath,
  ProviderOutlet,
}: UserScopedProviderRouteProps) {
  if (!userId) {
    return <Navigate to={loginPath} replace />;
  }

  return <ProviderOutlet userId={userId} />;
}

interface ManagementRoutesProps {
  userId?: string;
  loginPath: string;
}

export function ManagementRoutes({ userId, loginPath }: ManagementRoutesProps) {
  return (
    <>
      <Route element={<RequirePageAccessRoute view="clients" />}>
        <Route
          element={
            <UserScopedProviderRoute
              userId={userId}
              loginPath={loginPath}
              ProviderOutlet={CustomersProviderOutlet}
            />
          }
        >
          <Route
            path={customerRoutePaths.list}
            element={withPageSuspense(<Customers />)}
          />
          <Route
            path={customerRoutePaths.create}
            element={<Navigate to={customerRoutePaths.list} replace />}
          />
          <Route
            path={customerRoutePaths.edit()}
            element={withPageSuspense(<CustomerForm mode="edit" />)}
          />
        </Route>
      </Route>
      <Route
        path={customerRoutePaths.legacyList}
        element={<Navigate to={customerRoutePaths.list} replace />}
      />
      <Route
        path={customerRoutePaths.legacyCreate}
        element={<Navigate to={customerRoutePaths.list} replace />}
      />
      <Route
        path={customerRoutePaths.legacyEdit()}
        element={<LegacyEditRedirect to={customerRoutePaths.edit} />}
      />

      <Route element={<RequirePageAccessRoute view="employees" />}>
        <Route
          element={
            <UserScopedProviderRoute
              userId={userId}
              loginPath={loginPath}
              ProviderOutlet={EmployeesProviderOutlet}
            />
          }
        >
          <Route
            path={employeeRoutePaths.list}
            element={withPageSuspense(<Employees />)}
          />
          <Route
            path={employeeRoutePaths.create}
            element={withPageSuspense(<EmployeeForm mode="create" />)}
          />
          <Route
            path={employeeRoutePaths.edit()}
            element={withPageSuspense(<EmployeeForm mode="edit" />)}
          />
        </Route>
      </Route>
      <Route
        path={employeeRoutePaths.legacyList}
        element={<Navigate to={employeeRoutePaths.list} replace />}
      />
      <Route
        path={employeeRoutePaths.legacyCreate}
        element={<Navigate to={employeeRoutePaths.create} replace />}
      />
      <Route
        path={employeeRoutePaths.legacyEdit()}
        element={<LegacyEditRedirect to={employeeRoutePaths.edit} />}
      />

      <Route element={<RequirePageAccessRoute view="positions" />}>
        <Route
          element={
            <UserScopedProviderRoute
              userId={userId}
              loginPath={loginPath}
              ProviderOutlet={PositionsProviderOutlet}
            />
          }
        >
          <Route
            path={positionRoutePaths.list}
            element={withPageSuspense(<Positions />)}
          />
          <Route
            path={positionRoutePaths.create}
            element={withPageSuspense(<PositionForm mode="create" />)}
          />
          <Route
            path={positionRoutePaths.edit()}
            element={withPageSuspense(<PositionForm mode="edit" />)}
          />
        </Route>
      </Route>
      <Route
        path={positionRoutePaths.legacyList}
        element={<Navigate to={positionRoutePaths.list} replace />}
      />
      <Route
        path={positionRoutePaths.legacyCreate}
        element={<Navigate to={positionRoutePaths.create} replace />}
      />
      <Route
        path={positionRoutePaths.legacyEdit()}
        element={<LegacyEditRedirect to={positionRoutePaths.edit} />}
      />

      <Route element={<RequirePageAccessRoute view="supplies" />}>
        <Route
          element={
            <UserScopedProviderRoute
              userId={userId}
              loginPath={loginPath}
              ProviderOutlet={SuppliesProviderOutlet}
            />
          }
        >
          <Route
            path={supplyRoutePaths.list}
            element={withPageSuspense(<Supplies />)}
          />
          <Route
            path={supplyRoutePaths.create}
            element={withPageSuspense(<SupplyForm mode="create" />)}
          />
          <Route
            path={supplyRoutePaths.edit()}
            element={withPageSuspense(<SupplyForm mode="edit" />)}
          />
        </Route>
      </Route>
      <Route
        path={supplyRoutePaths.legacyList}
        element={<Navigate to={supplyRoutePaths.list} replace />}
      />
      <Route
        path={supplyRoutePaths.legacyCreate}
        element={<Navigate to={supplyRoutePaths.create} replace />}
      />
      <Route
        path={supplyRoutePaths.legacyEdit()}
        element={<LegacyEditRedirect to={supplyRoutePaths.edit} />}
      />

      <Route element={<RequirePageAccessRoute view="users" />}>
        <Route
          element={
            <UserScopedProviderRoute
              userId={userId}
              loginPath={loginPath}
              ProviderOutlet={UsersProviderOutlet}
            />
          }
        >
          <Route
            path={userRoutePaths.list}
            element={withPageSuspense(<Users />)}
          />
          <Route
            path={userRoutePaths.create}
            element={withPageSuspense(<UserForm mode="create" />)}
          />
          <Route
            path={userRoutePaths.edit()}
            element={withPageSuspense(<UserForm mode="edit" />)}
          />
        </Route>
      </Route>
      <Route
        path={userRoutePaths.legacyList}
        element={<Navigate to={userRoutePaths.list} replace />}
      />
      <Route
        path={userRoutePaths.legacyCreate}
        element={<Navigate to={userRoutePaths.create} replace />}
      />
      <Route
        path={userRoutePaths.legacyEdit()}
        element={<LegacyEditRedirect to={userRoutePaths.edit} />}
      />
    </>
  );
}
