"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Miembro {
  dni: string;
  nombre: string;
  email: string | null;
  categoria: string;
  funcion: string | null;
  ramaId: number | null;
  activo: boolean;
  esVoluntario: boolean;
}

async function getMiembros(page = 1, search?: string, filtro?: string) {
  const params = new URLSearchParams();
  params.set("page", page.toString());
  if (search) params.set("search", search);
  if (filtro) params.set("filtro", filtro);

  const res = await fetch(`/api/miembros?${params}`);
  return res.json();
}

export default function MiembrosPage() {
  const [loading, setLoading] = useState(false);
  const [miembros, setMiembros] = useState<Miembro[]>([]);
  const [search, setSearch] = useState("");
  const [filtro, setFiltro] = useState<string>("todos");

  async function handleBuscar() {
    setLoading(true);
    try {
      const res = await fetch(`/api/miembros?search=${search}&filtro=${filtro}`);
      const data = await res.json();
      setMiembros(data.data || []);
    } catch (error) {
      console.error("Error:", error);
    }
    setLoading(false);
  }

  const ramasMap: Record<number, string> = {
    1: "Lobatos",
    2: "Scouts",
    3: "Caminantes",
    4: "Rovers",
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">Gestión de Miembros</h1>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Buscar Miembros</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 flex-wrap">
            <div className="flex-1 min-w-[200px]">
              <Label htmlFor="search">Buscar por nombre o DNI</Label>
              <Input
                id="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Ingresa nombre o DNI"
                className="mt-1"
              />
            </div>
            <div className="w-[200px]">
              <Label>Filtrar</Label>
              <Select value={filtro} onValueChange={setFiltro}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos</SelectItem>
                  <SelectItem value="voluntarios">Solo Voluntarios</SelectItem>
                  <SelectItem value="no-voluntarios">Solo No Voluntarios</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button onClick={handleBuscar} disabled={loading}>
                {loading ? "Buscando..." : "Buscar"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Resultados ({miembros.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b text-left">
                  <th className="pb-3 pr-4">DNI</th>
                  <th className="pb-3 pr-4">Nombre</th>
                  <th className="pb-3 pr-4">Email</th>
                  <th className="pb-3 pr-4">Función</th>
                  <th className="pb-3 pr-4">Categoría</th>
                  <th className="pb-3">Voluntario</th>
                </tr>
              </thead>
              <tbody>
                {miembros.map((m) => (
                  <tr key={m.dni} className="border-b hover:bg-gray-50">
                    <td className="py-3 pr-4 font-mono text-sm">{m.dni}</td>
                    <td className="py-3 pr-4">{m.nombre}</td>
                    <td className="py-3 pr-4 text-sm text-gray-500">{m.email || "-"}</td>
                    <td className="py-3 pr-4 text-sm">{m.funcion || "-"}</td>
                    <td className="py-3 pr-4">
                      <Badge variant={m.categoria === "Activo" ? "default" : "secondary"}>
                        {m.categoria}
                      </Badge>
                    </td>
                    <td className="py-3">
                      {m.esVoluntario ? (
                        <Badge variant="success">Sí</Badge>
                      ) : (
                        <Badge variant="secondary">No</Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {miembros.length === 0 && (
            <p className="text-center text-gray-500 py-8">
              No se encontraron miembros. Intenta con otros criterios de búsqueda.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}