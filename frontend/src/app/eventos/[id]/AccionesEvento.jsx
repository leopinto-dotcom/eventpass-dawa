'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function AccionesEvento({ eventoId }) {
  const [codigo, setCodigo] = useState(null);
  const [estado, setEstado] = useState(null);
  const [cargando, setCargando] = useState(false);
  const router = useRouter();
  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

  const inscribirse = async () => {
    const token = localStorage.getItem('eventpass_token');
    if (!token) {
      router.push('/login');
      return;
    }

    setCargando(true);
    try {
      const res = await fetch(`${API_URL}/eventos/${eventoId}/inscribir`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.codigoPase) {
        setCodigo(data.codigoPase);
        setEstado(data.estado || 'registrado');
      }
    } finally {
      setCargando(false);
    }
  };

  const descargarPDF = async () => {
    const token = localStorage.getItem('eventpass_token');
    const res = await fetch(`${API_URL}/eventos/${eventoId}/pase`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pase-${codigo || eventoId}.pdf`;
    a.click();
  };

  return (
    <div className="border-t border-slate-100 pt-6 space-y-5">
      <div className="flex flex-wrap items-center gap-4">
        <button
          onClick={inscribirse}
          disabled={cargando}
          className="bg-indigo-600 text-white font-semibold px-6 py-3 rounded-xl hover:bg-indigo-700 transition shadow-md shadow-indigo-500/20"
        >
          {cargando ? 'Procesando inscripción...' : 'Inscribirme al Evento'}
        </button>

        {codigo && (
          <Link
            href="/mis-eventos"
            className="text-sm font-semibold text-indigo-600 hover:underline"
          >
            Ver en "Mis Inscripciones" →
          </Link>
        )}
      </div>

      {codigo && (
        <div className="bg-slate-50 border border-slate-200 p-6 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-2">
            <span
              className={`inline-block text-xs font-bold px-3 py-1 rounded-full uppercase ${
                estado === 'asistiendo'
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              Estado: {estado}
            </span>
            <p className="text-sm text-slate-600">
              Tu código único de acceso es:{' '}
              <strong className="text-indigo-700 bg-indigo-50 px-3 py-1 rounded-lg font-mono text-base">
                {codigo}
              </strong>
            </p>
            <p className="text-xs text-slate-500">
              Dicta o muestra este código al validador al ingresar al evento.
            </p>
          </div>

          <button
            onClick={descargarPDF}
            className="bg-slate-900 text-white text-xs font-bold px-5 py-3 rounded-xl hover:bg-indigo-600 transition shrink-0"
          >
            ⬇ Descargar Pase VIP en PDF
          </button>
        </div>
      )}
    </div>
  );
}
