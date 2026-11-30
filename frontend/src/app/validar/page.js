'use client';
import { useEffect, useState } from 'react';

/**
 * Pestaña Validar Entrada (/validar):
 * 1. Carga la lista de eventos asignados al validador (mostrando fecha y hora).
 * 2. Valida únicamente por Código Único (sin QR), pasando el estado del alumno
 *    de 'registrado' a 'asistiendo' en el evento seleccionado.
 */
export default function ValidarEntradaPage() {
  const [eventosAsignados, setEventosAsignados] = useState([]);
  const [eventoSeleccionado, setEventoSeleccionado] = useState('');
  const [codigo, setCodigo] = useState('');
  const [resultado, setResultado] = useState(null);
  const [cargandoEventos, setCargandoEventos] = useState(true);
  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

  const cargarEventosAsignados = async () => {
    const token = localStorage.getItem('eventpass_token');
    if (!token) return;

    try {
      const res = await fetch(`${API_URL}/eventos/validador/mis-eventos-asignados`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setEventosAsignados(data);
        if (data.length > 0 && !eventoSeleccionado) {
          setEventoSeleccionado(data[0]._id);
        }
      }
    } finally {
      setCargandoEventos(false);
    }
  };

  useEffect(() => {
    cargarEventosAsignados();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const limpio = codigo.trim().toUpperCase();
    if (!limpio || !eventoSeleccionado) return;

    const token = localStorage.getItem('eventpass_token');
    const res = await fetch(
      `${API_URL}/eventos/${eventoSeleccionado}/validar/${encodeURIComponent(limpio)}`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      }
    );
    const data = await res.json();
    setResultado(data);
    if (data.valido) {
      setCodigo('');
      cargarEventosAsignados();
    }
  };

  const eventoActual = eventosAsignados.find((ev) => ev._id === eventoSeleccionado);

  return (
    <div className="max-w-2xl mx-auto space-y-6 mt-2">
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <div>
          <span className="inline-block bg-amber-100 text-amber-800 text-xs font-bold px-3 py-1 rounded-full mb-2">
            Control de Acceso en Puerta
          </span>
          <h1 className="text-2xl font-extrabold text-slate-900">Validar Entrada por Código</h1>
          <p className="text-sm text-slate-500 mt-1">
            Selecciona el evento que estás validando e ingresa el código del alumno para confirmar su asistencia.
          </p>
        </div>

        {cargandoEventos ? (
          <p className="text-sm text-slate-500">Cargando eventos asignados...</p>
        ) : eventosAsignados.length === 0 ? (
          <div className="bg-amber-50 border border-amber-200 text-amber-900 p-4 rounded-2xl text-sm">
            Aún no tienes eventos asignados para validar. Solicita a una Empresa que te asigne desde su panel.
          </div>
        ) : (
          <>
            {/* Lista / Selector de Eventos Asignados al Validador */}
            <div className="space-y-2.5">
              <label className="block text-xs font-bold text-slate-700 uppercase">
                {eventosAsignados.length > 1
                  ? `Tienes ${eventosAsignados.length} eventos asignados — Elige cuál estás validando:`
                  : 'Evento Asignado para Validación:'}
              </label>

              {eventosAsignados.length > 1 ? (
                <div className="grid grid-cols-1 gap-2.5">
                  {eventosAsignados.map((ev) => {
                    const activo = ev._id === eventoSeleccionado;
                    return (
                      <button
                        key={ev._id}
                        type="button"
                        onClick={() => {
                          setEventoSeleccionado(ev._id);
                          setResultado(null);
                        }}
                        className={`text-left p-4 rounded-2xl border transition flex items-center justify-between ${
                          activo
                            ? 'border-indigo-600 bg-indigo-50/70 shadow-sm'
                            : 'border-slate-200 hover:border-slate-300 bg-white'
                        }`}
                      >
                        <div>
                          <p className="font-extrabold text-sm text-slate-900">{ev.titulo}</p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            🗓 {ev.fecha} • 🕒 {ev.hora || '09:00'} hrs • 📍 {ev.lugar}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="inline-block text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
                            {ev.totalAsistiendo} / {ev.totalInscritos} asistiendo
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                eventoActual && (
                  <div className="p-4 rounded-2xl border border-indigo-200 bg-indigo-50/50 flex items-center justify-between">
                    <div>
                      <p className="font-extrabold text-sm text-slate-900">{eventoActual.titulo}</p>
                      <p className="text-xs text-slate-500">
                        🗓 {eventoActual.fecha} • 🕒 {eventoActual.hora || '09:00'} hrs • 📍 {eventoActual.lugar}
                      </p>
                    </div>
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">
                      {eventoActual.totalAsistiendo} / {eventoActual.totalInscritos} asistiendo
                    </span>
                  </div>
                )
              )}
            </div>

            {/* Formulario de validación únicamente por Código */}
            <form onSubmit={handleSubmit} className="space-y-3 pt-2 border-t border-slate-100">
              <label className="block text-xs font-bold text-slate-700">
                Código Único del Alumno
              </label>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  placeholder="Ej. EVT-A1B2C3"
                  required
                  className="flex-1 border border-slate-300 rounded-xl px-4 py-3 text-base font-mono uppercase tracking-wider"
                  value={codigo}
                  onChange={(e) => setCodigo(e.target.value)}
                />
                <button
                  type="submit"
                  className="bg-slate-900 text-white text-sm font-bold px-6 py-3 rounded-xl hover:bg-emerald-600 transition"
                >
                  Validar Código
                </button>
              </div>
            </form>
          </>
        )}

        {resultado && (
          <div
            className={`p-5 rounded-2xl border text-sm space-y-1.5 ${
              resultado.valido
                ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}
          >
            {resultado.valido ? (
              <>
                <p className="font-extrabold text-emerald-700 text-base">
                  ✓ {resultado.mensaje}
                </p>
                <p><strong>Alumno:</strong> {resultado.asistente} ({resultado.email})</p>
                <p><strong>Evento:</strong> {resultado.evento}</p>
                <p>
                  <strong>Estado actualizado:</strong>{' '}
                  <span className="bg-emerald-600 text-white text-xs font-bold px-2.5 py-0.5 rounded-full uppercase">
                    {resultado.estado}
                  </span>
                </p>
              </>
            ) : (
              <p className="font-bold">✕ {resultado.mensaje}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
