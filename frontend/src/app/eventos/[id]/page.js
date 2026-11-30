import AccionesEvento from './AccionesEvento';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

async function getEvento(id) {
  const res = await fetch(`${API_URL}/eventos/${id}`, { cache: 'no-store' });
  if (!res.ok) return null;
  return res.json();
}

export async function generateMetadata({ params }) {
  const evento = await getEvento(params.id);
  if (!evento) return { title: 'Evento no encontrado | EventPass' };

  return {
    title: `${evento.titulo} | EventPass`,
    description: evento.descripcion
  };
}

export default async function DetalleEventoPage({ params }) {
  const evento = await getEvento(params.id);

  if (!evento) {
    return <div className="text-center py-20 text-slate-500">Evento no encontrado.</div>;
  }

  const tieneGPS = evento.coordenadas?.lat && evento.coordenadas?.lng;
  const googleMapsUrl = tieneGPS
    ? `https://www.google.com/maps?q=${evento.coordenadas.lat},${evento.coordenadas.lng}`
    : null;

  return (
    <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm max-w-4xl mx-auto">
      <div className="relative h-72 w-full bg-slate-900">
        <img src={evento.imagen} alt={evento.titulo} className="w-full h-full object-cover" />
      </div>

      <div className="p-8">
        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-indigo-600 mb-3">
          <span className="bg-indigo-50 px-3 py-1 rounded-full">{evento.categoria}</span>
          <span className="text-slate-500">Organizado por: <strong>{evento.creador?.nombre}</strong></span>
          <span className="text-slate-500">• 🗓 {evento.fecha}</span>
          {evento.hora && <span className="text-slate-500">• 🕒 {evento.hora} hrs</span>}
          <span className="text-slate-500">• 📍 {evento.lugar}</span>
        </div>

        <h1 className="text-3xl font-extrabold text-slate-900 mb-4">{evento.titulo}</h1>
        <p className="text-slate-600 leading-relaxed mb-6">{evento.descripcion}</p>

        {/* Bloque de Ubicación GPS si el evento cuenta con coordenadas */}
        {tieneGPS && (
          <div className="mb-6 bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-extrabold text-emerald-900 uppercase">
                Ubicación Exacta por GPS
              </p>
              <p className="text-sm text-emerald-800 mt-0.5">{evento.lugar}</p>
              <p className="text-xs font-mono text-emerald-700 mt-0.5">
                Lat: {evento.coordenadas.lat.toFixed(6)}, Lng: {evento.coordenadas.lng.toFixed(6)}
              </p>
            </div>
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-emerald-600 text-white text-xs font-bold px-4 py-2.5 rounded-xl hover:bg-emerald-700 transition shrink-0"
            >
              🗺 Abrir en Google Maps
            </a>
          </div>
        )}

        <AccionesEvento eventoId={evento._id} />
      </div>
    </div>
  );
}
