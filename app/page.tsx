"use client";

import { useCallback, useEffect, useState } from "react";

type Carta = {
  id: string;
  nombre: string;
  ciudad: string;
  respuesta: string;
  createdAt: string | null;
};

export default function Home() {
  const [nombre, setNombre] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [carta, setCarta] = useState("");
  const [respuesta, setRespuesta] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [cartas, setCartas] = useState<Carta[]>([]);
  const [cargandoCartas, setCargandoCartas] = useState(true);

  const cargarCartas = useCallback(async () => {
    setCargandoCartas(true);
    try {
      const res = await fetch("/api/cartas", { cache: "no-store" });
      const data = await res.json();
      setCartas(Array.isArray(data.cartas) ? data.cartas : []);
    } catch {
      setCartas([]);
    } finally {
      setCargandoCartas(false);
    }
  }, []);

  useEffect(() => {
    cargarCartas();
  }, [cargarCartas]);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setRespuesta("");

    if (!carta.trim()) {
      setError("Escribe tu carta antes de enviarla al Polo Norte.");
      return;
    }

    setEnviando(true);
    try {
      const res = await fetch("/api/carta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre, ciudad, carta }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Algo pasó en el Polo Norte. Intenta de nuevo.");
        return;
      }

      setRespuesta(data.respuesta ?? "");
      setCarta("");
      cargarCartas();
    } catch {
      setError("No pudimos llegar al Polo Norte. Revisa tu conexión e intenta otra vez.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main>
      <header className="hero">
        <span className="sello">Polo Norte · Oficina de Correspondencia</span>
        <h1>Buzón de Santa</h1>
        <p className="lead">
          Escribe tu carta, séllala con un poco de magia y déjala volar. Santa la lee
          y te responde él mismo.
        </p>
      </header>

      <div className="card">
        <form onSubmit={enviar}>
          <div className="row">
            <div className="field">
              <label htmlFor="nombre">Tu nombre o apodo</label>
              <input
                id="nombre"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Como quieres que te llame Santa"
                maxLength={60}
              />
            </div>
            <div className="field">
              <label htmlFor="ciudad">Tu ciudad</label>
              <input
                id="ciudad"
                value={ciudad}
                onChange={(e) => setCiudad(e.target.value)}
                placeholder="Lima, Perú"
                maxLength={60}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="carta">Tu carta al Polo Norte</label>
            <textarea
              id="carta"
              value={carta}
              onChange={(e) => setCarta(e.target.value)}
              placeholder="Cuéntale a Santa lo que deseas esta Navidad..."
              maxLength={4000}
            />
          </div>

          <button className="primary" type="submit" disabled={enviando}>
            {enviando ? "Sellando tu carta..." : "Enviar mi carta"}
          </button>
        </form>

        {error && <p className="error">{error}</p>}
        {respuesta && <div className="respuesta">{respuesta}</div>}
      </div>

      <section className="recientes">
        <div className="cabecera">
          <h2>Cartas recientes</h2>
          <button className="ghost" type="button" onClick={cargarCartas} disabled={cargandoCartas}>
            {cargandoCartas ? "Cargando..." : "Actualizar buzón"}
          </button>
        </div>

        {cartas.length === 0 && !cargandoCartas ? (
          <p className="lead">Todavía no hay cartas en el buzón. Sé el primero.</p>
        ) : (
          <ul className="cartas">
            {cartas.map((c) => (
              <li key={c.id}>
                <div className="quien">
                  {c.nombre || "Anónimo"}
                  {c.ciudad ? ` · ${c.ciudad}` : ""}
                </div>
                <div className="texto">{c.respuesta}</div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <footer>
        Buzón de Santa · Proyecto de los 12 días con Gemini de Código Facilito, powered by Google.
      </footer>
    </main>
  );
}
