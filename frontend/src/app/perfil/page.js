'use client';
import { useEffect, useState } from 'react';

/**
 * Pestaña Mi Perfil (/perfil):
 * Muestra los datos de la cuenta Google vinculada, rol principal, permiso de Validador
 * y permite actualizar el nombre visible en la plataforma.
 */
export default function MiPerfilPage() {
  const [perfil, setPerfil] = useState(null);
  const [nombre, setNombre] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

  useEffect(() => {
    const cargarPerfil = async () => {
      const token = localStorage.getItem('eventpass_token');
      if (!token) return;

      const res = await fetch(`${API_URL}/auth/perfil`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setPerfil(data);
        setNombre(data.nombre);
        localStorage.setItem('eventpass_user', JSON.stringify(data));
      }
    };
    cargarPerfil();
  }, [API_URL]);

  const guardarCambios = async (e) => {
    e.preventDefault();
    setMensaje('');
    setError('');
    const token = localStorage.getItem('eventpass_token');

    const res = await fetch(`${API_URL}/auth/perfil`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ nombre })
    });

    const data = await res.json();
    if (res.ok) {
      setMensaje(data.mensaje);
      localStorage.setItem('eventpass_token', data.token);
      localStorage.setItem('eventpass_user', JSON.stringify(data.usuario));
      setPerfil({ ...perfil, nombre: data.usuario.nombre });
    } else {
      setError(data.mensaje || 'Error al actualizar el perfil');
    }
  };

  if (!perfil) {
    return <div className="py-12 text-center text-slate-500 text-sm">Cargando perfil...</div>;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-4 mb-6">
          {perfil.avatar ? (
            <img
              src={perfil.avatar}
              alt={perfil.nombre}
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-2xl object-cover shadow-md border border-slate-200"
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white flex items-center justify-center text-2xl font-extrabold shadow-md">
              {perfil.nombre?.charAt(0).toUpperCase()}
            </div>
          )}

          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">{perfil.nombre}</h1>
            <p className="text-sm text-slate-500">{perfil.email}</p>
            <div className="flex flex-wrap items-center gap-2 mt-2">
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 uppercase">
                Rol Principal: {perfil.rol}
              </span>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700">
                ✓ Cuenta Google Verificada
              </span>
              {perfil.esValidador && (
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-100 text-amber-800 uppercase">
                  ✓ Permiso de Validador Activo
                </span>
              )}
            </div>
          </div>
        </div>

        {mensaje && (
          <div className="bg-emerald-50 text-emerald-700 p-3.5 rounded-xl text-sm mb-4 border border-emerald-200">
            ✓ {mensaje}
          </div>
        )}
        {error && (
          <div className="bg-rose-50 text-rose-700 p-3.5 rounded-xl text-sm mb-4 border border-rose-200">
            {error}
          </div>
        )}

        <form onSubmit={guardarCambios} className="space-y-4 border-t border-slate-100 pt-6">
          <h2 className="text-base font-extrabold text-slate-800">Editar Datos de Cuenta</h2>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Nombre visible / Razón Social
            </label>
            <input
              type="text"
              required
              className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Correo de Google vinculado (no editable)
            </label>
            <input
              type="email"
              disabled
              className="w-full border border-slate-200 bg-slate-50 text-slate-500 rounded-xl px-4 py-2.5 text-sm"
              value={perfil.email}
            />
          </div>

          <button
            type="submit"
            className="bg-slate-900 text-white text-sm font-bold px-6 py-3 rounded-xl hover:bg-indigo-600 transition"
          >
            Guardar Cambios
          </button>
        </form>
      </div>
    </div>
  );
}
