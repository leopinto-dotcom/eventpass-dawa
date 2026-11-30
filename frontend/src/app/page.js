import Link from 'next/link';
import EventCard from '../components/EventCard';

async function obtenerEventos() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';
  try {
    const res = await fetch(`${apiUrl}/eventos`, { cache: 'no-store' });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const eventos = await obtenerEventos();

  return (
    <section className="space-y-12">
      <div className="relative overflow-hidden bg-slate-900 rounded-3xl p-8 sm:p-12 md:p-14 text-white shadow-xl">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-indigo-600/30 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 backdrop-blur-sm text-xs font-semibold px-3.5 py-1.5 rounded-full mb-5 text-indigo-200">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Plataforma Oficial de Eventos 2026
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight leading-tight mb-4">
            Conecta Empresas, Alumnos y{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-emerald-300">
              Control de Asistencia
            </span>
          </h1>

          <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-8">
            Las empresas organizan eventos y supervisan la asistencia en tiempo real, los alumnos obtienen su pase oficial con código único en PDF y el administrador gestiona todo el ecosistema.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="#catalogo"
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm px-6 py-3 rounded-xl transition shadow-lg shadow-indigo-600/30"
            >
              Ver Eventos Disponibles
            </a>
            <Link
              href="/login"
              className="bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-sm px-6 py-3 rounded-xl transition"
            >
              Iniciar Sesión / Registrarse
            </Link>
          </div>
        </div>
      </div>

      <div id="catalogo">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Catálogo de Eventos Activos
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Inscríbete como alumno para generar tu código de acceso oficial
            </p>
          </div>
          <span className="hidden sm:inline-block bg-indigo-50 text-indigo-700 text-xs font-bold px-3 py-1.5 rounded-full">
            {eventos.length} {eventos.length === 1 ? 'evento publicado' : 'eventos publicados'}
          </span>
        </div>

        {eventos.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-300 rounded-3xl p-12 text-center">
            <p className="text-slate-600 font-medium mb-2">Aún no hay eventos registrados</p>
            <p className="text-sm text-slate-400">
              Ingresa con una cuenta de rol <strong>Empresa</strong> o <strong>Admin</strong> para publicar el primer evento.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {eventos.map((ev) => (
              <EventCard key={ev._id} evento={ev} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
