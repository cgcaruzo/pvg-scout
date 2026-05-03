import { getSession } from "@/lib/actions/auth";
import { getEstadisticasVoluntario, getEstadisticasGlobales } from "@/lib/actions/agenda";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function DashboardPage() {
  const sesion = await getSession();
  
  if (!sesion) {
    return <div className="p-8">Cargando...</div>;
  }

  if (sesion.rol === "voluntario") {
    const stats = await getEstadisticasVoluntario();
    
    if (!stats) {
      return <div className="p-8">Error al cargar estadísticas</div>;
    }

    return (
      <div className="p-8">
        <h1 className="text-2xl font-bold mb-6">Bienvenido, {sesion.nombre}</h1>
        
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="text-3xl font-bold text-blue-600">{stats.pendientes}</div>
              <p className="text-sm text-gray-500">Pendientes</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-3xl font-bold text-yellow-600">{stats.enProgreso}</div>
              <p className="text-sm text-gray-500">En Progreso</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-3xl font-bold text-green-600">{stats.completadas}</div>
              <p className="text-sm text-gray-500">Completadas</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-3xl font-bold text-purple-600">{stats.validadas}</div>
              <p className="text-sm text-gray-500">Validadas</p>
            </CardContent>
          </Card>
        </div>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Progreso Total</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>{stats.completadas + stats.validadas} de {stats.total} actividades</span>
                <span className="font-medium">{stats.progresoTotal}%</span>
              </div>
              <Progress value={stats.progresoTotal} />
            </div>
          </CardContent>
        </Card>

        <div className="text-center">
          <Link href="/pvg/agenda">
            <Button size="lg">Ver Mi Agenda</Button>
          </Link>
        </div>
      </div>
    );
  }

  const stats = await getEstadisticasGlobales();
  
  if (!stats) {
    return <div className="p-8">Error al cargar estadísticas</div>;
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">Dashboard - Administración</h1>
      
      <div className="grid md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Total Miembros</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.totalMiembros}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Voluntarios Activos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.voluntariosActivos}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Total Competencias</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.agenda.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Validadas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">{stats.agenda.validadas}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Estado de la Agenda</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm">Pendientes</span>
                <span className="font-medium">{stats.agenda.pendientes}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">En Progreso</span>
                <span className="font-medium text-yellow-600">{stats.agenda.enProgreso}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Completadas</span>
                <span className="font-medium text-green-600">{stats.agenda.completadas}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Validadas</span>
                <span className="font-medium text-purple-600">{stats.agenda.validadas}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Acciones Rápidas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Link href="/pvg/importacion" className="block">
              <Button variant="outline" className="w-full">Importar Miembros</Button>
            </Link>
            <Link href="/pvg/miembros" className="block">
              <Button variant="outline" className="w-full">Ver Miembros</Button>
            </Link>
            <Link href="/pvg/competencias" className="block">
              <Button variant="outline" className="w-full">Gestionar Competencias</Button>
            </Link>
            <Link href="/pvg/agenda" className="block">
              <Button variant="outline" className="w-full">Ver Todas las Agendas</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}