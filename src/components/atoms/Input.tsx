import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import {
  cn,
  inputClasses,
  invalidFieldClasses,
  labelClasses,
} from "@/design-system";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  labelClassName?: string;
  wrapperClassName?: string;
  error?: string;
  trailing?: ReactNode;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      labelClassName,
      wrapperClassName,
      error,
      trailing,
      className,
      id,
      ...props
    },
    ref,
  ) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const errorId = `${inputId}-error`;

    return (
      <div className={wrapperClassName}>
        {label ? (
          <label htmlFor={inputId} className={cn(labelClasses, labelClassName)}>
            {label}
          </label>
        ) : null}
        <div className="relative">
          <input
            ref={ref}
            id={inputId}
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={error ? errorId : undefined}
            {...props}
            className={cn(
              inputClasses,
              trailing && "!pr-11",
              error && invalidFieldClasses,
              className,
            )}
          />
          {trailing ? (
            <div className="absolute inset-y-0 right-0 flex items-center pr-3">
              {trailing}
            </div>
          ) : null}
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

Input.displayName = "Input";
export default Input;
