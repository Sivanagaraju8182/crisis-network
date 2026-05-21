import { useState } from "react";
import API from "../utils/api";

function ReportForm({ onReportAdded, showToast }) {
  const [form, setForm] = useState({
    title: "",
    description: "",
    location: "",
    status: "Warning",
    lat: null,
    lng: null,
  });
  const [loading, setLoading] = useState(false);
  const [locLoading, setLocLoading] = useState(false);

  // Convert GPS coords → village/area name using OpenStreetMap (free, no API key needed)
  const getVillageName = async (lat, lng) => {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`
    );
    const data = await res.json();
    const a = data.address;

    // Pick most specific name: village > suburb > town > city
    const place =
      a.village || a.suburb || a.neighbourhood ||
      a.town || a.city_district || a.city || a.county || "Unknown Area";

    const state = a.state || "";
    return `${place}, ${state}`.replace(/,\s*$/, "").trim();
  };

  // Click 📍 → get GPS → lookup village name
  const getMyLocation = () => {
    if (!navigator.geolocation) {
      showToast("GPS not supported in your browser", "error");
      return;
    }
    setLocLoading(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const villageName = await getVillageName(latitude, longitude);
          setForm((prev) => ({
            ...prev,
            location: villageName,
            lat: latitude,
            lng: longitude,
          }));
          showToast(`📍 ${villageName}`, "success");
        } catch {
          setForm((prev) => ({
            ...prev,
            location: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
            lat: latitude,
            lng: longitude,
          }));
          showToast(" Location detected!", "success");
        }
        setLocLoading(false);
      },
      () => {
        showToast("Could not get location. Allow GPS in browser.", "error");
        setLocLoading(false);
      }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await API.post("/reports", form);
      onReportAdded(res.data);
      setForm({ title: "", description: "", location: "", status: "Warning", lat: null, lng: null });
      showToast("Report submitted!", "success");
    } catch {
      showToast(" Failed to submit. Are you logged in?", "error");
    }
    setLoading(false);
  };

  return (
    <div className="bg-white rounded-2xl shadow p-6 mb-6">
      <h2 className="text-xl font-bold mb-4 text-red-700">📢 Submit Emergency Report</h2>
      <form onSubmit={handleSubmit} className="space-y-3">

        <input
          type="text"
          placeholder="Title (e.g., Flood in KPHB Colony)"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-red-400"
          required
        />

        <textarea
          placeholder="Describe the emergency in detail..."
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-red-400 h-24 resize-none"
          required
        />

        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Location (click 📍 to auto-detect village)"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className="flex-1 border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-red-400"
            required
          />
          <button
            type="button"
            onClick={getMyLocation}
            disabled={locLoading}
            className="bg-blue-500 text-white px-4 rounded-lg hover:bg-blue-600 disabled:opacity-60 font-bold text-lg min-w-[52px]"
            title="Auto-detect my village/area name"
          >
            {locLoading ? "⏳" : "📍"}
          </button>
        </div>

        <select
          value={form.status}
          onChange={(e) => setForm({ ...form, status: e.target.value })}
          className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-red-400"
        >
          <option value="Critical">🔴 Critical Emergency</option>
          <option value="Warning">🟡 Warning</option>
          <option value="Safe">🟢 Safe / Resolved</option>
        </select>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-red-600 text-white py-3 rounded-lg font-bold hover:bg-red-700 disabled:opacity-50"
        >
          {loading ? "Submitting..." : " Submit Report"}
        </button>
      </form>
    </div>
  );
}

export default ReportForm;
