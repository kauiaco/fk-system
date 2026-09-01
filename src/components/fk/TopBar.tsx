import { Link, useNavigate } from "@tanstack/react-router";
import { LogOut, Settings, User, ShieldCheck } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useFk } from "@/lib/fk-store";

export function TopBar() {
  const { usuario, sair } = useFk();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-40 bg-navy text-navy-foreground shadow-soft">
      <div className="mx-auto grid max-w-5xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3">
        <Link to="/painel" className="flex min-w-0 items-center gap-2 rounded-md">
          <ShieldCheck className="size-6 shrink-0" aria-hidden />
          <span className="truncate text-base font-semibold sm:text-lg">
            Olá, {usuario?.nome?.split(" ")[0] ?? "visitante"}
          </span>
        </Link>
        <div className="flex shrink-0 items-center gap-1">
          <Link
            to="/perfil"
            aria-label="Configurações"
            className="rounded-full p-2 transition-colors hover:bg-primary focus-visible:bg-primary"
          >
            <Settings className="size-5" aria-hidden />
          </Link>
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label="Abrir menu do perfil"
              className="flex size-10 items-center justify-center rounded-full bg-primary text-sm font-bold transition-opacity hover:opacity-90"
            >
              {(usuario?.nome ?? "U")
                .split(" ")
                .slice(0, 2)
                .map((p) => p[0])
                .join("")
                .toUpperCase()}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuLabel className="truncate">
                {usuario?.email}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => navigate({ to: "/perfil" })}>
                <User className="size-4" aria-hidden /> Meu perfil
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={() => {
                  sair();
                  navigate({ to: "/" });
                }}
              >
                <LogOut className="size-4" aria-hidden /> Sair
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
