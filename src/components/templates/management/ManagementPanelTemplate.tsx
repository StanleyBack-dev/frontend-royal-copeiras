import type { ReactNode } from "react";

interface ManagementPanelTemplateProps {
  title: string;
  description?: string;
  badge?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}

/** The frame of a record's page (create, edit or details). */
export default function ManagementPanelTemplate({
  title,
  description,
  badge,
  actions,
  children,
}: ManagementPanelTemplateProps) {
  return (
    <>
      <header className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-fg sm:text-[28px]">
              {title}
            </h1>
            {badge}
          </div>
          {description ? (
            <p className="mt-1.5 max-w-3xl text-sm text-muted">{description}</p>
          ) : null}
        </div>
        {actions ? <div className="shrink-0">{actions}</div> : null}
      </header>
      {children}
    </>
  );
}
