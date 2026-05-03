"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Competencia {
  id: number;
  nombre: string;
  descripcion: string | null;
  tipo: string;
  transversal: boolean;
  estado: string;
  rama?: { id: number; nombre: string } | null;
}

interface Rama {
  id: number;
  nombre: string;
}

export default function CompetenciasPage() {
  const [competencias, setCompetencias] = useState<Competencia[]>([]);
  const [ramas, setRamas] = useState<Rama[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editando, setEditando] = useState<Competencia | null>(null);

  const [formData, setFormData] = useState({
    nombre: "",
    descripcion: "",
    tipo: "tecnica" as "tecnica" | "pedagogica" | "institucional" | "transversal",
    ramaId: "",
    transversal: false,
  });

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    try {
      const [compRes, ramasRes] = await Promise.all([
        fetch("/api/competencias"),
        fetch("/api/ramas"),
      ]);
      const compData = await compRes.json();
      const ramasData = await ramasRes.json();
      setCompetencias(compData.data || []);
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
      tipo: form.get("tipo") as "tecnica" | "pedagogica" | "institucional" | "transversal",
      ramaId: form.get("ramaId") ? parseInt(form.get("ramaId") as string) : undefined,
      transversal: form.get("transversal") === "true",
    };

    const url = editando ? `/api/competencias/${editando.id}` : "/api/competencias";
    const method = editando ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (res.ok) {
      setShowForm(false);
      setEditando(null);
      setFormData({
        nombre: "",
        descripcion: "",
        tipo: "tecnica",
        ramaId: "",
        transversal: false,
      });
      fetchData();
    }
  }

  async function handleEliminar(id: number) {
    if (!confirm("¿Estás seguro de eliminar esta competencia?")) return;

    const res = await fetch(`/api/competencias/${id}`, { method: "DELETE" });
    if (res.ok) {
      fetchData();
    }
  }

  function iniciarEdicion(comp: Competencia) {
    setEditando(comp);
    setFormData({
      nombre: comp.nombre,
      descripcion: comp.descripcion || "",
      tipo: comp.tipo as any,
      ramaId: comp.rama?.id?.toString() || "",
      transversal: comp.transversal,
    });
    setShowForm(true);
  }

  const tipoLabels: Record<string, string> = {
    tecnica: "Técnica",
    pedagogica: "Pedagógica",
    institucional: "Institucional",
    transversal: "Transversal",
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Gestión de Competencias</h1>
        <Button onClick={() => { setShowForm(true); setEditando(null); }} className="bg-green-600">
          Nueva Competencia
        </Button>
      </div>

      {showForm && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>{editando ? "Editar Competencia" : "Nueva Competencia"}</CardTitle>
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
                    onValueChange={(v: any) => setFormData({ ...formData, tipo: v })}
                    name="tipo"
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="tecnica">Técnica</SelectItem>
                      <SelectItem value="pedagogica">Pedagógica</SelectItem>
                      <SelectItem value="institucional">Institucional</SelectItem>
                      <SelectItem value="transversal">Transversal</SelectItem>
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
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="ramaId">Rama (opcional)</Label>
                  <Select
                    value={formData.ramaId}
                    onValueChange={(v) => setFormData({ ...formData, ramaId: v })}
                    name="ramaId"
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Seleccionar rama" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Ninguna</SelectItem>
                      {ramas.map((r) => (
                        <SelectItem key={r.id} value={r.id.toString()}>{r.nombre}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-2 mt-6">
                  <input
                    type="checkbox"
                    id="transversal"
                    name="transversal"
                    checked={formData.transversal}
                    onChange={(e) => setFormData({ ...formData, transversal: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <Label htmlFor="transversal" className="font-normal">
                    Competencia transversal (aplica a todas las ramas)
                  </Label>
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
          <CardTitle>Competencias ({competencias.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {competencias.map((comp) => (
              <div key={comp.id} className="border rounded-lg p-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-medium">{comp.nombre}</h3>
                  <Badge variant={comp.estado === "activa" ? "success" : "secondary"}>
                    {comp.estado}
                  </Badge>
                </div>
                <p className="text-sm text-gray-500 mb-2">{comp.descripcion || "Sin descripción"}</p>
                <div className="flex flex-wrap gap-1 mb-2">
                  <Badge variant="outline">{tipoLabels[comp.tipo] || comp.tipo}</Badge>
                  {comp.rama && <Badge variant="outline">{comp.rama.nombre}</Badge>}
                  {comp.transversal && <Badge variant="info">Transversal</Badge>}
                </div>
                <div className="flex gap-2 mt-3">
                  <Button size="sm" variant="outline" onClick={() => iniciarEdicion(comp)}>
                    Editar
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => handleEliminar(comp.id)}>
                    Eliminar
                  </Button>
                </div>
              </div>
            ))}
          </div>
          {competencias.length === 0 && !loading && (
            <p className="text-center text-gray-500 py-8">
              No hay competencias creadas. Crea la primera competencia para comenzar.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}