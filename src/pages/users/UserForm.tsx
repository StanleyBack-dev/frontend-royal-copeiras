import { useEffect, useMemo, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Button from "@/components/atoms/Button";
import Checkbox from "@/components/atoms/Checkbox";
import SectionCard from "@/components/organisms/SectionCard";
import RecordFormTemplate from "@/components/templates/form/RecordFormTemplate";
import LoadingOverlay from "@/components/molecules/LoadingOverlay";
import {
  fetchUserPagePermissions,
  getDefaultPagePermissionsByGroup,
  getUserFormFields,
  pagePermissionOptions,
  userUiCopy,
  type UserFormValues,
  useUserForm,
} from "@/features/users";
import type { PageAccessKey } from "@/api/users/schema";
import { useAuthSession } from "@/features/auth";
import { useUsersContext } from "@/features/users/context/useUsersContext";
import { useToast } from "@/shared/toast/useToast";
import { userRoutePaths } from "@/router";
import { getHttpErrorMessage } from "@/api/shared/http-error";
import { formatDateTimeDisplay } from "@/utils/format";

export default function UserForm({ mode }: { mode: "create" | "edit" }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { users, save, saving, unlock } = useUsersContext();
  const { showError } = useToast();
  const { session, setSession } = useAuthSession();
  const { form, editing, errors, loadingUser, setForm, submit } = useUserForm({
    mode,
    id,
    users,
  });

  const isAdminMaster = session?.user.group === "ADMIN_MASTER";

  const currentUserId = session?.user.idUsers;
  const loadedPermissionsForUserRef = useRef<string | null>(null);

  const effectivePermissions = useMemo(
    () => new Set(form.pagePermissions),
    [form.pagePermissions],
  );

  useEffect(() => {
    if (!isAdminMaster || mode !== "create") {
      return;
    }

    if (!form.useGroupDefaults || form.pagePermissions.length > 0) {
      return;
    }

    setForm({
      ...form,
      pagePermissions: getDefaultPagePermissionsByGroup(form.group),
      useGroupDefaults: true,
    });
  }, [form, isAdminMaster, mode, setForm]);

  useEffect(() => {
    if (!isAdminMaster || mode !== "edit") {
      return;
    }

    if (!editing?.idUsers || !currentUserId) {
      return;
    }

    if (loadedPermissionsForUserRef.current === editing.idUsers) {
      return;
    }

    loadedPermissionsForUserRef.current = editing.idUsers;

    void fetchUserPagePermissions(editing.idUsers)
      .then((permissions) => {
        setForm({
          ...form,
          pagePermissions: permissions.effectivePermissions,
          useGroupDefaults: !!permissions.useGroupDefaults,
        });
      })
      .catch((error) => {
        loadedPermissionsForUserRef.current = null;
        const message = getHttpErrorMessage(
          error,
          userUiCopy.errors.loadPermissionsFallback,
        );
        showError(userUiCopy.errors.loadPermissionsFallback, message);
      });
  }, [
    currentUserId,
    editing?.idUsers,
    form,
    isAdminMaster,
    mode,
    setForm,
    showError,
  ]);

  function handleGroupDefaultsToggle(enabled: boolean) {
    setForm({
      ...form,
      useGroupDefaults: enabled,
      pagePermissions: enabled
        ? getDefaultPagePermissionsByGroup(form.group)
        : form.pagePermissions,
    });
  }

  function handlePermissionToggle(permission: PageAccessKey) {
    const hasPermission = effectivePermissions.has(permission);

    if (hasPermission) {
      setForm({
        ...form,
        pagePermissions: form.pagePermissions.filter(
          (item) => item !== permission,
        ),
        useGroupDefaults: false,
      });
      return;
    }

    setForm({
      ...form,
      pagePermissions: [...form.pagePermissions, permission],
      useGroupDefaults: false,
    });
  }

  function handleGroupChange(nextGroup: UserFormValues["group"]) {
    setForm({
      ...form,
      group: nextGroup,
      pagePermissions: form.useGroupDefaults
        ? getDefaultPagePermissionsByGroup(nextGroup)
        : form.pagePermissions,
    });
  }

  async function handleSave(values: UserFormValues) {
    const result = submit(values);

    if (!result.success || !result.payload) {
      showError(
        userUiCopy.errors.invalidFormData,
        (result.errors || [userUiCopy.errors.invalidFormData]).join("\n"),
      );
      return;
    }

    if (!(await save(result.payload, editing))) return;

    if (editing?.idUsers && session?.user.idUsers === editing.idUsers) {
      try {
        setSession(session);
      } catch {
        // best-effort: ignore errors refreshing session
      }
    }

    navigate(userRoutePaths.list);
  }

  async function handleUnlock() {
    if (!editing?.idUsers) return;
    await unlock(editing.idUsers);
  }

  const isLocked =
    editing?.lockedUntil != null && new Date(editing.lockedUntil) > new Date();

  return (
    <>
      <LoadingOverlay
        open={mode === "edit" && !editing && loadingUser}
        label="Carregando usuário..."
      />
      <RecordFormTemplate<UserFormValues>
        title={
          mode === "edit"
            ? userUiCopy.form.editTitle
            : userUiCopy.form.createTitle
        }
        values={form}
        setValues={(next) => {
          const nextValues = next as UserFormValues;

          if (nextValues.group !== form.group) {
            handleGroupChange(nextValues.group);
            return;
          }

          setForm(nextValues);
        }}
        fields={getUserFormFields(form, { isEditing: mode === "edit" })}
        onSubmit={handleSave}
        errors={errors}
        saving={saving}
        onCancel={() => navigate(userRoutePaths.list)}
      >
        {isAdminMaster ? (
          <SectionCard title={userUiCopy.form.labels.pagePermissions}>
            <Checkbox
              label={userUiCopy.form.labels.useGroupDefaults}
              checked={form.useGroupDefaults}
              onChange={(event) =>
                handleGroupDefaultsToggle(event.currentTarget.checked)
              }
              disabled={saving}
            />
            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {pagePermissionOptions.map((option) => (
                <Checkbox
                  key={option.key}
                  label={option.label}
                  checked={effectivePermissions.has(option.key)}
                  onChange={() => handlePermissionToggle(option.key)}
                  disabled={saving || form.useGroupDefaults}
                />
              ))}
            </div>
          </SectionCard>
        ) : null}
        {mode === "edit" ? (
          <SectionCard
            title={userUiCopy.form.labels.unlockUser}
            description={
              editing?.lockedUntil
                ? isLocked
                  ? `Bloqueado até ${formatDateTimeDisplay(editing.lockedUntil)}`
                  : "Não está bloqueado"
                : undefined
            }
          >
            <Button
              type="button"
              variant="secondary"
              disabled={!isLocked}
              loading={saving}
              onClick={() => void handleUnlock()}
            >
              Desbloquear
            </Button>
          </SectionCard>
        ) : null}
      </RecordFormTemplate>
    </>
  );
}
