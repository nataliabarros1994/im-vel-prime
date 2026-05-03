import { APIProvider, Map, AdvancedMarker, Pin } from "@vis.gl/react-google-maps";

const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
const mapId = (import.meta.env.VITE_GOOGLE_MAPS_MAP_ID as string | undefined) || "imovelprime-map";

type Props = {
  lat: number;
  lng: number;
  zoom?: number;
  height?: string;
  query?: string;
  className?: string;
};

export default function GMap({ lat, lng, zoom = 14, height = "320px", query, className }: Props) {
  if (!apiKey) {
    const q = query || `${lat},${lng}`;
    return (
      <iframe
        title="Mapa"
        loading="lazy"
        className={className}
        style={{ height, width: "100%", border: 0, borderRadius: 12 }}
        src={`https://www.google.com/maps?q=${encodeURIComponent(q)}&output=embed`}
      />
    );
  }

  return (
    <div className={className} style={{ height, width: "100%", borderRadius: 12, overflow: "hidden" }}>
      <APIProvider apiKey={apiKey}>
        <Map
          mapId={mapId}
          defaultCenter={{ lat, lng }}
          defaultZoom={zoom}
          gestureHandling="greedy"
          disableDefaultUI={false}
        >
          <AdvancedMarker position={{ lat, lng }}>
            <Pin background="#1f5ff0" borderColor="#1a3fa6" glyphColor="#ffffff" />
          </AdvancedMarker>
        </Map>
      </APIProvider>
    </div>
  );
}
