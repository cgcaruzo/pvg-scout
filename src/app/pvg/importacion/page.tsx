"use client";

import { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface ResultadoImportacion {
  total: number;
  insertados: number;
  actualizados: number;
  errores: number;
  detalles: string[];
}

export default function ImportacionPage() {
  const [loading, setLoading] = useState(false);
  const [resultado, setResultado] = useState<ResultadoImportacion | null>(null);
  const [nombreArchivo, setNombreArchivo] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleImportar(formData: FormData) {
    const file = formData.get("archivo") as File;
    
    if (!file || !file.name.endsWith(".csv")) {
      setResultado({
        total: 0,
        insertados: 0,
        actualizados: 0,
        errores: 1,
        detalles: ["El archivo debe ser un CSV"],
      });
      return;
    }

    setLoading(true);
    setNombreArchivo(file.name);

    const text = await file.text();

    const res = await fetch("/api/importar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ csvContent: text, nombreArchivo: file.name }),
    });

    const data = await res.json();
    setResultado(data);
    setLoading(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Importar Miembros desde CSV</h1>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Subir Archivo</CardTitle>
          <CardDescription>
            Selecciona el archivo CSV exportado desde Cruz del Sur
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={handleImportar} className="space-y-4">
            <input
              ref={fileInputRef}
              type="file"
              name="archivo"
              accept=".csv"
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
            />
            <Button type="submit" disabled={loading} className="bg-green-600 hover:bg-green-700">
              {loading ? "Importando..." : "Importar Miembros"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {resultado && (
        <Card>
          <CardHeader>
            <CardTitle>Resultado de la Importación</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-4 gap-4 mb-6">
              <div className="text-center p-4 bg-gray-50 rounded">
                <div className="text-2xl font-bold">{resultado.total}</div>
                <div className="text-sm text-gray-500">Total Registros</div>
              </div>
              <div className="text-center p-4 bg-green-50 rounded">
                <div className="text-2xl font-bold text-green-600">{resultado.insertados}</div>
                <div className="text-sm text-gray-500">Insertados</div>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded">
                <div className="text-2xl font-bold text-blue-600">{resultado.actualizados}</div>
                <div className="text-sm text-gray-500">Actualizados</div>
              </div>
              <div className="text-center p-4 bg-red-50 rounded">
                <div className="text-2xl font-bold text-red-600">{resultado.errores}</div>
                <div className="text-sm text-gray-500">Errores</div>
              </div>
            </div>

            {resultado.detalles.length > 0 && (
              <div>
                <h3 className="font-medium mb-2">Detalles:</h3>
                <ul className="text-sm text-gray-600 space-y-1">
                  {resultado.detalles.slice(0, 10).map((detalle, i) => (
                    <li key={i}>{detalle}</li>
                  ))}
                  {resultado.detalles.length > 10 && (
                    <li className="text-gray-400">
                      ...y {resultado.detalles.length - 10} más
                    </li>
                  )}
                </ul>
              </div>
            )}

            {resultado.insertados > 0 && (
              <div className="mt-4 p-4 bg-yellow-50 rounded text-sm">
                <strong>Nota:</strong> Se crearon {resultado.insertados} usuarios con 
                contraseña automática. Los voluntarios deberán cambiar su contraseña 
                al iniciar sesión por primera vez.
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Formato del CSV</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-600 mb-2">
            El archivo CSV debe contener las siguientes columnas:
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs font-mono bg-gray-50 p-4 rounded">
            <div>Tipo Documento</div>
            <div>DNI</div>
            <div>Nombre</div>
            <div>Sexo</div>
            <div>Fecha Nacimiento</div>
            <div>Provincia</div>
            <div>Localidad</div>
            <div>Calle</div>
            <div>Categoria</div>
            <div>Rama</div>
            <div>Funcion</div>
            <div>Zona</div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}