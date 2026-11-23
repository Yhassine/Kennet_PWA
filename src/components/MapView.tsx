import { useState, useEffect, useRef, useMemo } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Navigation, MapPin, LocateFixed, Calendar, Sparkles } from "lucide-react";
import type { Accommodation } from "../types/guest";

interface MapViewProps {
  accommodations: Accommodation[];
  onSelectAccommodation: (acc: Accommodation) => void;
  onStartBooking?: (acc: Accommodation) => void;
  onStartVisit?: (acc: Accommodation) => void;
}

export const PROVINCES_MAP: { id: string; name: string; lat: number; lng: number; zoom: number }[] = [
  { id: "all", name: "Todas as Províncias", lat: -18.665, lng: 35.529, zoom: 6 },
  { id: "maputo_cidade", name: "Maputo Cidade", lat: -25.965, lng: 32.583, zoom: 13 },
  { id: "maputo_provincia", name: "Maputo Província", lat: -25.961, lng: 32.463, zoom: 12 },
  { id: "gaza", name: "Gaza (Bilene / Xai-Xai)", lat: -25.267, lng: 33.242, zoom: 12 },
  { id: "inhambane", name: "Inhambane (Tofo / Barra)", lat: -23.865, lng: 35.383, zoom: 12 },
  { id: "sofala", name: "Sofala (Beira)", lat: -19.832, lng: 34.843, zoom: 13 },
  { id: "nampula", name: "Nampula (Ilha de Moçambique)", lat: -15.034, lng: 40.732, zoom: 12 },
];

// Haversine formula to calculate distance in km
function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export default function MapView({
  accommodations,
  onSelectAccommodation,
  onStartBooking,
  onStartVisit,
}: MapViewProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const leafletMapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const userLocationLayerRef = useRef<L.LayerGroup | null>(null);

  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [selectedProvinceId, setSelectedProvinceId] = useState<string>("all");
  const [activePin, setActivePin] = useState<Accommodation | null>(null);

  // Request user geolocation and find nearest province
  const requestUserLocation = () => {
    if (!navigator.geolocation) return;
    setIsLocating(true);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsLocating(false);
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserCoords(coords);

        // Find nearest Mozambique province based on GPS
        let nearestProv = "maputo_cidade";
        let minDistance = Infinity;
        PROVINCES_MAP.filter((p) => p.id !== "all").forEach((p) => {
          const d = calculateDistanceKm(coords.lat, coords.lng, p.lat, p.lng);
          if (d < minDistance) {
            minDistance = d;
            nearestProv = p.id;
          }
        });

        setSelectedProvinceId(nearestProv);

        // Pan map smoothly to user location
        if (leafletMapRef.current) {
          leafletMapRef.current.flyTo([coords.lat, coords.lng], 14, { duration: 1.2 });
        }
      },
      (_err) => {
        setIsLocating(false);
        // Fallback to Maputo Cidade
        setSelectedProvinceId("maputo_cidade");
        if (leafletMapRef.current) {
          leafletMapRef.current.flyTo([-25.965, 32.583], 13);
        }
      },
      { timeout: 7000, enableHighAccuracy: true }
    );
  };

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (leafletMapRef.current) {
      leafletMapRef.current.remove();
      leafletMapRef.current = null;
    }

    const defaultCenter: L.LatLngExpression = [-25.965, 32.583]; // Maputo Cidade
    const map = L.map(mapContainerRef.current, {
      center: defaultCenter,
      zoom: 13,
      zoomControl: true,
      scrollWheelZoom: true,
      attributionControl: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
    }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    userLocationLayerRef.current = L.layerGroup().addTo(map);
    leafletMapRef.current = map;

    // Detect GPS on initial mount
    requestUserLocation();

    const handleResize = () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.invalidateSize();
      }
    };
    window.addEventListener("resize", handleResize);

    const timer = setTimeout(() => {
      if (leafletMapRef.current) leafletMapRef.current.invalidateSize();
    }, 200);

    return () => {
      window.removeEventListener("resize", handleResize);
      clearTimeout(timer);
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
      }
    };
  }, []);

  // Update pulsing GPS user marker
  useEffect(() => {
    if (!leafletMapRef.current || !userLocationLayerRef.current) return;
    userLocationLayerRef.current.clearLayers();

    if (userCoords) {
      const userMarkerHtml = `
        <div class="user-pulse-marker" style="display:flex; align-items:center;">
          <div class="user-pulse-ring"></div>
          <div class="user-pulse-core"></div>
          <span class="user-pulse-label" style="margin-left: 10px; background: rgba(15,20,28,0.9); color: white; padding: 2px 8px; border-radius: 9999px; font-size: 11px; font-weight: 700; white-space: nowrap; border: 1px solid rgba(255,255,255,0.2);">
            📍 Você está aqui
          </span>
        </div>
      `;

      const userIcon = L.divIcon({
        className: "leaflet-div-icon",
        html: userMarkerHtml,
        iconSize: [140, 32],
        iconAnchor: [8, 16],
      });

      L.marker([userCoords.lat, userCoords.lng], { icon: userIcon, zIndexOffset: 2000 }).addTo(
        userLocationLayerRef.current
      );
    }
  }, [userCoords]);

  // Accommodations with calculated distance and sorted nearest-first
  const accommodationsWithDistance = useMemo(() => {
    const originLat = userCoords?.lat ?? -25.965;
    const originLng = userCoords?.lng ?? 32.583;

    let list = accommodations.map((acc) => {
      const dist =
        acc.lat && acc.lng
          ? calculateDistanceKm(originLat, originLng, acc.lat, acc.lng)
          : null;
      return { ...acc, distanceKm: dist };
    });

    // If province filter is active
    if (selectedProvinceId !== "all") {
      list = list.filter((a) => a.province === selectedProvinceId);
    }

    // Sort by proximity (nearest first)
    list.sort((a, b) => {
      if (a.distanceKm === null) return 1;
      if (b.distanceKm === null) return -1;
      return a.distanceKm - b.distanceKm;
    });

    return list;
  }, [accommodations, userCoords, selectedProvinceId]);

  // Render Markers on Map
  useEffect(() => {
    if (!leafletMapRef.current || !markersLayerRef.current) return;

    markersLayerRef.current.clearLayers();

    accommodationsWithDistance.forEach((item) => {
      if (!item.lat || !item.lng) return;

      const isCurrent = activePin?.id === item.id;
      const markerHtml = `
        <div class="map-marker ${item.isHouseRental ? "marker-rental" : ""} ${isCurrent ? "active" : ""}" id="mapview-pin-${item.id}">
          <span class="map-marker-icon">${item.isHouseRental ? "🏡" : "🏨"}</span>
          <span class="map-marker-price">${item.price.toLocaleString("pt-MZ")} MT</span>
        </div>
      `;

      const icon = L.divIcon({
        className: "leaflet-div-icon",
        html: markerHtml,
        iconSize: [120, 36],
        iconAnchor: [60, 36],
      });

      const marker = L.marker([item.lat, item.lng], { icon });
      marker.on("click", () => {
        setActivePin(item);
        if (leafletMapRef.current) {
          leafletMapRef.current.panTo([item.lat, item.lng]);
        }
        // Scroll carousel card into view
        const cardEl = document.getElementById(`carousel-card-${item.id}`);
        if (cardEl) {
          cardEl.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
        }
      });

      marker.addTo(markersLayerRef.current!);
    });
  }, [accommodationsWithDistance, activePin]);

  // Center on Province when selected
  const handleSelectProvince = (provId: string) => {
    setSelectedProvinceId(provId);
    const targetProv = PROVINCES_MAP.find((p) => p.id === provId);
    if (targetProv && leafletMapRef.current) {
      leafletMapRef.current.flyTo([targetProv.lat, targetProv.lng], targetProv.zoom, {
        duration: 1.2,
      });
    }
  };

  // Center on specific card
  const handleFocusAccommodation = (acc: Accommodation) => {
    setActivePin(acc);
    if (acc.lat && acc.lng && leafletMapRef.current) {
      leafletMapRef.current.flyTo([acc.lat, acc.lng], 15, { duration: 0.8 });
    }
  };

  return (
    <div className="fixed inset-x-0 top-[52px] md:top-[58px] bottom-[64px] z-20 flex flex-col overflow-hidden bg-[#0A0B0D]">
      {/* =========================================================================
          TOP FLOATING BAR: PROVINCE SELECTOR & GPS STATUS
          ========================================================================= */}
      <div className="absolute top-3 inset-x-3 md:inset-x-6 z-[400] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 pointer-events-none">
        {/* Province Scrollable Filter Chips */}
        <div className="pointer-events-auto flex items-center gap-1.5 overflow-x-auto scrollbar-none bg-black/60 backdrop-blur-md p-1.5 rounded-full border border-white/15 shadow-xl max-w-full">
          {/* GPS Quick Locator Pill */}
          <button
            type="button"
            onClick={requestUserLocation}
            className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
              userCoords
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/30"
                : "bg-white/10 text-white hover:bg-white/20"
            }`}
            title="Centrar nas coordenadas GPS do seu telemóvel"
          >
            <LocateFixed className={`w-3.5 h-3.5 ${isLocating ? "animate-spin" : ""}`} />
            <span>{isLocating ? "A localizar..." : userCoords ? "Meu Redor (GPS)" : "Ativar GPS"}</span>
          </button>

          {/* Mozambique Provinces */}
          {PROVINCES_MAP.map((prov) => {
            const isSelected = selectedProvinceId === prov.id;
            return (
              <button
                key={prov.id}
                type="button"
                onClick={() => handleSelectProvince(prov.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  isSelected
                    ? "bg-[#D95A1A] text-white shadow-md shadow-[#D95A1A]/30 font-bold"
                    : "text-slate-300 hover:text-white hover:bg-white/10"
                }`}
              >
                {prov.name}
              </button>
            );
          })}
        </div>

        {/* GPS Recenter Floating Button */}
        <button
          type="button"
          onClick={requestUserLocation}
          className="pointer-events-auto self-end sm:self-auto w-10 h-10 rounded-full bg-white text-slate-800 shadow-xl border border-slate-200 flex items-center justify-center hover:bg-slate-50 transition-all cursor-pointer shrink-0"
          title="Centrar na minha localização atual"
        >
          <Navigation className="w-5 h-5 text-[#D95A1A]" />
        </button>
      </div>

      {/* =========================================================================
          REAL FULLSCREEN FIXED LEAFLET MAP
          ========================================================================= */}
      <div
        id="kennet-interactive-map"
        ref={mapContainerRef}
        className="w-full h-full bg-[#E5E9EC]"
        style={{ touchAction: "none" }}
      />

      {/* =========================================================================
          BOTTOM CAROUSEL: LOCALIDADES AO MEU REDOR (ORDERED BY PROXIMITY)
          ========================================================================= */}
      <div className="absolute bottom-3 inset-x-3 md:inset-x-6 z-[400] pointer-events-none flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs font-bold text-white bg-black/60 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/15 w-fit shadow-md">
          <span className="flex items-center gap-1.5 text-orange-300">
            <Sparkles className="w-3.5 h-3.5 text-[#D95A1A]" />
            Localidades ao seu redor ({accommodationsWithDistance.length} imóveis)
          </span>
        </div>

        {/* Horizontal Scroll Cards List */}
        <div className="pointer-events-auto flex items-center gap-3 overflow-x-auto scrollbar-none pb-1">
          {accommodationsWithDistance.map((item) => {
            const isSelected = activePin?.id === item.id;

            return (
              <div
                key={item.id}
                id={`carousel-card-${item.id}`}
                onClick={() => handleFocusAccommodation(item)}
                className={`w-[290px] sm:w-[320px] shrink-0 bg-white/95 backdrop-blur-md rounded-2xl p-2.5 shadow-2xl border transition-all cursor-pointer flex gap-3 ${
                  isSelected
                    ? "border-[#D95A1A] ring-2 ring-[#D95A1A]/40 scale-[1.02]"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                {/* Photo */}
                <div className="relative w-24 h-24 rounded-xl overflow-hidden shrink-0 border border-slate-100">
                  <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                  {item.distanceKm !== null && (
                    <span className="absolute bottom-1 left-1 bg-black/75 backdrop-blur-xs text-white text-[9px] font-bold px-1.5 py-0.5 rounded-md">
                      {item.distanceKm < 1
                        ? `${Math.round(item.distanceKm * 1000)} m`
                        : `${item.distanceKm} km`}
                    </span>
                  )}
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                  <div>
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#D95A1A] truncate">
                        {item.categoryLabel}
                      </span>
                      {item.rating && (
                        <span className="text-[10px] font-bold text-slate-700 bg-amber-50 border border-amber-200 px-1 rounded flex items-center gap-0.5 shrink-0">
                          ★ {item.rating}
                        </span>
                      )}
                    </div>
                    <h4 className="text-xs font-bold text-slate-900 leading-tight truncate mt-0.5" title={item.title}>
                      {item.title}
                    </h4>
                    <span className="text-[11px] text-slate-500 truncate flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-[#D95A1A] shrink-0" />
                      {item.city}
                    </span>
                  </div>

                  {/* Price & Actions */}
                  <div className="flex items-center justify-between gap-1 mt-1 pt-1 border-t border-slate-100">
                    <div>
                      <span className="font-['Bebas_Neue'] text-base text-[#D95A1A] font-bold leading-none block">
                        {item.price.toLocaleString("pt-MZ")} MT
                      </span>
                      <span className="text-[9px] text-slate-400 block -mt-0.5">
                        {item.isHouseRental ? "mensal" : "por noite"}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      {item.isHouseRental && onStartVisit && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onStartVisit(item);
                          }}
                          className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold transition-all"
                          title="Agendar Visita Gratuita"
                        >
                          <Calendar className="w-3 h-3 inline-block mr-0.5" />
                          Visitar
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (onStartBooking) {
                            onStartBooking(item);
                          } else {
                            onSelectAccommodation(item);
                          }
                        }}
                        className="px-2.5 py-1 rounded-lg bg-[#D95A1A] hover:bg-[#B8430E] text-white text-[10px] font-bold shadow-xs transition-all"
                      >
                        {item.isHouseRental ? "Arrendar" : "Reservar"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
