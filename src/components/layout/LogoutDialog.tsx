import { LogOut } from "lucide-react";
import { Button, Modal } from "@/design-system";
import { useLogout } from "@/features/auth";

interface LogoutDialogProps {
  open: boolean;
  onClose: () => void;
}

export default function LogoutDialog({ open, onClose }: LogoutDialogProps) {
  const { logout, loggingOut } = useLogout();

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Sair da conta"
      icon={<LogOut aria-hidden className="size-5" />}
      busy={loggingOut}
      footer={
        <>
          <Button variant="cancel" onClick={onClose} disabled={loggingOut}>
            Cancelar
          </Button>
          <Button onClick={() => void logout()} loading={loggingOut}>
            Sair
          </Button>
        </>
      }
    >
      Você será desconectado e precisará entrar novamente para acessar o
      sistema. Deseja realmente sair?
    </Modal>
  );
}
