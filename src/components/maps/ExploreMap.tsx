"use client";

import L from "leaflet";
import Link from "next/link";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import type { LandListing } from "@/types/database";
import { formatCurrency } from "@/lib/format";

interface ExploreMapProps {
  listings: LandListing[];
}

function createPricePin(label: string) {
  return L.divIcon({
    className: "terra-price-pin",
    html: `<div style="background:#065f46;color:#ffffff;font-weight:700;font-size:11px;padding:4px 8px;border-radius:9999px;border:2px solid #ffffff;box-shadow:0 3px 8px rgba(0,0,0,0.28);white-space:nowrap;display:inline-block;transform:translate(-50%,-50%);">${label}</div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

export default function ExploreMap({ listings }: ExploreMapProps) {
  const center: [number, number] =
    listings.length > 0
      ? [listings[0].latitude, listings[0].longitude]
      : [20.5937, 78.9629];

  return (
    <div className="h-[580px] w-full overflow-hidden rounded-2xl border border-stone-200 shadow-sm">
      <MapContainer
        center={center}
        zoom={5}
        className="h-full w-full"
        scrollWheelZoom
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {listings.map((item) => {
          const priceLabel = `${formatCurrency(item.rent_amount, item.currency)}/${
            item.billing_cycle === "Monthly" ? "mo" : "yr"
          }`;
          return (
            <Marker
              key={item.id}
              position={[item.latitude, item.longitude]}
              icon={createPricePin(priceLabel)}
            >
              <Popup minWidth={230}>
                <div className="space-y-2 p-0.5">
                  {item.photos?.[0] && (
                    <img
                      src={item.photos[0]}
                      alt={item.title}
                      className="h-28 w-full rounded-lg object-cover"
                    />
                  )}
                  <div className="text-xs font-semibold uppercase tracking-wide text-[#065f46]">
                    {item.category}
                  </div>
                  <div className="text-sm font-bold text-slate-900 leading-snug">
                    {item.title}
                  </div>
                  <div className="text-xs text-slate-500">
                    {item.district}, {item.state} &bull; {item.area_value}{" "}
                    {item.area_unit}
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-sm font-bold text-[#065f46]">
                      {priceLabel}
                    </span>
                    <Link
                      href={`/lands/${item.id}`}
                      className="rounded-md bg-[#065f46] px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-900"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
