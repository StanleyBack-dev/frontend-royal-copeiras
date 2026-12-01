import { Navigate, useParams } from "react-router-dom";

interface LegacyEditRedirectProps {
  /** Builds the current edit path of a record. */
  to: (id: string) => string;
}

export default function LegacyEditRedirect({ to }: LegacyEditRedirectProps) {
  const { id = "" } = useParams();

  return <Navigate to={to(id)} replace />;
}
