'use client';
import { useEffect, useState } from 'react';
import MapaSelector from '../../components/MapaSelector';

/**
 * Panel Exclusivo del Administrador (/admin):
 * 1. Cambia el rol de cualquier usuario con ventana modal de confirmación.
 * 2. Visualiza todos los usuarios registrados diferenciados por categoría (Empresas vs Alumnos).
 * 3. Crea nuevos eventos (con fecha, hora, archivo de imagen y ubicación por GPS o mapa interactivo) y permite modificar existentes.
 */
export default function PanelAdminPage() {
  const [usuarios, setUsuarios] = useState([]);
  const [eventos, setEventos] = useState([]);
  const [alerta, setAlerta] = useState('');

  // Modal de confirmación para cambio de rol
  const [modalCambioRol, setModalCambioRol] = useState(null);

  // Estado para crear o editar evento
  const [editandoId, setEditandoId] = useState(null);
  const [nombreArchivoImg, setNombreArchivoImg] = useState('');
  const [cargandoGPS, setCargandoGPS] = useState(false);
  const [errorGPS, setErrorGPS] = useState('');
  const [mostrarMapa, setMostrarMapa] = useState(true);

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

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

  const cargarTodo = async () => {
    const token = localStorage.getItem('eventpass_token');
    if (!token) return;

    const [resUsr, resEv] = await Promise.all([
      fetch(`${API_URL}/auth/usuarios`, { headers: { Authorization: `Bearer ${token}` } }),
      fetch(`${API_URL}/eventos`, { cache: 'no-store' })
    ]);

    if (resUsr.ok) setUsuarios(await resUsr.json());
    if (resEv.ok) setEventos(await resEv.json());
  };

  useEffect(() => {
    cargarTodo();
  }, []);

  const solicitarCambioRol = (usuario, nuevoRol) => {
    if (usuario.rol === nuevoRol) return;
    setModalCambioRol({
      usuarioId: usuario._id,
      nombre: usuario.nombre,
      email: usuario.email,
      rolActual: usuario.rol,
      nuevoRol
    });
  };

  const confirmarCambioRol = async () => {
    if (!modalCambioRol) return;
    const token = localStorage.getItem('eventpass_token');
    const res = await fetch(`${API_URL}/auth/usuarios/${modalCambioRol.usuarioId}/rol`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ rol: modalCambioRol.nuevoRol })
    });

    const data = await res.json();
    if (res.ok) {
      setAlerta(data.mensaje);
      cargarTodo();
    }
    setModalCambioRol(null);
  };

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
          // Mantener coordenadas si falla geocodificación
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

  const handleSeleccionMapa = ({ lat, lng, direccion }) => {
    setErrorGPS('');
    setFormEvento((prev) => ({
      ...prev,
      lugar: direccion,
      coordenadas: { lat, lng }
    }));
  };

  const seleccionarParaEditar = (ev) => {
    setEditandoId(ev._id);
    setNombreArchivoImg('');
    setMostrarMapa(true);
    setFormEvento({
      titulo: ev.titulo,
      descripcion: ev.descripcion,
      fecha: ev.fecha,
      hora: ev.hora || '09:00',
      lugar: ev.lugar,
      coordenadas: ev.coordenadas || { lat: null, lng: null },
      categoria: ev.categoria || 'Tecnología',
      imagen: ev.imagen || ''
    });
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  };

  const cancelarEdicion = () => {
    setEditandoId(null);
    setNombreArchivoImg('');
    setErrorGPS('');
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
  };

  const guardarEvento = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('eventpass_token');
    const url = editandoId ? `${API_URL}/eventos/${editandoId}` : `${API_URL}/eventos`;
    const method = editandoId ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(formEvento)
    });

    if (res.ok) {
      setAlerta(editandoId ? '¡Evento modificado correctamente!' : '¡Nuevo evento creado por Admin!');
      cancelarEdicion();
      cargarTodo();
    }
  };

  const listaEmpresas = usuarios.filter((u) => u.rol === 'empresa');
  const listaAlumnos = usuarios.filter((u) => u.rol === 'alumno');
  const listaAdmins = usuarios.filter((u) => u.rol === 'admin');

  return (
    <div className="space-y-10">
      {/* MODAL DE CONFIRMACIÓN DE CAMBIO DE ROL */}
      {modalCambioRol && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-7 shadow-2xl border border-slate-200 space-y-5">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center text-xl font-extrabold">
              !
            </div>
            <div>
              <h3 className="text-xl font-extrabold text-slate-900">
                Confirmar Cambio de Rol
              </h3>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                ¿Estás seguro de que deseas cambiar el rol de{' '}
                <strong className="text-slate-900">{modalCambioRol.nombre}</strong> ({modalCambioRol.email}) de{' '}
                <span className="uppercase font-bold text-slate-700">{modalCambioRol.rolActual}</span> a{' '}
                <span className="uppercase font-extrabold text-indigo-600">{modalCambioRol.nuevoRol}</span>?
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setModalCambioRol(null)}
                className="px-4 py-2.5 rounded-xl text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmarCambioRol}
                className="px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition shadow-md shadow-indigo-500/20"
              >
                Sí, Confirmar Cambio
              </button>
            </div>
          </div>
        </div>
      )}

      <div>
        <span className="inline-block bg-rose-100 text-rose-800 text-xs font-bold px-3 py-1 rounded-full mb-2">
          Supervisión Global del Sistema
        </span>
        <h1 className="text-3xl font-extrabold text-slate-900">Panel de Administración</h1>
        <p className="text-sm text-slate-500">
          Gestiona los roles de usuario con confirmación, audita cuentas por categoría y crea o modifica eventos.
        </p>
      </div>

      {alerta && (
        <div className="bg-emerald-50 text-emerald-800 text-sm p-4 rounded-2xl border border-emerald-200 font-medium">
          ✓ {alerta}
        </div>
      )}

      {/* Resumen por Categoría */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold text-violet-600 uppercase">Categoría: Empresas</p>
          <p className="text-3xl font-extrabold text-slate-900 mt-1">{listaEmpresas.length}</p>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold text-sky-600 uppercase">Categoría: Alumnos</p>
          <p className="text-3xl font-extrabold text-slate-900 mt-1">{listaAlumnos.length}</p>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold text-indigo-600 uppercase">Total Eventos Registrados</p>
          <p className="text-3xl font-extrabold text-slate-900 mt-1">{eventos.length}</p>
        </div>
      </div>

      {/* SECCIÓN 1: Usuarios diferenciados por Categoría */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl border border-violet-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-violet-100 bg-violet-50/50 flex items-center justify-between">
            <div>
              <h2 className="text-base font-extrabold text-violet-950">🏢 Categoría: Empresas</h2>
              <p className="text-xs text-violet-700">Cuentas habilitadas para organizar eventos</p>
            </div>
            <span className="bg-violet-600 text-white text-xs font-bold px-2.5 py-1 rounded-full">
              {listaEmpresas.length}
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {listaEmpresas.length === 0 ? (
              <p className="p-6 text-center text-xs text-slate-400">No hay empresas registradas aún.</p>
            ) : (
              listaEmpresas.map((u) => (
                <div key={u._id} className="p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-sm text-slate-900">{u.nombre}</p>
                    <p className="text-xs text-slate-500">{u.email}</p>
                  </div>
                  <select
                    value={u.rol}
                    onChange={(e) => solicitarCambioRol(u, e.target.value)}
                    className="border border-slate-300 rounded-xl px-2.5 py-1.5 text-xs font-bold bg-white"
                  >
                    <option value="empresa">Empresa</option>
                    <option value="alumno">Alumno</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-sky-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-sky-100 bg-sky-50/50 flex items-center justify-between">
            <div>
              <h2 className="text-base font-extrabold text-sky-950">🎓 Categoría: Alumnos</h2>
              <p className="text-xs text-sky-700">Cambia el rol a "Empresa" para habilitarles creación de eventos</p>
            </div>
            <span className="bg-sky-600 text-white text-xs font-bold px-2.5 py-1 rounded-full">
              {listaAlumnos.length}
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {listaAlumnos.length === 0 ? (
              <p className="p-6 text-center text-xs text-slate-400">No hay alumnos registrados aún.</p>
            ) : (
              listaAlumnos.map((u) => (
                <div key={u._id} className="p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-sm text-slate-900">
                      {u.nombre}{' '}
                      {u.esValidador && (
                        <span className="text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full ml-1">
                          Validador
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-slate-500">{u.email}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => solicitarCambioRol(u, 'empresa')}
                      className="bg-violet-600 text-white text-xs font-bold px-3 py-1.5 rounded-xl hover:bg-violet-700 transition"
                    >
                      Hacer Empresa
                    </button>
                    <select
                      value={u.rol}
                      onChange={(e) => solicitarCambioRol(u, e.target.value)}
                      className="border border-slate-300 rounded-xl px-2 py-1.5 text-xs font-semibold bg-white"
                    >
                      <option value="alumno">Alumno</option>
                      <option value="empresa">Empresa</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Administradores */}
      {listaAdmins.length > 0 && (
        <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm">
          <h3 className="text-sm font-extrabold text-slate-700 mb-3">
            Administradores del Sistema ({listaAdmins.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {listaAdmins.map((u) => (
              <div key={u._id} className="flex items-center justify-between border border-slate-100 p-3 rounded-2xl">
                <div>
                  <p className="font-bold text-xs text-slate-900">{u.nombre}</p>
                  <p className="text-[11px] text-slate-500">{u.email}</p>
                </div>
                <select
                  value={u.rol}
                  onChange={(e) => solicitarCambioRol(u, e.target.value)}
                  className="border border-slate-300 rounded-lg px-2 py-1 text-xs font-bold bg-white"
                >
                  <option value="admin">Admin</option>
                  <option value="empresa">Empresa</option>
                  <option value="alumno">Alumno</option>
                </select>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECCIÓN 2: Gestión de Eventos (Crear y Modificar eventos existentes) */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100">
            <h2 className="text-lg font-extrabold text-slate-900">Eventos Registrados</h2>
            <p className="text-xs text-slate-500">Haz clic en "Modificar" para editar cualquier evento</p>
          </div>
          <div className="divide-y divide-slate-100">
            {eventos.map((ev) => (
              <div key={ev._id} className="p-5 flex items-center justify-between gap-4 hover:bg-slate-50">
                <div className="flex items-center gap-3.5">
                  <img
                    src={ev.imagen}
                    alt={ev.titulo}
                    className="w-14 h-14 rounded-xl object-cover shrink-0 border border-slate-200"
                  />
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">{ev.titulo}</h3>
                    <p className="text-xs text-slate-500">
                      🗓 {ev.fecha} • 🕒 {ev.hora || '09:00'} hrs • 📍 {ev.lugar}
                    </p>
                    <p className="text-[11px] text-indigo-600 font-semibold mt-0.5">
                      Creado por: {ev.creador?.nombre || 'Organizador'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => seleccionarParaEditar(ev)}
                  className="bg-slate-900 text-white text-xs font-bold px-3.5 py-2 rounded-xl hover:bg-indigo-600 transition shrink-0"
                >
                  ✎ Modificar
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Formulario para Crear o Modificar Evento */}
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm h-fit">
          <h2 className="text-lg font-extrabold text-slate-900 mb-1">
            {editandoId ? 'Modificar Evento Existente' : 'Crear Nuevo Evento'}
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            {editandoId
              ? 'Actualiza fecha, hora, imagen desde archivo o ubicación (GPS o mapa).'
              : 'Publica un nuevo evento directamente como Administrador.'}
          </p>

          <form onSubmit={guardarEvento} className="space-y-3">
            <input
              type="text"
              placeholder="Título del evento"
              required
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
              value={formEvento.titulo}
              onChange={(e) => setFormEvento({ ...formEvento, titulo: e.target.value })}
            />
            <textarea
              placeholder="Descripción"
              required
              rows={2}
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
              value={formEvento.descripcion}
              onChange={(e) => setFormEvento({ ...formEvento, descripcion: e.target.value })}
            />

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Fecha (Calendario)
                </label>
                <input
                  type="date"
                  required
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white"
                  value={formEvento.fecha}
                  onChange={(e) => setFormEvento({ ...formEvento, fecha: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Hora
                </label>
                <input
                  type="time"
                  required
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white"
                  value={formEvento.hora}
                  onChange={(e) => setFormEvento({ ...formEvento, hora: e.target.value })}
                />
              </div>
            </div>

            {/* Ubicación: GPS + Mapa Interactivo */}
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <label className="block text-[11px] font-bold text-slate-600">
                  Ubicación (GPS o Mapa)
                </label>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={obtenerUbicacionGPS}
                    disabled={cargandoGPS}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold px-2.5 py-1 rounded-lg transition"
                  >
                    {cargandoGPS ? 'Buscando...' : '📍 Usar GPS'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMostrarMapa(!mostrarMapa)}
                    className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[11px] font-bold px-2.5 py-1 rounded-lg border border-indigo-200 transition"
                  >
                    {mostrarMapa ? 'Ocultar' : '🗺 Mapa'}
                  </button>
                </div>
              </div>

              <input
                type="text"
                placeholder="Lugar o dirección (GPS o mapa)"
                required
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm"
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
                <p className="text-[11px] font-mono text-emerald-700">
                  Lat: {formEvento.coordenadas.lat.toFixed(5)}, Lng: {formEvento.coordenadas.lng.toFixed(5)}
                </p>
              )}
              {errorGPS && <p className="text-xs text-rose-600">{errorGPS}</p>}
            </div>

            {/* Selección de Imagen desde Archivo */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold text-slate-600">
                Imagen del Evento (Archivo local)
              </label>
              <label className="flex items-center justify-center w-full border-2 border-dashed border-slate-300 hover:border-indigo-500 rounded-xl p-3 cursor-pointer bg-slate-50 hover:bg-indigo-50/40 transition text-center">
                <span className="text-xs font-bold text-indigo-700">
                  {nombreArchivoImg ? `Archivo: ${nombreArchivoImg}` : '📁 Seleccionar archivo de imagen'}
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
                  className="h-24 w-full object-cover rounded-xl border border-slate-200"
                />
              )}
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="submit"
                className="flex-1 bg-indigo-600 text-white text-sm font-bold py-2.5 rounded-xl hover:bg-indigo-700 transition"
              >
                {editandoId ? 'Guardar Cambios' : '+ Crear Evento'}
              </button>
              {editandoId && (
                <button
                  type="button"
                  onClick={cancelarEdicion}
                  className="bg-slate-200 text-slate-700 text-xs font-bold px-3 py-2.5 rounded-xl hover:bg-slate-300"
                >
                  Cancelar
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
