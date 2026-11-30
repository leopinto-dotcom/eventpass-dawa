'use client';
import { useEffect, useState } from 'react';

/**
 * Vista exclusiva para el Rol Universidad (Administrador):
 * 1. Asigna a cualquier usuario como validador de entrada de un evento.
 * 2. Muestra Tabla 1: Total de alumnos registrados en los eventos.
 * 3. Muestra Tabla 2: Alumnos que ya ingresaron (estado 'asistiendo').
 */
export default function PanelUniversidadPage() {
  const [reporte, setReporte] = useState({
    eventos: [],
    todosRegistrados: [],
    todosAsistiendo: []
  });
  const [usuarios, setUsuarios] = useState([]);
  const [eventoSel, setEventoSel] = useState('');
  const [usuarioSel, setUsuarioSel] = useState('');
  const [alerta, setAlerta] = useState('');
  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

  const cargarDatos = async () => {
    const token = localStorage.getItem('eventpass_token');
    if (!token) return;

    const [resRep, resUsr] = await Promise.all([
      fetch(`${API_URL}/eventos/universidad/reporte`, {
        headers: { Authorization: `Bearer ${token}` }
      }),
      fetch(`${API_URL}/auth/usuarios`, {
        headers: { Authorization: `Bearer ${token}` }
      })
    ]);

    if (resRep.ok) {
      const dataRep = await resRep.json();
      setReporte(dataRep);
      if (dataRep.eventos.length > 0 && !eventoSel) {
        setEventoSel(dataRep.eventos[0]._id);
      }
    }
    if (resUsr.ok) {
      const dataUsr = await resUsr.json();
      setUsuarios(dataUsr);
      if (dataUsr.length > 0 && !usuarioSel) {
        setUsuarioSel(dataUsr[0]._id);
      }
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const asignarValidador = async (e) => {
    e.preventDefault();
    if (!eventoSel || !usuarioSel) return;

    const token = localStorage.getItem('eventpass_token');
    const res = await fetch(`${API_URL}/eventos/${eventoSel}/asignar-validador`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ usuarioId: usuarioSel })
    });

    const data = await res.json();
    if (res.ok) {
      setAlerta(data.mensaje);
      cargarDatos();
    }
  };

  return (
    <div className="space-y-10">
      <div>
        <span className="inline-block bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full mb-2">
          Administración Universitaria
        </span>
        <h1 className="text-3xl font-extrabold text-slate-900">Panel de Control Académico</h1>
        <p className="text-sm text-slate-500">
          Asigna validadores de puerta y supervisa en tiempo real los alumnos inscritos y asistentes.
        </p>
      </div>

      {/* Tarjetas de Resumen */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase">Eventos Activos</p>
          <p className="text-3xl font-extrabold text-slate-900 mt-1">{reporte.eventos.length}</p>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold text-indigo-500 uppercase">Total Alumnos Registrados</p>
          <p className="text-3xl font-extrabold text-indigo-600 mt-1">{reporte.todosRegistrados.length}</p>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold text-emerald-600 uppercase">Alumnos Asistiendo (En Evento)</p>
          <p className="text-3xl font-extrabold text-emerald-600 mt-1">{reporte.todosAsistiendo.length}</p>
        </div>
      </div>

      {/* Sección 1: Asignar cualquier usuario como Validador de un Evento */}
      <div className="bg-white p-7 rounded-3xl border border-slate-200 shadow-sm">
        <h2 className="text-lg font-extrabold text-slate-900 mb-1">
          Asignar Validador de Entrada a un Evento
        </h2>
        <p className="text-xs text-slate-500 mb-5">
          Selecciona un evento y designa a cualquier usuario registrado para habilitarle el control QR en puerta.
        </p>

        {alerta && (
          <div className="bg-emerald-50 text-emerald-800 text-sm p-3 rounded-xl mb-4 border border-emerald-200">
            ✓ {alerta}
          </div>
        )}

        <form onSubmit={asignarValidador} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <select
            className="border border-slate-300 rounded-xl px-4 py-2.5 text-sm bg-white"
            value={eventoSel}
            onChange={(e) => setEventoSel(e.target.value)}
          >
            {reporte.eventos.map((ev) => (
              <option key={ev._id} value={ev._id}>
                Evento: {ev.titulo}
              </option>
            ))}
          </select>

          <select
            className="border border-slate-300 rounded-xl px-4 py-2.5 text-sm bg-white"
            value={usuarioSel}
            onChange={(e) => setUsuarioSel(e.target.value)}
          >
            {usuarios.map((u) => (
              <option key={u._id} value={u._id}>
                {u.nombre} ({u.email}) — Rol: {u.rol}
              </option>
            ))}
          </select>

          <button
            type="submit"
            className="bg-slate-900 text-white text-sm font-bold px-5 py-2.5 rounded-xl hover:bg-indigo-600 transition"
          >
            Asignar como Validador
          </button>
        </form>
      </div>

      {/* Tabla 1: Total de Alumnos Registrados a los Eventos */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              1. Lista Total de Alumnos Registrados
            </h2>
            <p className="text-xs text-slate-500">
              Todos los estudiantes inscritos en los eventos publicados por empresas
            </p>
          </div>
          <span className="bg-indigo-50 text-indigo-700 text-xs font-bold px-3 py-1 rounded-full">
            {reporte.todosRegistrados.length} registros
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600 text-xs uppercase font-bold">
              <tr>
                <th className="px-6 py-3.5">Alumno</th>
                <th className="px-6 py-3.5">Correo</th>
                <th className="px-6 py-3.5">Evento</th>
                <th className="px-6 py-3.5">Código Pase</th>
                <th className="px-6 py-3.5">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reporte.todosRegistrados.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-slate-400">
                    Aún no hay alumnos registrados en ningún evento.
                  </td>
                </tr>
              ) : (
                reporte.todosRegistrados.map((fila, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/70">
                    <td className="px-6 py-4 font-bold text-slate-900">{fila.alumnoNombre}</td>
                    <td className="px-6 py-4 text-slate-600">{fila.alumnoEmail}</td>
                    <td className="px-6 py-4 text-slate-800">{fila.eventoTitulo}</td>
                    <td className="px-6 py-4 font-mono text-xs font-bold text-indigo-600">
                      {fila.codigoPase}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`text-xs font-bold px-2.5 py-1 rounded-full uppercase ${
                          fila.estado === 'asistiendo'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {fila.estado}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tabla 2: Alumnos que YA ASISTIERON / Están en el Evento */}
      <div className="bg-white rounded-3xl border border-emerald-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-emerald-100 bg-emerald-50/40 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-emerald-950">
              2. Alumnos Asistiendo en el Evento (Verificados)
            </h2>
            <p className="text-xs text-emerald-700">
              Estudiantes cuyo pase QR o código ya fue validado en puerta
            </p>
          </div>
          <span className="bg-emerald-600 text-white text-xs font-bold px-3 py-1 rounded-full">
            {reporte.todosAsistiendo.length} asistiendo
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600 text-xs uppercase font-bold">
              <tr>
                <th className="px-6 py-3.5">Alumno</th>
                <th className="px-6 py-3.5">Evento</th>
                <th className="px-6 py-3.5">Código Validado</th>
                <th className="px-6 py-3.5">Hora de Ingreso</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reporte.todosAsistiendo.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-6 py-8 text-center text-slate-400">
                    Ningún alumno ha sido validado en puerta todavía.
                  </td>
                </tr>
              ) : (
                reporte.todosAsistiendo.map((fila, idx) => (
                  <tr key={idx} className="hover:bg-emerald-50/30">
                    <td className="px-6 py-4 font-bold text-slate-900">{fila.alumnoNombre}</td>
                    <td className="px-6 py-4 text-slate-800">{fila.eventoTitulo}</td>
                    <td className="px-6 py-4 font-mono text-xs font-bold text-emerald-700">
                      {fila.codigoPase}
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-600">
                      {fila.horaIngreso
                        ? new Date(fila.horaIngreso).toLocaleString('es-PE')
                        : 'Confirmado'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
