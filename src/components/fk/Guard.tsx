import { useNavigate } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { useFk } from "@/lib/fk-store";

/** Protege telas internas: sem usuário, volta para o login. */
export function Guard({ children }: { children: ReactNode }) {
  const { hidratado, usuario } = useFk();
  const navigate = useNavigate();

  useEffect(() => {
    if (hidratado && !usuario) navigate({ to: "/" });
  }, [hidratado, usuario, navigate]);

  if (!hidratado || !usuario) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <p className="text-base text-muted-foreground">Carregando...</p>
      </div>
    );
  }
  return <>{children}</>;
}
