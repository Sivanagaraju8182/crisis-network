import { useState, useEffect } from "react";
import { io } from "socket.io-client";
import API from "../utils/api";
import ReportForm from "../components/ReportForm";
import ReportCard from "../components/ReportCard";
import useAuth from "../hooks/useAuth";

const socket = io(import.meta.env.VITE_API_URL || "http://localhost:5000");

function Home({ showToast }) {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");     // "all" or "myarea"
  const [searchText, setSearchText] = useState("");
  const [userLocation, setUserLocation] = useState(null); // village name of user
  const { isLoggedIn } = useAuth();

  useEffect(() => {
    fetchReports();
    detectUserArea();

    socket.on("newReport", (report) => {
      setReports((prev) => [report, ...prev]);
      showToast(" New emergency report!", "warning");
    });
    socket.on("deleteReport", (id) => {
      setReports((prev) => prev.filter((r) => r.id !== parseInt(id)));
    });
    socket.on("updateReport", (updated) => {
      setReports((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
    });

    return () => {
      socket.off("newReport");
      socket.off("deleteReport");
      socket.off("updateReport");
    };
  }, []);

  const fetchReports = async () => {
    try {
      const res = await API.get("/reports");
      setReports(res.data);
    } catch {
      showToast("Failed to load reports", "error");
    }
    setLoading(false);
  };

  // Detect user's village/area for "My Area" tab
  const detectUserArea = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(async (pos) => {
      try {
        const { latitude, longitude } = pos.coords;
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
        );
        const data = await res.json();
        const a = data.address;
        const place =
          a.village || a.suburb || a.neighbourhood ||
          a.town || a.city_district || a.city || "";
        setUserLocation(place.toLowerCase());
      } catch {
        // Silently fail
      }
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this report?")) return;
    try {
      await API.delete(`/reports/${id}`);
      showToast("Report deleted", "success");
    } catch {
      showToast("Only Admins can delete reports", "error");
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await API.put(`/reports/${id}`, { status });
      showToast("Status updated ", "success");
    } catch {
      showToast("Failed to update status", "error");
    }
  };

  // Filter reports based on tab + search
  const getFilteredReports = () => {
    let filtered = [...reports];

    // My Area tab: match user's village name inside report's location field
    if (activeTab === "myarea" && userLocation) {
      filtered = filtered.filter((r) =>
        r.location?.toLowerCase().includes(userLocation)
      );
    }

    // Search bar filter
    if (searchText.trim()) {
      const q = searchText.toLowerCase();
      filtered = filtered.filter(
        (r) =>
          r.title?.toLowerCase().includes(q) ||
          r.description?.toLowerCase().includes(q) ||
          r.location?.toLowerCase().includes(q)
      );
    }

    return filtered;
  };

  const filteredReports = getFilteredReports();

  // Stats
  const critical = reports.filter((r) => r.status === "Critical").length;
  const warning = reports.filter((r) => r.status === "Warning").length;
  const safe = reports.filter((r) => r.status === "Safe").length;

  return (
    <div className="max-w-3xl mx-auto p-4">

      {/* Stats Bar */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-red-100 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-red-600">{critical}</div>
          <div className="text-sm text-red-500">🔴 Critical</div>
        </div>
        <div className="bg-yellow-100 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-yellow-600">{warning}</div>
          <div className="text-sm text-yellow-500">🟡 Warning</div>
        </div>
        <div className="bg-green-100 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-green-600">{safe}</div>
          <div className="text-sm text-green-500">🟢 Safe</div>
        </div>
      </div>

      {/* Report Form */}
      {isLoggedIn && (
        <ReportForm
          onReportAdded={(r) => setReports((prev) => [r, ...prev])}
          showToast={showToast}
        />
      )}

      {/* Search Bar */}
      <div className="mb-4">
        <input
          type="text"
          placeholder="🔍 Search by title, location, description..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          className="w-full border rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-red-300 bg-white shadow-sm"
        />
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setActiveTab("all")}
          className={`flex-1 py-2 rounded-xl font-semibold transition ${
            activeTab === "all"
              ? "bg-red-600 text-white shadow"
              : "bg-white text-gray-500 border hover:bg-gray-50"
          }`}
        >
           All Reports ({reports.length})
        </button>
        <button
          onClick={() => { setActiveTab("myarea"); detectUserArea(); }}
          className={`flex-1 py-2 rounded-xl font-semibold transition ${
            activeTab === "myarea"
              ? "bg-red-600 text-white shadow"
              : "bg-white text-gray-500 border hover:bg-gray-50"
          }`}
        >
          My Area {userLocation ? `(${userLocation})` : ""}
        </button>
      </div>

      {/* Reports List */}
      {loading ? (
        <div className="text-center py-10 text-gray-400">Loading reports...</div>
      ) : filteredReports.length === 0 ? (
        <div className="text-center py-10 bg-white rounded-2xl shadow text-gray-400">
          {activeTab === "myarea"
            ? "No emergencies reported in your area!"
            : "No reports found. Try a different search."}
        </div>
      ) : (
        filteredReports.map((report) => (
          <ReportCard
            key={report.id}
            report={report}
            onDelete={handleDelete}
            onStatusChange={handleStatusChange}
          />
        ))
      )}
    </div>
  );
}

export default Home;
