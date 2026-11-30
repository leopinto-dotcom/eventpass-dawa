'use client';
import { useEffect, useState } from 'react';

/**
 * Vista exclusiva del Alumno (/mis-eventos):
 * Muestra todos los eventos registrados con fecha, hora, ubicación GPS,
 * su Código Único de Acceso y descarga del pase PDF (sin QR).
 */
export default function MisEventosPage() {
  const [eventos, setEventos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

  useEffect(() => {
    const cargarMisEventos = async () => {
      const token = localStorage.getItem('eventpass_token');
      if (!token) return;

      try {
        const res = await fetch(`${API_URL}/eventos/alumno/mis-eventos`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        if (Array.isArray(data)) {
          setEventos(data);
        }
      } finally {
        setCargando(false);
      }
    };

    cargarMisEventos();
  }, [API_URL]);

  const descargarPDF = async (eventoId, codigoPase) => {
    const token = localStorage.getItem('eventpass_token');
    const res = await fetch(`${API_URL}/eventos/${eventoId}/pase`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pase-${codigoPase}.pdf`;
    a.click();
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="inline-block bg-sky-100 text-sky-700 text-xs font-bold px-3 py-1 rounded-full mb-2">
          Credenciales del Alumno
        </span>
        <h1 className="text-2xl font-extrabold text-slate-900">Mis Eventos Registrados</h1>
        <p className="text-sm text-slate-500">
          Consulta tus inscripciones, fecha y hora del evento, ubicación y descarga tu pase PDF oficial.
        </p>
      </div>

      {cargando ? (
        <p className="text-slate-500 text-sm">Cargando tus inscripciones...</p>
      ) : eventos.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-3xl p-10 text-center text-slate-500">
          Aún no te has inscrito a ningún evento. Explora el catálogo principal para registrarte.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {eventos.map((ev) => {
            const tieneGPS = ev.coordenadas?.lat && ev.coordenadas?.lng;
            return (
              <div
                key={ev._id}
                className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between gap-5"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-xs font-bold px-3 py-1 rounded-full uppercase ${
                        ev.estado === 'asistiendo'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {ev.estado === 'asistiendo' ? '✓ Asistiendo' : '⏳ Registrado'}
                    </span>
                    <span className="text-xs text-slate-400">Organiza: {ev.empresa}</span>
                  </div>

                  <h3 className="text-lg font-extrabold text-slate-900">{ev.titulo}</h3>
                  <p className="text-xs text-slate-500">
                    🗓 {ev.fecha} • 🕒 {ev.hora || '09:00'} hrs • 📍 {ev.lugar}
                  </p>
                  {tieneGPS && (
                    <a
                      href={`https://www.google.com/maps?q=${ev.coordenadas.lat},${ev.coordenadas.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block text-xs font-bold text-emerald-700 hover:underline"
                    >
                      🗺 Ver ubicación GPS en el mapa →
                    </a>
                  )}
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex items-center justify-between gap-4">
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase">
                      Código Único de Acceso
                    </span>
                    <span className="font-mono text-lg font-extrabold text-indigo-700">
                      {ev.codigoPase}
                    </span>
                  </div>

                  <button
                    onClick={() => descargarPDF(ev._id, ev.codigoPase)}
                    className="bg-slate-900 text-white text-xs font-bold px-4 py-2.5 rounded-xl hover:bg-indigo-600 transition"
                  >
                    ⬇ Descargar PDF
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
