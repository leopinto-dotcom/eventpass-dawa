'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [esRegistro, setEsRegistro] = useState(false);
  const [rol, setRol] = useState('alumno');
  const [error, setError] = useState('');
  const [cargandoGoogle, setCargandoGoogle] = useState(false);
  const googleBtnRef = useRef(null);
  const rolRef = useRef(rol);

  const router = useRouter();
  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';
  const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '395902746058-tsanvt1149ppct8q11cm4058jh98o79k.apps.googleusercontent.com';

  useEffect(() => {
    rolRef.current = rol;
  }, [rol]);

  const redirigirPorRol = (rolUsuario) => {
    if (rolUsuario === 'empresa') return '/empresa';
    if (rolUsuario === 'admin') return '/admin';
    return '/mis-eventos';
  };

  const completarSesion = (data) => {
    localStorage.setItem('eventpass_token', data.token);
    localStorage.setItem('eventpass_user', JSON.stringify(data.usuario));
    document.cookie = `eventpass_token=${data.token}; path=/; max-age=86400`;

    router.push(redirigirPorRol(data.usuario.rol));
    router.refresh();
  };

  // Procesar respuesta oficial de Google Identity Services
  const handleGoogleCredentialResponse = async (response) => {
    setError('');
    setCargandoGoogle(true);
    try {
      const res = await fetch(`${API_URL}/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          credential: response.credential,
          rol: rolRef.current
        })
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.mensaje || 'No se pudo iniciar sesión con Google.');
        setCargandoGoogle(false);
        return;
      }

      completarSesion(data);
    } catch {
      setError('Error de conexión al validar la cuenta de Google con el servidor.');
      setCargandoGoogle(false);
    }
  };

  // Cargar SDK oficial de Google Identity Services y renderizar el botón
  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || typeof window === 'undefined') return;

    const inicializarGoogle = () => {
      if (!window.google?.accounts?.id || !googleBtnRef.current) return;

      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleGoogleCredentialResponse
      });

      googleBtnRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: 'outline',
        size: 'large',
        shape: 'pill',
        text: esRegistro ? 'signup_with' : 'continue_with',
        width: 340,
        locale: 'es'
      });
    };

    if (window.google?.accounts?.id) {
      inicializarGoogle();
      return;
    }

    const scriptId = 'google-gsi-client';
    let script = document.getElementById(scriptId);
    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = inicializarGoogle;
      document.body.appendChild(script);
    } else {
      script.addEventListener('load', inicializarGoogle);
      return () => script.removeEventListener('load', inicializarGoogle);
    }
  }, [GOOGLE_CLIENT_ID, esRegistro]);

  return (
    <div className="max-w-md mx-auto bg-white p-8 rounded-3xl border border-slate-200 shadow-sm mt-8">
      <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center text-white font-extrabold text-xl shadow-md shadow-indigo-500/20 mb-5">
        E
      </div>

      <h1 className="text-2xl font-extrabold text-slate-900 mb-2">
        {esRegistro ? 'Registrarse con Google' : 'Iniciar Sesión con Google'}
      </h1>
      <p className="text-sm text-slate-500 mb-6">
        El acceso a EventPass se realiza exclusivamente mediante tu cuenta de Google.
      </p>

      {error && (
        <div className="bg-rose-50 text-rose-600 text-sm p-3.5 rounded-xl mb-5 border border-rose-200">
          {error}
        </div>
      )}

      {/* Selector de rol visible cuando es primera vez / registro */}
      {esRegistro && (
        <div className="mb-5">
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            Selecciona tu Tipo de Perfil Inicial
          </label>
          <select
            className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm bg-white font-medium"
            value={rol}
            onChange={(e) => setRol(e.target.value)}
          >
            <option value="alumno">🎓 Alumno (Inscribirme y obtener pase con código)</option>
            <option value="empresa">🏢 Empresa (Crear eventos, asignar validadores y ver tablas)</option>
            <option value="admin">🛡️ Administrador (Cambiar roles, ver usuarios y editar eventos)</option>
          </select>
        </div>
      )}

      {/* Botón Único de Acceso con Google */}
      <div className="py-2">
        {GOOGLE_CLIENT_ID ? (
          <div className="flex flex-col items-center">
            <div ref={googleBtnRef} className="w-full flex justify-center" />
            {cargandoGoogle && (
              <p className="text-xs text-indigo-600 font-semibold mt-3">
                Autenticando con Google...
              </p>
            )}
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-center space-y-2.5">
            <button
              type="button"
              onClick={() =>
                setError(
                  'Falta configurar NEXT_PUBLIC_GOOGLE_CLIENT_ID en frontend/.env.local con tu Client ID de Google Cloud.'
                )
              }
              className="w-full flex items-center justify-center gap-3 bg-white hover:bg-slate-100 text-slate-800 font-bold text-sm py-3 px-4 rounded-xl border border-slate-300 shadow-sm transition"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
                />
              </svg>
              <span>{esRegistro ? 'Registrarse con Google' : 'Continuar con Google'}</span>
            </button>
            <p className="text-[11px] text-slate-500">
              Configura <code className="font-mono text-indigo-600">NEXT_PUBLIC_GOOGLE_CLIENT_ID</code> en{' '}
              <code className="font-mono">.env.local</code> para habilitar la ventana de Google.
            </p>
          </div>
        )}
      </div>

      <div className="mt-6 pt-5 border-t border-slate-100 text-center">
        <button
          type="button"
          onClick={() => {
            setError('');
            setEsRegistro(!esRegistro);
          }}
          className="text-xs text-indigo-600 font-semibold hover:underline"
        >
          {esRegistro
            ? '¿Ya tienes una cuenta vinculada? Iniciar sesión con Google'
            : '¿Primera vez en EventPass? Elige tu rol y regístrate con Google'}
        </button>
      </div>
    </div>
  );
}
