import Link from 'next/link';

export default function EventCard({ evento }) {
  const tieneGPS = evento.coordenadas?.lat && evento.coordenadas?.lng;

  return (
    <article className="group bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col">
      <div className="relative h-52 w-full bg-slate-900 overflow-hidden">
        <img
          src={evento.imagen}
          alt={evento.titulo}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-95"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent"></div>
        <span className="absolute top-3.5 left-3.5 bg-white/95 backdrop-blur-sm text-indigo-700 text-xs font-bold px-3 py-1 rounded-full shadow-sm">
          {evento.categoria}
        </span>
        {evento.creador?.nombre && (
          <span className="absolute top-3.5 right-3.5 bg-slate-900/80 backdrop-blur-sm text-slate-200 text-xs font-medium px-2.5 py-1 rounded-full">
            Empresa: {evento.creador.nombre}
          </span>
        )}
        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between gap-2 text-white text-xs font-medium">
          <span className="truncate">📍 {evento.lugar}</span>
          {tieneGPS && (
            <span className="bg-emerald-500/90 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0">
              GPS
            </span>
          )}
        </div>
      </div>

      <div className="p-6 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">
              <span>🗓</span>
              <span>{evento.fecha}</span>
            </div>
            {evento.hora && (
              <div className="inline-flex items-center gap-1 text-xs font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg">
                <span>🕒</span>
                <span>{evento.hora} hrs</span>
              </div>
            )}
          </div>

          <h3 className="text-lg font-extrabold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-2 mb-2">
            {evento.titulo}
          </h3>

          <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed mb-5">
            {evento.descripcion}
          </p>
        </div>

        <Link
          href={`/eventos/${evento._id}`}
          className="flex items-center justify-center gap-2 w-full bg-slate-900 text-white text-sm font-semibold py-3 rounded-xl group-hover:bg-indigo-600 transition-colors"
        >
          <span>Ver Detalles e Inscribirme</span>
          <span>→</span>
        </Link>
      </div>
    </article>
  );
}
