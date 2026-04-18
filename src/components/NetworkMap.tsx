import { 
  MapContainer, 
  TileLayer, 
  Marker, 
  Popup, 
  useMap,
  LayersControl 
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Donor, Recipient } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Heart, User, MapPin } from "lucide-react";
import { useEffect } from "react";

// @ts-expect-error - Leaflet images
import markerIcon from "leaflet/dist/images/marker-icon.png";
// @ts-expect-error - Leaflet images
import markerIconRetina from "leaflet/dist/images/marker-icon-2x.png";
// @ts-expect-error - Leaflet images
import markerShadow from "leaflet/dist/images/marker-shadow.png";

const donorIcon = L.icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const recipientIcon = L.icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

function RecenterMap({ markers }: { markers: { lat: number, lng: number }[] }) {
  const map = useMap();
  useEffect(() => {
    if (markers.length > 0) {
      const bounds = L.latLngBounds(markers.map(m => [m.lat, m.lng]));
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [markers, map]);
  return null;
}

interface NetworkMapProps {
  donors: Donor[];
  recipients: Recipient[];
}

export function NetworkMap({ donors, recipients }: NetworkMapProps) {
  const allMarkers = [
    ...donors.map(d => ({ lat: d.latitude || 0, lng: d.longitude || 0 })),
    ...recipients.map(r => ({ lat: r.latitude || 0, lng: r.longitude || 0 }))
  ].filter(m => m.lat !== 0);

  return (
    <div className="h-[600px] w-full rounded-xl overflow-hidden border border-slate-200 z-0">
      <MapContainer 
        center={[40.7128, -74.0060]} 
        zoom={4} 
        style={{ height: "100%", width: "100%" }}
      >
        <LayersControl position="topright">
          <LayersControl.BaseLayer checked name="Street View">
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
          </LayersControl.BaseLayer>
          <LayersControl.BaseLayer name="Satellite View">
            <TileLayer
              attribution='Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EBP, and the GIS User Community'
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            />
          </LayersControl.BaseLayer>
        </LayersControl>
        
        {donors.map((donor) => (
          donor.latitude && donor.longitude && (
            <Marker 
              key={donor.id} 
              position={[donor.latitude, donor.longitude]} 
              icon={donorIcon}
            >
              <Popup>
                <div className="p-1 space-y-2 min-w-[180px]">
                  <div className="flex items-center gap-2 border-b pb-2">
                    <div className="bg-red-100 p-1.5 rounded-lg">
                      <Heart className="h-4 w-4 text-red-600 fill-red-600" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-red-600 uppercase tracking-tighter">Organ Donor</p>
                      <p className="font-bold text-slate-900 leading-none">{donor.name}</p>
                    </div>
                  </div>
                  <div className="space-y-1.5 py-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500">Blood Group:</span>
                      <span className="font-bold">{donor.bloodGroup}</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {donor.organs.map(o => (
                        <Badge key={o} variant="secondary" className="text-[9px] px-1.5 h-4">{o}</Badge>
                      ))}
                    </div>
                    <div className="flex items-center gap-1 text-[10px] text-slate-500 pt-1">
                      <MapPin className="h-3 w-3" />
                      <span className="truncate">{donor.location}</span>
                    </div>
                  </div>
                </div>
              </Popup>
            </Marker>
          )
        ))}

        {recipients.map((recipient) => (
          recipient.latitude && recipient.longitude && (
            <Marker 
              key={recipient.id} 
              position={[recipient.latitude, recipient.longitude]} 
              icon={recipientIcon}
            >
              <Popup>
                <div className="p-1 space-y-2 min-w-[180px]">
                  <div className="flex items-center gap-2 border-b pb-2">
                    <div className="bg-blue-100 p-1.5 rounded-lg">
                      <User className="h-4 w-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-blue-600 uppercase tracking-tighter">Recipient Request</p>
                      <p className="font-bold text-slate-900 leading-none">{recipient.name}</p>
                    </div>
                  </div>
                  <div className="space-y-1.5 py-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500">Blood Group:</span>
                      <span className="font-bold">{recipient.bloodGroup}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500">Needs:</span>
                      <Badge variant="outline" className="text-[9px] px-1.5 h-4">{recipient.organNeeded}</Badge>
                    </div>
                    <div className="flex items-center gap-1 text-[10px] text-slate-500 pt-1">
                      <MapPin className="h-3 w-3" />
                      <span className="truncate">{recipient.location}</span>
                    </div>
                  </div>
                </div>
              </Popup>
            </Marker>
          )
        ))}
        
        <RecenterMap markers={allMarkers} />
      </MapContainer>
    </div>
  );
}
