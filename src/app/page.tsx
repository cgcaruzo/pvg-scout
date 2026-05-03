import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white">
      <header className="bg-green-700 text-white py-6 px-4 shadow-lg">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Grupo Scout José Pedroni</h1>
            <p className="text-green-100">Scouts de Argentina - Zona 19 - Distrito 3</p>
          </div>
          <Link href="/pvg">
            <Button variant="secondary" size="lg">
              Acceso PVG
            </Button>
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto py-12 px-4">
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Bienvenidos</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Nuestra Historia</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  El Grupo Scout José Pedroni N° 768 fue fundado con el objetivo de formar 
                  jóvenes mediante el método scout, promoviendo el desarrollo integral y 
                  los valores de la institución.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Misión y Visión</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  Formamos jóvenes responsables, comprometidos con su comunidad y el medio 
                  ambiente, a través de actividades outdoor, educación no formal y el servicio 
                  a los demás.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Nuestras Ramas</h2>
          <div className="grid md:grid-cols-4 gap-4">
            {[
              { nombre: "Lobatos y Lobeznas", edad: "7 - 11 años", color: "bg-yellow-500" },
              { nombre: "Scouts", edad: "11 - 14 años", color: "bg-red-500" },
              { nombre: "Caminantes", edad: "14 - 17 años", color: "bg-blue-500" },
              { nombre: "Rovers", edad: "17 - 21 años", color: "bg-green-600" },
            ].map((rama) => (
              <Card key={rama.nombre} className="text-center">
                <div className={`h-2 ${rama.color} rounded-t-xl`} />
                <CardContent className="pt-4">
                  <h3 className="font-bold text-lg">{rama.nombre}</h3>
                  <p className="text-sm text-gray-500">{rama.edad}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Contacto</h2>
          <Card>
            <CardContent className="grid md:grid-cols-2 gap-6 py-6">
              <div>
                <h3 className="font-semibold mb-2">Dirección</h3>
                <p className="text-gray-600">Rosario, Santa Fe, Argentina</p>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Correo Electrónico</h3>
                <p className="text-gray-600">contacto@gajoseпедroni.org</p>
              </div>
            </CardContent>
          </Card>
        </section>

        <section className="text-center py-8 bg-green-50 rounded-lg">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            ¿Quieres ser parte de nuestra aventura?
          </h2>
          <p className="text-gray-600 mb-6">
            Contáctanos para más información sobre cómo unirte al Grupo Scout
          </p>
          <Button size="lg" className="bg-green-600 hover:bg-green-700">
            Contáctanos
          </Button>
        </section>
      </main>

      <footer className="bg-gray-800 text-white py-6 mt-12">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <p>&copy; 2024 Grupo Scout José Pedroni - Todos los derechos reservados</p>
        </div>
      </footer>
    </div>
  );
}