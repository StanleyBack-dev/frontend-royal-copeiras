import { forwardRef, useId, type TextareaHTMLAttributes } from "react";
import { cn, inputClasses, labelClasses } from "@/design-system";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  labelClassName?: string;
  wrapperClassName?: string;
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    { label, labelClassName, wrapperClassName, className, id, ...props },
    ref,
  ) => {
    const generatedId = useId();
    const textareaId = id ?? generatedId;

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
          {...props}
          className={cn(
            inputClasses,
            "!h-auto resize-y py-2.5 leading-relaxed",
            className,
          )}
        />
      </div>
    );
  },
);

Textarea.displayName = "Textarea";
export default Textarea;
