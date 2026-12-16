"use client";

import L from "leaflet";
import { Circle, MapContainer, Marker, Popup, TileLayer } from "react-leaflet";

interface ListingDetailMapProps {
  latitude: number;
  longitude: number;
  title: string;
  locationLabel: string;
}

const pinIcon = L.divIcon({
  className: "custom-terra-detail-pin",
  html: `<div style="width:30px;height:30px;border-radius:9999px;background:#065f46;border:3px solid #ffffff;box-shadow:0 4px 12px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;">
    <div style="width:9px;height:9px;border-radius:9999px;background:#ffffff;"></div>
  </div>`,
  iconSize: [30, 30],
  iconAnchor: [15, 15],
});

export default function ListingDetailMap({
  latitude,
  longitude,
  title,
  locationLabel,
}: ListingDetailMapProps) {
  return (
    <div className="h-[320px] w-full overflow-hidden rounded-2xl border border-stone-200">
      <MapContainer
        center={[latitude, longitude]}
        zoom={13}
        className="h-full w-full"
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Circle
          center={[latitude, longitude]}
          radius={350}
          pathOptions={{
            color: "#065f46",
            fillColor: "#10b981",
            fillOpacity: 0.2,
          }}
        />
        <Marker position={[latitude, longitude]} icon={pinIcon}>
          <Popup>
            <div className="text-xs">
              <p className="font-bold text-slate-900">{title}</p>
              <p className="text-slate-600">{locationLabel}</p>
            </div>
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}
