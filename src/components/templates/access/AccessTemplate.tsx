import type { ReactNode } from "react";
import { BrandMark, BrandWordmark } from "@/components/layout/BrandLogo";
import { Card, CardBody, cn } from "@/design-system";

interface AccessTemplateProps {
  title: string;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  /** For long forms, like the public one. */
  wide?: boolean;
}

/** The frame of the pages outside the app: login, passwords and public form. */
export default function AccessTemplate({
  title,
  description,
  children,
  footer,
  wide = false,
}: AccessTemplateProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-bg">
      <div className="bg-gradient-to-br from-chrome-top to-chrome px-4 pb-24 pt-[max(2.5rem,env(safe-area-inset-top))]">
        <div className="flex items-center justify-center gap-3">
          <BrandMark className="size-12" />
          <BrandWordmark />
        </div>
      </div>

      <main
        className={cn(
          "mx-auto -mt-16 w-full flex-1 px-4 pb-[max(2rem,env(safe-area-inset-bottom))]",
          wide ? "max-w-5xl" : "max-w-md",
        )}
      >
        <Card>
          <CardBody className="sm:p-8">
            <header className="mb-6">
              <h1 className="text-xl font-bold tracking-tight text-fg sm:text-2xl">
                {title}
              </h1>
              {description ? (
                <p className="mt-1.5 text-sm text-muted [overflow-wrap:anywhere]">
                  {description}
                </p>
              ) : null}
            </header>
            {children}
          </CardBody>
        </Card>
        {footer ? (
          <div className="mt-5 text-center text-xs text-muted">{footer}</div>
        ) : null}
      </main>
    </div>
  );
}
