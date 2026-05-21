import { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import API from "../utils/api";

// Fix leaflet default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl:       "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl:     "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// Colored pin markers
const makePin = (color) =>
  new L.DivIcon({
    className: "",
    html: `<div style="
      width:26px;height:26px;border-radius:50% 50% 50% 0;
      background:${color};border:3px solid white;
      transform:rotate(-45deg);box-shadow:2px 2px 6px rgba(0,0,0,0.35);
    "></div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 26],
  });

const icons = {
  Critical: makePin("#ef4444"),
  Warning:  makePin("#f59e0b"),
  Safe:     makePin("#22c55e"),
};

const youIcon = new L.DivIcon({
  className: "",
  html: `<div style="
    width:18px;height:18px;border-radius:50%;
    background:#3b82f6;border:3px solid white;
    box-shadow:0 0 0 4px rgba(59,130,246,0.35);
  "></div>`,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

// Smoothly fly map to a position
function FlyTo({ center }) {
  const map = useMap();
  useEffect(() => { if (center) map.flyTo(center, 14); }, [center]);
  return null;
}

function MapPage({ showToast }) {
  const [reports, setReports] = useState([]);
  const [userLocation, setUserLocation] = useState(null);
  const [mapCenter, setMapCenter] = useState([17.385, 78.4867]); // Default: Hyderabad
  const [searchText, setSearchText] = useState("");

  useEffect(() => {
    API.get("/reports").then((res) => setReports(res.data));
  }, []);

  // Find user's GPS location and center map
  const findMe = () => {
    if (!navigator.geolocation) { showToast("GPS not supported", "error"); return; }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const loc = [pos.coords.latitude, pos.coords.longitude];
        setUserLocation(loc);
        setMapCenter(loc);
        showToast(" Centered on your location!", "success");
      },
      () => showToast("Could not get location. Allow GPS in browser.", "error")
    );
  };

  // Reports that have lat/lng coordinates
  const reportsWithCoords = reports.filter((r) => r.lat && r.lng);

  // Filter by search
  const filtered = searchText.trim()
    ? reportsWithCoords.filter((r) =>
        r.location?.toLowerCase().includes(searchText.toLowerCase()) ||
        r.title?.toLowerCase().includes(searchText.toLowerCase())
      )
    : reportsWithCoords;

  return (
    <div className="p-4 max-w-5xl mx-auto">

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
        <h2 className="text-2xl font-bold text-gray-700">🗺️ Crisis Map</h2>
        <button
          onClick={findMe}
          className="bg-blue-500 text-white px-4 py-2 rounded-xl font-semibold hover:bg-blue-600 text-sm"
        >
           Find My Location
        </button>
      </div>

      {/* Search */}
      <input
        type="text"
        placeholder="Search location or title on map..."
        value={searchText}
        onChange={(e) => setSearchText(e.target.value)}
        className="w-full border rounded-xl p-3 mb-4 focus:outline-none focus:ring-2 focus:ring-blue-300 bg-white shadow-sm"
      />

      {/* Legend */}
      <div className="flex gap-4 mb-3 text-sm flex-wrap">
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-red-500 inline-block"></span> Critical</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-yellow-400 inline-block"></span> Warning</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-green-500 inline-block"></span> Safe</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-blue-500 inline-block"></span> You</span>
        <span className="ml-auto text-gray-400">{filtered.length} reports on map</span>
      </div>

      {/* Map */}
      <div className="rounded-2xl overflow-hidden shadow-lg" style={{ height: "480px" }}>
        <MapContainer center={mapCenter} zoom={12} style={{ height: "100%", width: "100%" }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <FlyTo center={mapCenter} />

          {/* You are here marker */}
          {userLocation && (
            <Marker position={userLocation} icon={youIcon}>
              <Popup><b> You are here</b></Popup>
            </Marker>
          )}

          {/* Report markers */}
          {filtered.map((report) => (
            <Marker
              key={report.id}
              position={[parseFloat(report.lat), parseFloat(report.lng)]}
              icon={icons[report.status] || icons.Warning}
            >
              <Popup>
                <div className="text-sm">
                  <p className="font-bold">{report.title}</p>
                  <p className="text-gray-600 mt-1">{report.description}</p>
                  <p className="mt-1">📍 {report.location}</p>
                  <p className={`font-bold mt-1 ${
                    report.status === "Critical" ? "text-red-600" :
                    report.status === "Warning"  ? "text-yellow-600" : "text-green-600"
                  }`}>
                    {report.status}
                  </p>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      <p className="text-center text-gray-400 text-xs mt-3">
        Only reports submitted with the GPS button appear on the map
      </p>
    </div>
  );
}

export default MapPage;
