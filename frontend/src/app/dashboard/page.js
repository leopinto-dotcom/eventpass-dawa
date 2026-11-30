'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

/**
 * Vista para el Rol Empresa: Registra y publica nuevos eventos.
 */
export default function DashboardEmpresaPage() {
  const [form, setForm] = useState({
    titulo: '',
    descripcion: '',
    fecha: '',
    lugar: '',
    categoria: 'Tecnología'
  });
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();
  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

  const crearEvento = async (e) => {
    e.preventDefault();
    setError('');
    const token = localStorage.getItem('eventpass_token');

    const res = await fetch(`${API_URL}/eventos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(form)
    });

    const data = await res.json();
    if (res.ok) {
      setMensaje('¡Evento registrado y publicado correctamente!');
      setForm({ titulo: '', descripcion: '', fecha: '', lugar: '', categoria: 'Tecnología' });
      setTimeout(() => router.push('/'), 1200);
    } else {
      setError(data.mensaje || 'Solo las cuentas con rol Empresa o Universidad pueden crear eventos.');
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
      <span className="inline-block bg-violet-100 text-violet-700 text-xs font-bold px-3 py-1 rounded-full mb-2">
        Portal de Empresas Organizadoras
      </span>
      <h1 className="text-2xl font-extrabold text-slate-900 mb-2">Registrar Nuevo Evento</h1>
      <p className="text-sm text-slate-500 mb-6">
        Publica una conferencia, taller o convocatoria para que los alumnos puedan inscribirse.
      </p>

      {mensaje && (
        <div className="bg-emerald-50 text-emerald-700 p-3 rounded-xl text-sm mb-4 border border-emerald-200">
          {mensaje}
        </div>
      )}
      {error && (
        <div className="bg-rose-50 text-rose-700 p-3 rounded-xl text-sm mb-4 border border-rose-200">
          {error}
        </div>
      )}

      <form onSubmit={crearEvento} className="space-y-4">
        <input
          type="text"
          placeholder="Título del evento"
          required
          className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm"
          value={form.titulo}
          onChange={(e) => setForm({ ...form, titulo: e.target.value })}
        />
        <textarea
          placeholder="Descripción detallada y temática"
          required
          rows={3}
          className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm"
          value={form.descripcion}
          onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Fecha y hora (ej. 15 Dic 2026 - 18:00)"
            required
            className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm"
            value={form.fecha}
            onChange={(e) => setForm({ ...form, fecha: e.target.value })}
          />
          <input
            type="text"
            placeholder="Lugar / Auditorio / Enlace"
            required
            className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm"
            value={form.lugar}
            onChange={(e) => setForm({ ...form, lugar: e.target.value })}
          />
        </div>

        <button
          type="submit"
          className="bg-indigo-600 text-white font-semibold px-6 py-3 rounded-xl hover:bg-indigo-700 transition shadow-md shadow-indigo-500/20"
        >
          Publicar Evento
        </button>
      </form>
    </div>
  );
}
