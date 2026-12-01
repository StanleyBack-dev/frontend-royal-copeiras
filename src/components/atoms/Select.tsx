import {
  forwardRef,
  useId,
  type ReactNode,
  type SelectHTMLAttributes,
} from "react";
import { ChevronDown } from "lucide-react";
import {
  cn,
  inputClasses,
  invalidFieldClasses,
  labelClasses,
} from "@/design-system";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  labelClassName?: string;
  wrapperClassName?: string;
  children: ReactNode;
  error?: string;
}

const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      label,
      labelClassName,
      wrapperClassName,
      children,
      error,
      className,
      id,
      ...props
    },
    ref,
  ) => {
    const generatedId = useId();
    const selectId = id ?? generatedId;
    const errorId = `${selectId}-error`;

    return (
      <div className={wrapperClassName}>
        {label ? (
          <label
            htmlFor={selectId}
            className={cn(labelClasses, labelClassName)}
          >
            {label}
          </label>
        ) : null}
        <div className="relative">
          <select
            ref={ref}
            id={selectId}
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={error ? errorId : undefined}
            {...props}
            className={cn(
              inputClasses,
              "cursor-pointer appearance-none truncate !pr-9",
              error && invalidFieldClasses,
              className,
            )}
          >
            {children}
          </select>
          <ChevronDown
            aria-hidden
            className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-soft"
          />
        </div>
        {error ? (
          <p id={errorId} className="mt-1 text-xs font-medium text-danger">
            {error}
          </p>
        ) : null}
      </div>
    );
  },
);

Select.displayName = "Select";
export default Select;
