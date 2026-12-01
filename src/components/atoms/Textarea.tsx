import { forwardRef, useId, type TextareaHTMLAttributes } from "react";
import {
  cn,
  inputClasses,
  invalidFieldClasses,
  labelClasses,
} from "@/design-system";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  labelClassName?: string;
  wrapperClassName?: string;
  error?: string;
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    { label, labelClassName, wrapperClassName, error, className, id, ...props },
    ref,
  ) => {
    const generatedId = useId();
    const textareaId = id ?? generatedId;
    const errorId = `${textareaId}-error`;

    return (
      <div className={wrapperClassName}>
        {label ? (
          <label
            htmlFor={textareaId}
            className={cn(labelClasses, labelClassName)}
          >
            {label}
          </label>
        ) : null}
        <textarea
          ref={ref}
          id={textareaId}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? errorId : undefined}
          {...props}
          className={cn(
            inputClasses,
            "!h-auto resize-y py-2.5 leading-relaxed",
            error && invalidFieldClasses,
            className,
          )}
        />
        {error ? (
          <p id={errorId} className="mt-1 text-xs font-medium text-danger">
            {error}
          </p>
        ) : null}
      </div>
    );
  },
);

Textarea.displayName = "Textarea";
export default Textarea;
