import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Navigation } from "lucide-react";
import AccommodationCard from "./AccommodationCard";
import type { Accommodation } from "../types/guest";

interface SplitMapViewProps {
  accommodations: Accommodation[];
  savedIds?: string[];
  onToggleSave?: (id: string) => void;
  onSelectAccommodation: (acc: Accommodation) => void;
  onStartVisit?: (acc: Accommodation) => void;
  onStartBooking?: (acc: Accommodation) => void;
}

export default function SplitMapView({
  accommodations,
  savedIds = [],
  onToggleSave,
  onSelectAccommodation,
  onStartVisit,
  onStartBooking,
}: SplitMapViewProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const leafletMapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const userLayerRef = useRef<L.LayerGroup | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);

  // Initialize Leaflet map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Clean up any existing map instance attached to the DOM node
    if (leafletMapRef.current) {
      leafletMapRef.current.remove();
      leafletMapRef.current = null;
    }

    const defaultCenter: L.LatLngExpression = [-25.965, 32.583]; // Maputo Cidade
    const map = L.map(mapContainerRef.current, {
      center: defaultCenter,
      zoom: 12,
      zoomControl: true,
      scrollWheelZoom: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    userLayerRef.current = L.layerGroup().addTo(map);
    leafletMapRef.current = map;

    // Locate user if GPS available
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const userCoords: L.LatLngExpression = [pos.coords.latitude, pos.coords.longitude];
          if (userLayerRef.current) {
            const icon = L.divIcon({
              className: "leaflet-div-icon",
              html: `
                <div class="user-pulse-marker">
                  <div class="user-pulse-ring"></div>
                  <div class="user-pulse-core"></div>
                  <span class="user-pulse-label">
                    <svg class="w-3 h-3 inline-block mr-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>
                    Você está aqui
                  </span>
                </div>
              `,
              iconSize: [140, 30],
              iconAnchor: [8, 8],
            });
            L.marker(userCoords, { icon, zIndexOffset: 1000 }).addTo(userLayerRef.current);
          }
        },
        () => {
          // Ignore location error
        },
        { timeout: 5000 }
      );
    }

    const handleResize = () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.invalidateSize();
      }
    };
    window.addEventListener("resize", handleResize);

    // Call invalidateSize multiple times to avoid grey tiles
    const timer1 = setTimeout(() => {
      if (leafletMapRef.current) leafletMapRef.current.invalidateSize();
    }, 150);
    const timer2 = setTimeout(() => {
      if (leafletMapRef.current) leafletMapRef.current.invalidateSize();
    }, 450);

    return () => {
      window.removeEventListener("resize", handleResize);
      clearTimeout(timer1);
      clearTimeout(timer2);
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
      }
    };
  }, []);

  // Update markers whenever accommodations list changes
  useEffect(() => {
    if (!leafletMapRef.current || !markersLayerRef.current) return;

    markersLayerRef.current.clearLayers();

    const homeSvg = `<svg class="w-3.5 h-3.5 inline-block mr-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`;
    const bldgSvg = `<svg class="w-3.5 h-3.5 inline-block mr-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="16" height="20" x="4" y="2" rx="2" ry="2"/><path d="M9 22v-4h6v4"/></svg>`;

    accommodations.forEach((item) => {
      if (!item.lat || !item.lng) return;

      const markerHtml = `
        <div class="map-marker ${item.isHouseRental ? "marker-rental" : ""}" id="map-pin-${item.id}">
          <span class="map-marker-icon inline-flex items-center">${item.isHouseRental ? homeSvg : bldgSvg}</span>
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
        setActiveId(item.id);
        if (leafletMapRef.current) {
          leafletMapRef.current.panTo([item.lat, item.lng]);
        }
        const cardEl = document.getElementById(`split-card-${item.id}`);
        if (cardEl) {
          cardEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      });

      marker.addTo(markersLayerRef.current!);
    });

    // Auto-fit bounds
    const validCoords = accommodations
      .filter((a) => a.lat && a.lng)
      .map((a) => [a.lat, a.lng] as [number, number]);

    if (validCoords.length > 1) {
      const bounds = L.latLngBounds(validCoords);
      leafletMapRef.current.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
    } else if (validCoords.length === 1) {
      leafletMapRef.current.setView(validCoords[0], 13);
    }
  }, [accommodations]);

  // Highlight active pin on map when activeId changes
  useEffect(() => {
    document.querySelectorAll(".map-marker").forEach((el) => el.classList.remove("active"));
    if (activeId) {
      const pin = document.getElementById(`map-pin-${activeId}`);
      if (pin) pin.classList.add("active");
    }
  }, [activeId]);

  const handleRecenter = () => {
    if (leafletMapRef.current) {
      leafletMapRef.current.setView([-25.965, 32.583], 13, { animate: true });
    }
  };

  return (
    <section className="grid grid-cols-1 lg:grid-cols-[460px_1fr] gap-6 h-auto lg:h-[calc(100vh-230px)] min-h-[580px] w-full">
      {/* Cards Sidebar */}
      <div className="overflow-y-auto pr-2 space-y-4 max-h-[600px] lg:max-h-full scrollbar-thin order-2 lg:order-1">
        {accommodations.map((item) => {
          const isCurrentActive = activeId === item.id;

          return (
            <div
              key={item.id}
              id={`split-card-${item.id}`}
              className={`transition-all rounded-[18px] ${
                isCurrentActive ? "ring-2 ring-[#D95A1A] shadow-lg shadow-[#D95A1A]/20" : ""
              }`}
            >
              <AccommodationCard
                accommodation={item}
                isSaved={savedIds.includes(item.id)}
                onToggleSave={onToggleSave}
                onClick={(acc) => {
                  setActiveId(acc.id);
                  if (acc.lat && acc.lng && leafletMapRef.current) {
                    leafletMapRef.current.setView([acc.lat, acc.lng], 14, { animate: true });
                  }
                  onSelectAccommodation(acc);
                }}
                onStartVisit={onStartVisit}
                onStartBooking={onStartBooking}
              />
            </div>
          );
        })}
      </div>

      {/* Map Container */}
      <div className="rounded-2xl overflow-hidden shadow-md border border-slate-200 relative bg-[#E5E9EC] h-[420px] lg:h-full min-h-[420px] order-1 lg:order-2 lg:sticky lg:top-24">
        <div id="split-map-leaflet" ref={mapContainerRef} style={{ width: "100%", height: "100%" }} />

        {/* Floating Quick Locator GPS Badge */}
        <div
          className="absolute top-3 left-3 z-[400] bg-white/95 backdrop-blur-md px-3.5 py-2 rounded-full shadow-md border border-slate-200 flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer hover:bg-white transition-all select-none"
          onClick={handleRecenter}
          title="Clique para centrar na sua localização"
        >
          <Navigation className="w-3.5 h-3.5 text-[#D95A1A]" />
          <span>
            Ao meu redor • <strong>Moçambique</strong>
          </span>
          <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full uppercase tracking-wider">
            GPS Ativo
          </span>
        </div>
      </div>
    </section>
  );
}
