import { Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/design-system";

interface NewRecordLinkProps {
  label: string;
  to: string;
}

/** The "new record" action of a list page. */
export default function NewRecordLink({ label, to }: NewRecordLinkProps) {
  const navigate = useNavigate();

  return (
    <Button
      className="w-full sm:w-auto"
      icon={<Plus aria-hidden className="size-4" />}
      onClick={() => navigate(to)}
    >
      {label}
    </Button>
  );
}
