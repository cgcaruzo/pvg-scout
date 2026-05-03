"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Actividad {
  id: number;
  nombre: string;
  descripcion: string | null;
  tipo: string | null;
  estado: string;
  competenciaId: number | null;
  nivelId: number | null;
  ramaId: number | null;
}

interface Competencia {
  id: number;
  nombre: string;
}

interface Nivel {
  id: number;
  numero: number;
}

interface Rama {
  id: number;
  nombre: string;
}

export default function ActividadesPage() {
  const [actividades, setActividades] = useState<Actividad[]>([]);
  const [competencias, setCompetencias] = useState<Competencia[]>([]);
  const [niveles, setNiveles] = useState<Nivel[]>([]);
  const [ramas, setRamas] = useState<Rama[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editando, setEditando] = useState<Actividad | null>(null);

  const [formData, setFormData] = useState({
    nombre: "",
    descripcion: "",
    tipo: "",
    competenciaId: "",
    nivelId: "",
    ramaId: "",
  });

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    try {
      const [actRes, compRes, nivRes, ramasRes] = await Promise.all([
        fetch("/api/actividades"),
        fetch("/api/competencias"),
        fetch("/api/niveles"),
        fetch("/api/ramas"),
      ]);
      const [actData, compData, nivData, ramasData] = await Promise.all([
        actRes.json(),
        compRes.json(),
        nivRes.json(),
        ramasRes.json(),
      ]);
      setActividades(actData.data || []);
      setCompetencias(compData.data || []);
      setNiveles(nivData.data || []);
      setRamas(ramasData.data || []);
    } catch (error) {
      console.error("Error:", error);
    }
    setLoading(false);
  }

  async function handleSubmit(form: FormData) {
    const data = {
      nombre: form.get("nombre") as string,
      descripcion: form.get("descripcion") as string || undefined,
      tipo: form.get("tipo") as string || undefined,
      competenciaId: form.get("competenciaId") ? parseInt(form.get("competenciaId") as string) : undefined,
      nivelId: form.get("nivelId") ? parseInt(form.get("nivelId") as string) : undefined,
      ramaId: form.get("ramaId") ? parseInt(form.get("ramaId") as string) : undefined,
    };

    const url = editando ? `/api/actividades/${editando.id}` : "/api/actividades";
    const method = editando ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (res.ok) {
      setShowForm(false);
      setEditando(null);
      setFormData({ nombre: "", descripcion: "", tipo: "", competenciaId: "", nivelId: "", ramaId: "" });
      fetchData();
    }
  }

  async function handleEliminar(id: number) {
    if (!confirm("¿Estás seguro de eliminar esta actividad?")) return;

    const res = await fetch(`/api/actividades/${id}`, { method: "DELETE" });
    if (res.ok) {
      fetchData();
    }
  }

  function iniciarEdicion(act: Actividad) {
    setEditando(act);
    setFormData({
      nombre: act.nombre,
      descripcion: act.descripcion || "",
      tipo: act.tipo || "",
      competenciaId: act.competenciaId?.toString() || "",
      nivelId: act.nivelId?.toString() || "",
      ramaId: act.ramaId?.toString() || "",
    });
    setShowForm(true);
  }

  const getCompetenciaNombre = (id: number | null) => 
    competencias.find(c => c.id === id)?.nombre || "-";
  
  const getNivelNombre = (id: number | null) => 
    niveles.find(n => n.id === id)?.numero ? `Nivel ${niveles.find(n => n.id === id)?.numero}` : "-";

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Gestión de Actividades</h1>
        <Button onClick={() => { setShowForm(true); setEditando(null); }} className="bg-green-600">
          Nueva Actividad
        </Button>
      </div>

      {showForm && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>{editando ? "Editar Actividad" : "Nueva Actividad"}</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={handleSubmit} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="nombre">Nombre</Label>
                  <Input
                    id="nombre"
                    name="nombre"
                    value={formData.nombre}
                    onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                    required
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="tipo">Tipo</Label>
                  <Select
                    value={formData.tipo}
                    onValueChange={(v) => setFormData({ ...formData, tipo: v })}
                    name="tipo"
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Seleccionar tipo" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="teorica">Teórica</SelectItem>
                      <SelectItem value="practica">Práctica</SelectItem>
                      <SelectItem value="evaluacion">Evaluación</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label htmlFor="descripcion">Descripción</Label>
                <Input
                  id="descripcion"
                  name="descripcion"
                  value={formData.descripcion}
                  onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="competenciaId">Competencia</Label>
                  <Select
                    value={formData.competenciaId}
                    onValueChange={(v) => setFormData({ ...formData, competenciaId: v })}
                    name="competenciaId"
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Seleccionar" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Ninguna</SelectItem>
                      {competencias.map((c) => (
                        <SelectItem key={c.id} value={c.id.toString()}>{c.nombre}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="nivelId">Nivel</Label>
                  <Select
                    value={formData.nivelId}
                    onValueChange={(v) => setFormData({ ...formData, nivelId: v })}
                    name="nivelId"
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Seleccionar" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Ninguno</SelectItem>
                      {niveles.map((n) => (
                        <SelectItem key={n.id} value={n.id.toString()}>Nivel {n.numero}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="ramaId">Rama</Label>
                  <Select
                    value={formData.ramaId}
                    onValueChange={(v) => setFormData({ ...formData, ramaId: v })}
                    name="ramaId"
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Seleccionar" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Ninguna</SelectItem>
                      {ramas.map((r) => (
                        <SelectItem key={r.id} value={r.id.toString()}>{r.nombre}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex gap-2">
                <Button type="submit">{editando ? "Actualizar" : "Crear"}</Button>
                <Button type="button" variant="outline" onClick={() => { setShowForm(false); setEditando(null); }}>
                  Cancelar
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Actividades ({actividades.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b text-left">
                  <th className="pb-3 pr-4">Nombre</th>
                  <th className="pb-3 pr-4">Tipo</th>
                  <th className="pb-3 pr-4">Competencia</th>
                  <th className="pb-3 pr-4">Nivel</th>
                  <th className="pb-3 pr-4">Estado</th>
                  <th className="pb-3">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {actividades.map((act) => (
                  <tr key={act.id} className="border-b hover:bg-gray-50">
                    <td className="py-3 pr-4">{act.nombre}</td>
                    <td className="py-3 pr-4 text-sm text-gray-500">{act.tipo || "-"}</td>
                    <td className="py-3 pr-4 text-sm">{getCompetenciaNombre(act.competenciaId)}</td>
                    <td className="py-3 pr-4 text-sm">{getNivelNombre(act.nivelId)}</td>
                    <td className="py-3 pr-4">
                      <Badge variant={act.estado === "activa" ? "success" : "secondary"}>
                        {act.estado}
                      </Badge>
                    </td>
                    <td className="py-3">
                      <div className="flex gap-1">
                        <Button size="sm" variant="outline" onClick={() => iniciarEdicion(act)}>
                          Editar
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => handleEliminar(act.id)}>
                          Eliminar
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {actividades.length === 0 && !loading && (
            <p className="text-center text-gray-500 py-8">
              No hay actividades creadas.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}