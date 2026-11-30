'use client';
import { useEffect, useState } from 'react';
import MapaSelector from '../../components/MapaSelector';

/**
 * Panel Integral de Empresa (/empresa):
 * 1. Crea eventos con:
 *    - Fecha de calendario (input type="date")
 *    - Hora del evento (input type="time")
 *    - Imagen seleccionada únicamente desde archivo local (input type="file")
 *    - Ubicación doble: botón GPS del dispositivo + selector interactivo directo en el mapa
 * 2. Asigna a cualquier usuario como validador manteniendo sus pestañas de usuario.
 * 3. Visualiza Tabla 1 (Alumnos Registrados) y Tabla 2 (Alumnos Asistiendo).
 */
export default function PanelEmpresaUnificadoPage() {
  const [formEvento, setFormEvento] = useState({
    titulo: '',
    descripcion: '',
    fecha: '',
    hora: '09:00',
    lugar: '',
    coordenadas: { lat: null, lng: null },
    categoria: 'Tecnología',
    imagen: ''
  });
  const [nombreArchivoImg, setNombreArchivoImg] = useState('');
  const [cargandoGPS, setCargandoGPS] = useState(false);
  const [errorGPS, setErrorGPS] = useState('');
  const [mostrarMapa, setMostrarMapa] = useState(true);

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
      fetch(`${API_URL}/eventos/empresa/reporte`, {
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

  // Seleccionar archivo de imagen desde el dispositivo
  const handleImagenArchivo = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setNombreArchivoImg(file.name);
    const reader = new FileReader();
    reader.onloadend = () => {
      setFormEvento((prev) => ({ ...prev, imagen: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  // Opción 1: Obtener ubicación actual mediante GPS del navegador
  const obtenerUbicacionGPS = () => {
    setErrorGPS('');
    if (!navigator.geolocation) {
      setErrorGPS('Tu navegador no soporta geolocalización GPS.');
      return;
    }

    setCargandoGPS(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        let direccionLegible = `GPS (${lat.toFixed(5)}, ${lng.toFixed(5)})`;

        try {
          const resp = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`
          );
          if (resp.ok) {
            const geoData = await resp.json();
            if (geoData.display_name) {
              direccionLegible = geoData.display_name;
            }
          }
        } catch {
          // Si falla Nominatim, mantiene coordenadas exactas
        }

        setFormEvento((prev) => ({
          ...prev,
          lugar: direccionLegible,
          coordenadas: { lat, lng }
        }));
        setMostrarMapa(true);
        setCargandoGPS(false);
      },
      (err) => {
        setCargandoGPS(false);
        setErrorGPS(
          err.code === 1
            ? 'Permiso de ubicación denegado. Puedes marcar el punto directamente en el mapa.'
            : 'No se pudo obtener la señal GPS. Selecciona el punto en el mapa.'
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // Opción 2: Actualizar ubicación cuando el usuario hace clic o mueve el pin en el mapa
  const handleSeleccionMapa = ({ lat, lng, direccion }) => {
    setErrorGPS('');
    setFormEvento((prev) => ({
      ...prev,
      lugar: direccion,
      coordenadas: { lat, lng }
    }));
  };

  const crearEvento = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('eventpass_token');
    const res = await fetch(`${API_URL}/eventos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(formEvento)
    });

    if (res.ok) {
      setAlerta('¡Evento registrado y publicado exitosamente!');
      setFormEvento({
        titulo: '',
        descripcion: '',
        fecha: '',
        hora: '09:00',
        lugar: '',
        coordenadas: { lat: null, lng: null },
        categoria: 'Tecnología',
        imagen: ''
      });
      setNombreArchivoImg('');
      cargarDatos();
    }
  };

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
        <span className="inline-block bg-violet-100 text-violet-700 text-xs font-bold px-3 py-1 rounded-full mb-2">
          Centro de Control Empresarial
        </span>
        <h1 className="text-3xl font-extrabold text-slate-900">Panel Integral de Empresa</h1>
        <p className="text-sm text-slate-500">
          Publica eventos con fecha, hora, imagen desde archivo y ubicación mediante GPS o mapa interactivo.
        </p>
      </div>

      {alerta && (
        <div className="bg-emerald-50 text-emerald-800 text-sm p-4 rounded-2xl border border-emerald-200 font-medium">
          ✓ {alerta}
        </div>
      )}

      {/* Tarjetas KPI */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase">Mis Eventos Publicados</p>
          <p className="text-3xl font-extrabold text-slate-900 mt-1">{reporte.eventos.length}</p>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold text-indigo-500 uppercase">Alumnos Registrados</p>
          <p className="text-3xl font-extrabold text-indigo-600 mt-1">{reporte.todosRegistrados.length}</p>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold text-emerald-600 uppercase">Alumnos Asistiendo</p>
          <p className="text-3xl font-extrabold text-emerald-600 mt-1">{reporte.todosAsistiendo.length}</p>
        </div>
      </div>

      {/* Bloque 1 y 2: Crear Evento + Asignar Validador */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Crear Evento */}
        <div className="bg-white p-7 rounded-3xl border border-slate-200 shadow-sm">
          <h2 className="text-lg font-extrabold text-slate-900 mb-1">1. Crear Nuevo Evento</h2>
          <p className="text-xs text-slate-500 mb-4">
            Selecciona fecha y hora, sube una imagen desde tu dispositivo y fija la ubicación por GPS o directamente en el mapa.
          </p>

          <form onSubmit={crearEvento} className="space-y-3.5">
            <input
              type="text"
              placeholder="Título del evento"
              required
              className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm"
              value={formEvento.titulo}
              onChange={(e) => setFormEvento({ ...formEvento, titulo: e.target.value })}
            />
            <textarea
              placeholder="Descripción y detalles"
              required
              rows={2}
              className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm"
              value={formEvento.descripcion}
              onChange={(e) => setFormEvento({ ...formEvento, descripcion: e.target.value })}
            />

            {/* Fecha (Calendario) y Hora */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Fecha del Evento (Calendario)
                </label>
                <input
                  type="date"
                  required
                  className="w-full border border-slate-300 rounded-xl px-4 py-2 text-sm bg-white"
                  value={formEvento.fecha}
                  onChange={(e) => setFormEvento({ ...formEvento, fecha: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Hora de Inicio
                </label>
                <input
                  type="time"
                  required
                  className="w-full border border-slate-300 rounded-xl px-4 py-2 text-sm bg-white"
                  value={formEvento.hora}
                  onChange={(e) => setFormEvento({ ...formEvento, hora: e.target.value })}
                />
              </div>
            </div>

            {/* Ubicación: Botón GPS + Selector en Mapa Interactivo */}
            <div className="space-y-2 pt-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="block text-[11px] font-bold text-slate-600">
                  Ubicación del Evento (GPS o Mapa)
                </label>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={obtenerUbicacionGPS}
                    disabled={cargandoGPS}
                    className="inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition"
                  >
                    <span>📍</span>
                    <span>{cargandoGPS ? 'Buscando GPS...' : 'Usar mi GPS'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMostrarMapa(!mostrarMapa)}
                    className="inline-flex items-center gap-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold px-3 py-1.5 rounded-lg transition border border-indigo-200"
                  >
                    <span>🗺</span>
                    <span>{mostrarMapa ? 'Ocultar Mapa' : 'Elegir en Mapa'}</span>
                  </button>
                </div>
              </div>

              <input
                type="text"
                placeholder="Dirección o referencia del lugar (se completa con GPS o clic en el mapa)"
                required
                className="w-full border border-slate-300 rounded-xl px-4 py-2 text-sm"
                value={formEvento.lugar}
                onChange={(e) => setFormEvento({ ...formEvento, lugar: e.target.value })}
              />

              {mostrarMapa && (
                <MapaSelector
                  coordenadas={formEvento.coordenadas}
                  onSeleccionarUbicacion={handleSeleccionMapa}
                />
              )}

              {formEvento.coordenadas?.lat && (
                <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl text-xs text-emerald-800">
                  <span className="font-mono">
                    Coordenadas: {formEvento.coordenadas.lat.toFixed(5)}, {formEvento.coordenadas.lng.toFixed(5)}
                  </span>
                  <a
                    href={`https://www.google.com/maps?q=${formEvento.coordenadas.lat},${formEvento.coordenadas.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold underline"
                  >
                    Abrir en Google Maps ↗
                  </a>
                </div>
              )}

              {errorGPS && <p className="text-xs text-rose-600 font-medium">{errorGPS}</p>}
            </div>

            {/* Imagen únicamente mediante selección de archivo */}
            <div className="space-y-2 pt-1">
              <label className="block text-[11px] font-bold text-slate-600">
                Imagen de Portada (Seleccionar archivo de imagen)
              </label>
              <label className="flex flex-col items-center justify-center w-full border-2 border-dashed border-slate-300 hover:border-indigo-500 rounded-2xl p-4 cursor-pointer bg-slate-50/70 hover:bg-indigo-50/40 transition">
                <span className="text-xs font-bold text-indigo-700">
                  {nombreArchivoImg ? `Archivo seleccionado: ${nombreArchivoImg}` : '📁 Haz clic para seleccionar una imagen (JPG, PNG, WEBP)'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImagenArchivo}
                  className="hidden"
                />
              </label>

              {formEvento.imagen && (
                <img
                  src={formEvento.imagen}
                  alt="Vista previa"
                  className="h-32 w-full object-cover rounded-xl border border-slate-200"
                />
              )}
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-600 text-white text-sm font-bold py-3 rounded-xl hover:bg-indigo-700 transition"
            >
              + Publicar Evento
            </button>
          </form>
        </div>

        {/* Asignar Validador */}
        <div className="bg-white p-7 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 mb-1">
              2. Asignar Validador de Entrada
            </h2>
            <p className="text-xs text-slate-500 mb-5">
              Designa a cualquier usuario registrado para validar códigos de acceso en tu evento. El usuario conservará todas sus pestañas habituales y se le agregará la vista de Validador.
            </p>

            <form onSubmit={asignarValidador} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Selecciona Evento</label>
                <select
                  className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm bg-white"
                  value={eventoSel}
                  onChange={(e) => setEventoSel(e.target.value)}
                >
                  {reporte.eventos.map((ev) => (
                    <option key={ev._id} value={ev._id}>
                      {ev.titulo} ({ev.fecha} • {ev.hora || '09:00'})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Selecciona Usuario</label>
                <select
                  className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm bg-white"
                  value={usuarioSel}
                  onChange={(e) => setUsuarioSel(e.target.value)}
                >
                  {usuarios.map((u) => (
                    <option key={u._id} value={u._id}>
                      {u.nombre} ({u.email}) — Rol: {u.rol} {u.esValidador ? '[Validador]' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="w-full bg-slate-900 text-white text-sm font-bold py-3 rounded-xl hover:bg-indigo-600 transition"
              >
                Asignar como Validador
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Tabla 1: Total de Alumnos Registrados */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Lista Total de Alumnos Registrados
            </h2>
            <p className="text-xs text-slate-500">Todos los alumnos inscritos en tus eventos</p>
          </div>
          <span className="bg-indigo-50 text-indigo-700 text-xs font-bold px-3 py-1 rounded-full">
            {reporte.todosRegistrados.length} inscritos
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
                    Aún no hay alumnos registrados.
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

      {/* Tabla 2: Alumnos Asistiendo */}
      <div className="bg-white rounded-3xl border border-emerald-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-emerald-100 bg-emerald-50/40 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-emerald-950">
              Alumnos Asistiendo en el Evento (Verificados en Puerta)
            </h2>
            <p className="text-xs text-emerald-700">Estudiantes cuyo código ya fue validado</p>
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
                    Ningún alumno validado en puerta todavía.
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
