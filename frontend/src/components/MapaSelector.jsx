'use client';
import { useEffect, useRef, useState } from 'react';

/**
 * Selector Interactivo de Ubicación en el Mapa (OpenStreetMap + Leaflet vía CDN):
 * - Permite hacer clic en cualquier punto del mapa para fijar el marcador.
 * - Permite arrastrar el marcador para ajustar con precisión.
 * - Incluye buscador de direcciones/lugares y se sincroniza automáticamente
 *   cuando el usuario presiona "Usar mi Ubicación GPS".
 */
export default function MapaSelector({ coordenadas, onSeleccionarUbicacion }) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);
  const [busqueda, setBusqueda] = useState('');
  const [buscando, setBuscando] = useState(false);
  const [leafletListo, setLeafletListo] = useState(false);

  // Coordenadas por defecto (Arequipa / Lima / centro general) si aún no hay selección
  const defaultLat = coordenadas?.lat || -16.409047;
  const defaultLng = coordenadas?.lng || -71.537451;

  // Cargar CSS y JS de Leaflet dinámicamente una sola vez
  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (window.L) {
      setLeafletListo(true);
      return;
    }

    if (!document.getElementById('leaflet-css')) {
      const link = document.createElement('link');
      link.id = 'leaflet-css';
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }

    if (!document.getElementById('leaflet-js')) {
      const script = document.createElement('script');
      script.id = 'leaflet-js';
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.async = true;
      script.onload = () => setLeafletListo(true);
      document.body.appendChild(script);
    } else {
      const interval = setInterval(() => {
        if (window.L) {
          setLeafletListo(true);
          clearInterval(interval);
        }
      }, 150);
      return () => clearInterval(interval);
    }
  }, []);

  // Geocodificación inversa al hacer clic o mover el pin en el mapa
  const actualizarDesdePin = async (lat, lng) => {
    let direccion = `Mapa (${lat.toFixed(5)}, ${lng.toFixed(5)})`;
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`
      );
      if (res.ok) {
        const data = await res.json();
        if (data.display_name) {
          direccion = data.display_name;
        }
      }
    } catch {
      // Mantiene coordenadas si falla la red
    }
    onSeleccionarUbicacion({ lat, lng, direccion });
  };

  // Inicializar mapa interactivo
  useEffect(() => {
    if (!leafletListo || !mapContainerRef.current || mapInstanceRef.current) return;

    const L = window.L;
    const map = L.map(mapContainerRef.current).setView(
      [defaultLat, defaultLng],
      coordenadas?.lat ? 16 : 13
    );

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    const customIcon = L.divIcon({
      className: 'custom-event-pin',
      html: `<div style="background:#4f46e5;width:28px;height:28px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:3px solid white;box-shadow:0 4px 10px rgba(0,0,0,0.35);"></div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 28]
    });

    if (coordenadas?.lat && coordenadas?.lng) {
      const marker = L.marker([coordenadas.lat, coordenadas.lng], {
        draggable: true,
        icon: customIcon
      }).addTo(map);

      marker.on('dragend', () => {
        const pos = marker.getLatLng();
        actualizarDesdePin(pos.lat, pos.lng);
      });
      markerRef.current = marker;
    }

    // Al hacer clic en cualquier punto del mapa, colocar o mover el marcador
    map.on('click', (e) => {
      const { lat, lng } = e.latlng;
      if (markerRef.current) {
        markerRef.current.setLatLng([lat, lng]);
      } else {
        const marker = L.marker([lat, lng], {
          draggable: true,
          icon: customIcon
        }).addTo(map);

        marker.on('dragend', () => {
          const pos = marker.getLatLng();
          actualizarDesdePin(pos.lat, pos.lng);
        });
        markerRef.current = marker;
      }
      actualizarDesdePin(lat, lng);
    });

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      markerRef.current = null;
    };
  }, [leafletListo]);

  // Sincronizar mapa y marcador cuando cambian las coordenadas desde afuera (ej. botón GPS o edición)
  useEffect(() => {
    if (!mapInstanceRef.current || !window.L) return;
    if (coordenadas?.lat && coordenadas?.lng) {
      const L = window.L;
      const map = mapInstanceRef.current;
      map.setView([coordenadas.lat, coordenadas.lng], 16);

      if (markerRef.current) {
        markerRef.current.setLatLng([coordenadas.lat, coordenadas.lng]);
      } else {
        const customIcon = L.divIcon({
          className: 'custom-event-pin',
          html: `<div style="background:#4f46e5;width:28px;height:28px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:3px solid white;box-shadow:0 4px 10px rgba(0,0,0,0.35);"></div>`,
          iconSize: [28, 28],
          iconAnchor: [14, 28]
        });
        const marker = L.marker([coordenadas.lat, coordenadas.lng], {
          draggable: true,
          icon: customIcon
        }).addTo(map);

        marker.on('dragend', () => {
          const pos = marker.getLatLng();
          actualizarDesdePin(pos.lat, pos.lng);
        });
        markerRef.current = marker;
      }
    }
  }, [coordenadas?.lat, coordenadas?.lng]);

  // Buscar un lugar por texto y centrar el mapa
  const buscarLugarEnMapa = async () => {
    if (!busqueda.trim()) return;
    setBuscando(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(busqueda)}&limit=1`
      );
      if (res.ok) {
        const resultados = await res.json();
        if (resultados.length > 0) {
          const lat = parseFloat(resultados[0].lat);
          const lng = parseFloat(resultados[0].lon);
          const direccion = resultados[0].display_name;
          onSeleccionarUbicacion({ lat, lng, direccion });
        }
      }
    } finally {
      setBuscando(false);
    }
  };

  return (
    <div className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold text-slate-700">
          🗺 Haz clic en el mapa o arrastra el pin para fijar el punto exacto:
        </span>
      </div>

      {/* Buscador rápido en el mapa */}
      <div className="flex gap-1.5">
        <input
          type="text"
          placeholder="Buscar calle, auditorio o distrito en el mapa..."
          className="flex-1 border border-slate-300 rounded-xl px-3 py-1.5 text-xs bg-white"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              buscarLugarEnMapa();
            }
          }}
        />
        <button
          type="button"
          onClick={buscarLugarEnMapa}
          disabled={buscando}
          className="bg-slate-800 hover:bg-indigo-600 text-white text-xs font-bold px-3 py-1.5 rounded-xl transition shrink-0"
        >
          {buscando ? '...' : 'Buscar'}
        </button>
      </div>

      {/* Contenedor del Mapa Interactivo */}
      <div
        ref={mapContainerRef}
        className="w-full h-56 rounded-xl overflow-hidden border border-slate-300 z-0 relative"
      />
    </div>
  );
}
