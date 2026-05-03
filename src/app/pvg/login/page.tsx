"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { login } from "@/lib/actions/auth";

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [debeCambiarPassword, setDebeCambiarPassword] = useState(false);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    setError("");

    const dni = formData.get("dni") as string;
    const password = formData.get("password") as string;

    const result = await login(dni, password);

    if (result.success) {
      if (result.debeCambiarPassword) {
        setDebeCambiarPassword(true);
      } else {
        router.push("/pvg");
        router.refresh();
      }
    } else {
      setError(result.error || "Error al iniciar sesión");
    }

    setLoading(false);
  }

  async function handleCambiarPassword(formData: FormData) {
    setLoading(true);
    setError("");

    const passwordActual = formData.get("passwordActual") as string;
    const passwordNueva = formData.get("passwordNueva") as string;
    const passwordConfirmacion = formData.get("passwordConfirmacion") as string;

    if (passwordNueva !== passwordConfirmacion) {
      setError("Las contraseñas no coinciden");
      setLoading(false);
      return;
    }

    const { cambiarPassword } = await import("@/lib/actions/auth");
    const result = await cambiarPassword(passwordActual, passwordNueva, passwordConfirmacion);

    if (result.success) {
      router.push("/pvg");
      router.refresh();
    } else {
      setError(result.error || "Error al cambiar la contraseña");
    }

    setLoading(false);
  }

  if (debeCambiarPassword) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Cambiar Contraseña</CardTitle>
            <CardDescription>
              Debes cambiar tu contraseña antes de continuar
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={handleCambiarPassword} className="space-y-4">
              {error && (
                <div className="p-3 bg-red-50 text-red-600 text-sm rounded">
                  {error}
                </div>
              )}
              <div>
                <Label htmlFor="passwordActual">Contraseña Actual</Label>
                <Input
                  id="passwordActual"
                  name="passwordActual"
                  type="password"
                  required
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="passwordNueva">Nueva Contraseña</Label>
                <Input
                  id="passwordNueva"
                  name="passwordNueva"
                  type="password"
                  required
                  minLength={6}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="passwordConfirmacion">Confirmar Contraseña</Label>
                <Input
                  id="passwordConfirmacion"
                  name="passwordConfirmacion"
                  type="password"
                  required
                  minLength={6}
                  className="mt-1"
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Cambiando..." : "Cambiar Contraseña"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">PVG</CardTitle>
          <CardDescription>
            Plataforma Virtual de Gestión - Grupo Scout José Pedroni
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-50 text-red-600 text-sm rounded">
                {error}
              </div>
            )}
            <div>
              <Label htmlFor="dni">DNI</Label>
              <Input
                id="dni"
                name="dni"
                type="text"
                placeholder="Ingresa tu DNI"
                required
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="password">Contraseña</Label>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="Ingresa tu contraseña"
                required
                className="mt-1"
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Ingresando..." : "Iniciar Sesión"}
            </Button>
          </form>
          <p className="text-xs text-gray-500 text-center mt-4">
            Ingresa con tu DNI y la contraseña proporcionada por el administrador
          </p>
        </CardContent>
      </Card>
    </div>
  );
}