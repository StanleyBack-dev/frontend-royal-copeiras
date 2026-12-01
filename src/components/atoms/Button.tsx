import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import {
  Button as BaseButton,
  type ButtonSize,
  type ButtonVariant,
} from "@/design-system";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "outline";
  size?: ButtonSize;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  loading?: boolean;
}

const variants: Record<NonNullable<ButtonProps["variant"]>, ButtonVariant> = {
  primary: "primary",
  secondary: "secondary",
  danger: "danger",
  outline: "secondary",
};

// The design system's button with the props the pages already use. A native
// button submits its form by default, and pages rely on that.
const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      type = "submit",
      leftIcon,
      rightIcon,
      children,
      ...props
    },
    ref,
  ) => (
    <BaseButton
      ref={ref}
      type={type}
      variant={variants[variant]}
      icon={leftIcon}
      {...props}
    >
      {children}
      {rightIcon}
    </BaseButton>
  ),
);

Button.displayName = "Button";
export default Button;
