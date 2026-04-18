import { useState, useEffect } from "react";
import { 
  MapContainer, 
  TileLayer, 
  Marker, 
  useMap, 
  useMapEvents,
  LayersControl,
  CircleMarker,
  Circle
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { MapPin, Navigation, Search, Loader2 } from "lucide-react";
import { toast } from "sonner";

// Fix for default Leaflet icon
// @ts-expect-error - Leaflet images
import markerIcon from "leaflet/dist/images/marker-icon.png";
// @ts-expect-error - Leaflet images
import markerIconRetina from "leaflet/dist/images/marker-icon-2x.png";
// @ts-expect-error - Leaflet images
import markerShadow from "leaflet/dist/images/marker-shadow.png";

const DefaultIcon = L.icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIconRetina,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

const center: [number, number] = [40.7128, -74.0060];

interface LocationMapProps {
  onLocationSelect: (address: string, lat?: number, lng?: number) => void;
  initialAddress?: string;
  initialLat?: number;
  initialLng?: number;
  isReadOnly?: boolean;
}

function ChangeView({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}

function MapEvents({ onLocationSelect, setPosition, setAddress, isReadOnly }: any) {
  useMapEvents({
    click: async (e) => {
      if (isReadOnly) return;
      const { lat, lng } = e.latlng;
      setPosition([lat, lng]);
      
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
        const data = await res.json();
        const displayName = data.display_name || `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
        setAddress(displayName);
        onLocationSelect(displayName, lat, lng);
      } catch (error) {
        console.error("Geocoding failed:", error);
      }
    },
  });
  return null;
}

export function LocationMap({ 
  onLocationSelect, 
  initialAddress = "", 
  initialLat,
  initialLng,
  isReadOnly = false 
}: LocationMapProps) {
  const [position, setPosition] = useState<[number, number]>(
    initialLat && initialLng ? [initialLat, initialLng] : center
  );
  const [currentUserPos, setCurrentUserPos] = useState<[number, number] | null>(null);
  const [address, setAddress] = useState(initialAddress);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [hasInitialized, setHasInitialized] = useState(false);

  useEffect(() => {
    // Attempt to get current location on mount if no data provided
    if (navigator.geolocation && !initialAddress && !initialLat && !initialLng && !hasInitialized) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const userPos: [number, number] = [pos.coords.latitude, pos.coords.longitude];
          setCurrentUserPos(userPos);
          setPosition(userPos);
          // Don't auto-reverse-geocode on mount to avoid unnecessary API calls
          // but we center the map for the user
        },
        null,
        { timeout: 5000 }
      );
    }

    // Existing initialization logic
    if (initialLat && initialLng && !hasInitialized) {
      setPosition([initialLat, initialLng]);
      setHasInitialized(true);
      return;
    }

    if (initialAddress && !hasInitialized) {
      handleSearch(initialAddress);
      setHasInitialized(true);
    }
  }, [initialAddress, initialLat, initialLng, hasInitialized]);

  const handleSearch = async (query: string) => {
    if (!query.trim()) return;
    setIsSearching(true);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`);
      const data = await res.json();
      if (data && data.length > 0) {
        const lat = parseFloat(data[0].lat);
        const lon = parseFloat(data[0].lon);
        const newPos: [number, number] = [lat, lon];
        setPosition(newPos);
        setAddress(data[0].display_name);
        onLocationSelect(data[0].display_name, lat, lon);
      } else if (!initialAddress) {
        toast.error("Location not found.");
      }
    } catch (error) {
      toast.error("Error searching for location.");
    } finally {
      setIsSearching(false);
    }
  };

  const handleCurrentLocation = () => {
    if (navigator.geolocation) {
      toast.info("Accessing your location...");
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const newPos: [number, number] = [pos.coords.latitude, pos.coords.longitude];
          setCurrentUserPos(newPos);
          setPosition(newPos);
          
          try {
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${newPos[0]}&lon=${newPos[1]}`);
            const data = await res.json();
            const displayName = data.display_name || `${newPos[0].toFixed(4)}, ${newPos[1].toFixed(4)}`;
            setAddress(displayName);
            onLocationSelect(displayName, newPos[0], newPos[1]);
          } catch (error) {
            console.error("Geocoding failed:", error);
          }
        },
        (error) => {
          let msg = "Unable to retrieve location.";
          if (error.code === error.PERMISSION_DENIED) {
            msg = "Location access denied. Please enable browser permissions or open the app in a new tab.";
          } else if (error.code === error.POSITION_UNAVAILABLE) {
            msg = "Location information is unavailable.";
          } else if (error.code === error.TIMEOUT) {
            msg = "Request timed out. Please try again.";
          }
          toast.error(msg);
        },
        { timeout: 10000, enableHighAccuracy: true }
      );
    } else {
      toast.error("Geolocation is not supported by your browser.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-xl border border-slate-200 shadow-sm transition-all hover:shadow-md h-[350px] relative z-0">
        {!isReadOnly && (
          <div className="absolute top-2 left-2 z-[1000] w-[calc(100%-100px)] max-w-sm flex gap-2">
            <div className="relative flex-1">
              <Input
                placeholder="Search address or city..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch(searchQuery)}
                className="pr-10 bg-white/95 border-none focus:bg-white transition-all py-4 shadow-xl backdrop-blur-md rounded-lg"
              />
              <button 
                onClick={() => handleSearch(searchQuery)}
                className="absolute right-3 top-3 text-slate-400 hover:text-red-500 transition-colors"
                disabled={isSearching}
              >
                {isSearching ? <Loader2 className="h-3 w-3 animate-spin" /> : <Search className="h-4 w-4" />}
              </button>
            </div>
            <Button 
              variant="outline" 
              size="icon" 
              className="h-[42px] w-[42px] bg-white/95 border-none text-slate-600 hover:text-red-600 transition-colors shadow-xl backdrop-blur-md rounded-lg"
              onClick={handleCurrentLocation}
            >
              <Navigation className="h-4 w-4" />
            </Button>
          </div>
        )}
        
        <MapContainer 
          center={position} 
          zoom={13} 
          style={{ height: "100%", width: "100%" }}
          scrollWheelZoom={!isReadOnly}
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
          
          {/* Selected Position Marker */}
          <Marker position={position} />
          
          {/* Accuracy circle for user location if detected */}
          {currentUserPos && (
            <>
              <Circle 
                center={currentUserPos} 
                radius={200} 
                pathOptions={{ color: 'blue', fillColor: 'blue', fillOpacity: 0.1 }} 
              />
              <CircleMarker 
                center={currentUserPos} 
                radius={8} 
                pathOptions={{ color: 'white', fillColor: 'blue', fillOpacity: 1, weight: 3 }}
              />
            </>
          )}

          <ChangeView center={position} />
          <MapEvents 
            onLocationSelect={onLocationSelect} 
            setPosition={setPosition} 
            setAddress={setAddress}
            isReadOnly={isReadOnly}
          />
        </MapContainer>
      </div>
      
      {address && (
        <div className="flex items-start gap-3 p-4 bg-slate-50 rounded-xl border border-slate-100">
          <div className="mt-0.5 bg-red-100 p-1.5 rounded-lg">
            <MapPin className="h-4 w-4 text-red-600" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
              {isReadOnly ? "Registered Location" : "Selected Address"}
            </p>
            <p className="text-sm font-medium text-slate-900 leading-tight line-clamp-2">{address}</p>
          </div>
        </div>
      )}
    </div>
  );
}
