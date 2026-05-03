import { getAgendaVoluntario, getSession } from "@/lib/actions/agenda";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

export default async function AgendaPage() {
  const sesion = await getSession();
  
  if (!sesion) {
    return <div className="p-8">Cargando...</div>;
  }

  const agenda = await getAgendaVoluntario();

  const estadoBadge: Record<string, "default" | "secondary" | "success" | "warning" | "info"> = {
    pendiente: "secondary",
    en_progreso: "warning",
    completada: "success",
    validada: "info",
  };

  const estadoLabel: Record<string, string> = {
    pendiente: "Pendiente",
    en_progreso: "En Progreso",
    completada: "Completada",
    validada: "Validada",
  };

  const pendientes = agenda?.filter(a => a.estado === "pendiente") || [];
  const enProgreso = agenda?.filter(a => a.estado === "en_progreso") || [];
  const completadas = agenda?.filter(a => a.estado === "completada" || a.estado === "validada") || [];

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">Mi Agenda de Formación</h1>

      <div className="grid md:grid-cols-3 gap-4 mb-8">
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm text-gray-500 mb-1">Pendientes</div>
            <div className="text-3xl font-bold text-gray-600">{pendientes.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm text-gray-500 mb-1">En Progreso</div>
            <div className="text-3xl font-bold text-yellow-600">{enProgreso.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm text-gray-500 mb-1">Completadas</div>
            <div className="text-3xl font-bold text-green-600">{completadas.length}</div>
          </CardContent>
        </Card>
      </div>

      {agenda && agenda.length > 0 ? (
        <div className="space-y-6">
          {pendientes.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Pendientes</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {pendientes.map((item) => (
                  <div key={item.id} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                    <div>
                      <div className="font-medium">{item.competencia?.nombre}</div>
                      <div className="text-sm text-gray-500">
                        Nivel {item.nivel?.numero} - {item.competencia?.rama?.nombre || "Transversal"}
                      </div>
                    </div>
                    <Badge variant={estadoBadge[item.estado]}>{estadoLabel[item.estado]}</Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {enProgreso.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">En Progreso</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {enProgreso.map((item) => (
                  <div key={item.id} className="flex justify-between items-center p-3 bg-yellow-50 rounded">
                    <div className="flex-1">
                      <div className="font-medium">{item.competencia?.nombre}</div>
                      <div className="text-sm text-gray-500">
                        Nivel {item.nivel?.numero} - {item.competencia?.rama?.nombre || "Transversal"}
                      </div>
                      <Progress value={item.progreso} className="mt-2 h-1" />
                    </div>
                    <div className="ml-4">
                      <Badge variant={estadoBadge[item.estado]}>{estadoLabel[item.estado]}</Badge>
                      <div className="text-xs text-gray-500 mt-1 text-center">{item.progreso}%</div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {completadas.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Completadas / Validadas</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {completadas.map((item) => (
                  <div key={item.id} className="flex justify-between items-center p-3 bg-green-50 rounded">
                    <div>
                      <div className="font-medium">{item.competencia?.nombre}</div>
                      <div className="text-sm text-gray-500">
                        Nivel {item.nivel?.numero} - {item.competencia?.rama?.nombre || "Transversal"}
                      </div>
                    </div>
                    <Badge variant={estadoBadge[item.estado]}>{estadoLabel[item.estado]}</Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-gray-500 mb-4">
              No tienes competencias asignadas en tu agenda de formación.
            </p>
            <p className="text-sm text-gray-400">
              Esto puede deberse a que eres un miembro no voluntario o 
              las competencias aún no han sido configuradas por el administrador.
            </p>
          </CardContent>
        </Card>
      )}

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Información</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="text-sm text-gray-600 space-y-2">
            <li>• <strong>Pendiente:</strong> Competencias asignadas que aún no has comenzado</li>
            <li>• <strong>En Progreso:</strong> Competencias que estás trabajando activamente</li>
            <li>• <strong>Completada:</strong> Has finished las actividades de esta competencia</li>
            <li>• <strong>Validada:</strong> Un APF o administrador ha validado tu progreso</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}