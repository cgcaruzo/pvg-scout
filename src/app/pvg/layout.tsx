import { redirect } from "next/navigation";
import { getSession } from "@/lib/actions/auth";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { obtenerInitiales } from "@/lib/utils";

export default async function PVGLayout({ children }: { children: React.ReactNode }) {
  const sesion = await getSession();

  if (!sesion) {
    redirect("/pvg/login");
  }

  return (
    <div className="min-h-screen flex">
      <aside className="w-64 bg-slate-900 text-white flex flex-col">
        <div className="p-4 border-b border-slate-700">
          <h2 className="text-xl font-bold">PVG</h2>
          <p className="text-sm text-slate-400">Plataforma Virtual de Gestión</p>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <Link href="/pvg" className="block px-3 py-2 rounded hover:bg-slate-800">
            Dashboard
          </Link>

          {(sesion.rol === "admin" || sesion.rol === "apf") && (
            <>
              <div className="pt-4 pb-2 text-xs text-slate-400 uppercase">Gestión</div>
              <Link href="/pvg/miembros" className="block px-3 py-2 rounded hover:bg-slate-800">
                Miembros
              </Link>
              <Link href="/pvg/importacion" className="block px-3 py-2 rounded hover:bg-slate-800">
                Importar CSV
              </Link>

              <div className="pt-4 pb-2 text-xs text-slate-400 uppercase">Configuración</div>
              <Link href="/pvg/competencias" className="block px-3 py-2 rounded hover:bg-slate-800">
                Competencias
              </Link>
              <Link href="/pvg/actividades" className="block px-3 py-2 rounded hover:bg-slate-800">
                Actividades
              </Link>
            </>
          )}

          <div className="pt-4 pb-2 text-xs text-slate-400 uppercase">Mi Formación</div>
          <Link href="/pvg/agenda" className="block px-3 py-2 rounded hover:bg-slate-800">
            Mi Agenda
          </Link>
        </nav>

        <div className="p-4 border-t border-slate-700">
          <div className="flex items-center gap-3 mb-3">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="bg-slate-700 text-xs">
                {obtenerInitiales(sesion.nombre)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{sesion.nombre}</p>
              <p className="text-xs text-slate-400 capitalize">{sesion.rol}</p>
            </div>
          </div>
          <form action={async () => {
            "use server";
            const { logout } = await import("@/lib/actions/auth");
            await logout();
          }}>
            <Button type="submit" variant="ghost" size="sm" className="w-full text-slate-300 hover:text-white">
              Cerrar Sesión
            </Button>
          </form>
        </div>
      </aside>

      <main className="flex-1 bg-gray-50 overflow-auto">
        {children}
      </main>
    </div>
  );
}