'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';

export default function Navbar() {
  const [usuario, setUsuario] = useState(null);
  const router = useRouter();
  const pathname = usePathname();
  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

  useEffect(() => {
    const token = localStorage.getItem('eventpass_token');
    const userData = localStorage.getItem('eventpass_user');
    if (userData) setUsuario(JSON.parse(userData));

    // Sincronizamos el perfil con el backend por si el usuario fue asignado como validador o cambiado de rol
    if (token) {
      fetch(`${API_URL}/auth/perfil`, {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data) {
            setUsuario(data);
            localStorage.setItem('eventpass_user', JSON.stringify(data));
          }
        })
        .catch(() => {});
    }
  }, [pathname, API_URL]);

  const cerrarSesion = () => {
    localStorage.removeItem('eventpass_token');
    localStorage.removeItem('eventpass_user');
    document.cookie = 'eventpass_token=; path=/; max-age=0';
    setUsuario(null);
    router.push('/login');
  };

  const badgeRol = {
    alumno: { label: 'Alumno', color: 'bg-sky-100 text-sky-700' },
    empresa: { label: 'Empresa', color: 'bg-violet-100 text-violet-700' },
    admin: { label: 'Admin', color: 'bg-rose-100 text-rose-800' }
  };

  return (
    <nav className="bg-white/90 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center text-white font-extrabold shadow-md shadow-indigo-500/20 group-hover:scale-105 transition">
            E
          </div>
          <span className="text-xl font-extrabold tracking-tight text-slate-900">
            Event<span className="text-indigo-600">Pass</span>
          </span>
        </Link>

        <div className="flex items-center gap-1.5 sm:gap-3 text-sm font-semibold overflow-x-auto">
          <Link
            href="/"
            className={`px-3 py-1.5 rounded-lg transition whitespace-nowrap ${
              pathname === '/' ? 'text-indigo-600 bg-indigo-50/70' : 'text-slate-600 hover:text-indigo-600'
            }`}
          >
            Eventos
          </Link>

          {/* Pestaña Alumno (se mantiene incluso si es asignado como validador) */}
          {usuario?.rol === 'alumno' && (
            <Link
              href="/mis-eventos"
              className={`px-3 py-1.5 rounded-lg transition whitespace-nowrap ${
                pathname === '/mis-eventos' ? 'text-indigo-600 bg-indigo-50/70' : 'text-slate-600 hover:text-indigo-600'
              }`}
            >
              Mis Inscripciones
            </Link>
          )}

          {/* Pestaña Validador: se agrega sin quitarle sus pestañas de usuario */}
          {(usuario?.esValidador || usuario?.rol === 'empresa' || usuario?.rol === 'admin') && (
            <Link
              href="/validar"
              className={`px-3 py-1.5 rounded-lg transition whitespace-nowrap ${
                pathname === '/validar' ? 'text-amber-700 bg-amber-50' : 'text-slate-600 hover:text-amber-700'
              }`}
            >
              Validar Entrada
            </Link>
          )}

          {/* Pestaña Empresa */}
          {(usuario?.rol === 'empresa' || usuario?.rol === 'admin') && (
            <Link
              href="/empresa"
              className={`px-3 py-1.5 rounded-lg transition whitespace-nowrap ${
                pathname === '/empresa' ? 'text-violet-700 bg-violet-50' : 'text-slate-600 hover:text-violet-700'
              }`}
            >
              Panel Empresa
            </Link>
          )}

          {/* Pestaña Admin */}
          {usuario?.rol === 'admin' && (
            <Link
              href="/admin"
              className={`px-3 py-1.5 rounded-lg transition whitespace-nowrap ${
                pathname === '/admin' ? 'text-rose-700 bg-rose-50' : 'text-slate-600 hover:text-rose-700'
              }`}
            >
              Panel Admin
            </Link>
          )}

          {/* Pestaña Mi Perfil para cualquier usuario autenticado */}
          {usuario && (
            <Link
              href="/perfil"
              className={`px-3 py-1.5 rounded-lg transition whitespace-nowrap ${
                pathname === '/perfil' ? 'text-slate-900 bg-slate-100' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Mi Perfil
            </Link>
          )}

          {usuario ? (
            <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
              <span className={`hidden lg:inline-block text-xs font-bold px-2.5 py-1 rounded-full ${badgeRol[usuario.rol]?.color}`}>
                {badgeRol[usuario.rol]?.label}
              </span>
              {usuario.esValidador && usuario.rol === 'alumno' && (
                <span className="hidden lg:inline-block text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                  +Validador
                </span>
              )}
              <button
                onClick={cerrarSesion}
                className="text-slate-500 hover:text-rose-600 text-xs font-bold px-2 py-1 transition"
              >
                Salir
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="bg-indigo-600 text-white px-4 py-2 rounded-xl hover:bg-indigo-700 transition shadow-md shadow-indigo-500/20"
            >
              Ingresar
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
