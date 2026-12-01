import { useState, type ComponentProps } from "react";
import { Eye, EyeOff } from "lucide-react";
import Input from "@/components/atoms/Input";

type PasswordInputProps = Omit<
  ComponentProps<typeof Input>,
  "type" | "trailing" | "ref"
>;

/** A password field that can be shown. */
export default function PasswordInput(props: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;

  return (
    <Input
      {...props}
      type={visible ? "text" : "password"}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? "Ocultar senha" : "Mostrar senha"}
          className="-mr-2 grid size-9 place-items-center rounded-full text-muted transition-colors hover:text-fg"
        >
          <Icon aria-hidden className="size-[18px]" />
        </button>
      }
    />
  );
}
