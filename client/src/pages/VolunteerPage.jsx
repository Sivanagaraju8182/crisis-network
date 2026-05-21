import { useState, useEffect } from "react";
import API from "../utils/api";
import useAuth from "../hooks/useAuth";

// Sample volunteer tasks (in a real app these come from database)
const SAMPLE_TASKS = [
  { id: 1, title: "Distribute food packets", area: "Kukatpally", urgency: "High", slots: 5 },
  { id: 2, title: "Help evacuate residents", area: "LB Nagar", urgency: "Critical", slots: 3 },
  { id: 3, title: "Set up medical camp", area: "Secunderabad", urgency: "Medium", slots: 8 },
  { id: 4, title: "Blood donation drive", area: "Ameerpet", urgency: "High", slots: 10 },
  { id: 5, title: "Clean flood debris", area: "Uppal", urgency: "Medium", slots: 15 },
];

const urgencyColors = {
  Critical: "bg-red-100 text-red-700 border-red-400",
  High: "bg-orange-100 text-orange-700 border-orange-400",
  Medium: "bg-yellow-100 text-yellow-700 border-yellow-400",
};

function VolunteerPage({ showToast }) {
  const [reports, setReports] = useState([]);
  const [nearbyReports, setNearbyReports] = useState([]);
  const [acceptedTasks, setAcceptedTasks] = useState([]);
  const [userLocation, setUserLocation] = useState("");
  const [locationLoading, setLocationLoading] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const res = await API.get("/reports");
      setReports(res.data);
    } catch {
      showToast("Could not load reports", "error");
    }
  };

  // Get user's location and find nearby reports
  const findNearbyReports = async () => {
    if (!navigator.geolocation) {
      showToast("GPS not supported", "error");
      return;
    }
    setLocationLoading(true);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
          );
          const data = await res.json();
          const a = data.address;
          const place =
            a.village || a.suburb || a.neighbourhood ||
            a.town || a.city_district || a.city || "";

          setUserLocation(place);

          // Filter reports matching the area name
          const nearby = reports.filter((r) =>
            r.location?.toLowerCase().includes(place.toLowerCase())
          );
          setNearbyReports(nearby);

          if (nearby.length === 0) {
            showToast(`No reports near ${place} `, "success");
          } else {
            showToast(`Found ${nearby.length} reports near ${place}`, "warning");
          }
        } catch {
          showToast("Could not detect area name", "error");
        }
        setLocationLoading(false);
      },
      () => {
        showToast("Could not get location. Allow GPS.", "error");
        setLocationLoading(false);
      }
    );
  };

  // Accept a volunteer task
  const acceptTask = (task) => {
    if (acceptedTasks.find((t) => t.id === task.id)) {
      showToast("You already accepted this task!", "info");
      return;
    }
    setAcceptedTasks((prev) => [...prev, task]);
    showToast(` You accepted: ${task.title}`, "success");
  };

  // Give up a task
  const dropTask = (taskId) => {
    setAcceptedTasks((prev) => prev.filter((t) => t.id !== taskId));
    showToast("Task removed from your list", "info");
  };

  const statusColors = {
    Critical: "border-l-4 border-red-500 bg-red-50",
    Warning: "border-l-4 border-yellow-400 bg-yellow-50",
    Safe: "border-l-4 border-green-500 bg-green-50",
  };

  return (
    <div className="max-w-4xl mx-auto p-4">

      {/* Header */}
      <div className="bg-white rounded-2xl shadow p-6 mb-6">
        <h2 className="text-2xl font-bold text-green-700 mb-1">
           Volunteer Dashboard
        </h2>
        <p className="text-gray-500">
          Welcome, <strong>{user?.name}</strong>! Help your community below.
        </p>
      </div>

      {/* My Accepted Tasks */}
      {acceptedTasks.length > 0 && (
        <div className="bg-green-50 border border-green-200 rounded-2xl p-5 mb-6">
          <h3 className="font-bold text-green-700 mb-3 text-lg">
            ✅ My Accepted Tasks ({acceptedTasks.length})
          </h3>
          <div className="space-y-2">
            {acceptedTasks.map((task) => (
              <div
                key={task.id}
                className="flex justify-between items-center bg-white rounded-xl p-3 shadow-sm"
              >
                <div>
                  <p className="font-semibold">{task.title}</p>
                  <p className="text-sm text-gray-500"> {task.area}</p>
                </div>
                <button
                  onClick={() => dropTask(task.id)}
                  className="text-red-500 text-sm hover:underline"
                >
                  Drop
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* LEFT: Volunteer Task Board */}
        <div>
          <h3 className="font-bold text-gray-700 text-lg mb-3">
            📋 Available Volunteer Tasks
          </h3>
          <div className="space-y-3">
            {SAMPLE_TASKS.map((task) => {
              const isAccepted = acceptedTasks.find((t) => t.id === task.id);
              return (
                <div
                  key={task.id}
                  className={`rounded-xl p-4 border shadow-sm ${urgencyColors[task.urgency] || "bg-gray-100 border-gray-300"}`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-bold">{task.title}</p>
                      <p className="text-sm mt-1">Location {task.area}</p>
                      <p className="text-sm">
                        👥 {task.slots} volunteers needed •{" "}
                        <span className="font-semibold">{task.urgency}</span>
                      </p>
                    </div>
                    <button
                      onClick={() => acceptTask(task)}
                      disabled={!!isAccepted}
                      className={`ml-2 px-3 py-1 rounded-lg text-sm font-bold transition ${
                        isAccepted
                          ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                          : "bg-green-600 text-white hover:bg-green-700"
                      }`}
                    >
                      {isAccepted ? "Accepted ✓" : "Accept"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT: Nearby Reports */}
        <div>
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-bold text-gray-700 text-lg">
               Nearby Emergency Reports
            </h3>
            <button
              onClick={findNearbyReports}
              disabled={locationLoading}
              className="bg-blue-500 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-blue-600 disabled:opacity-50"
            >
              {locationLoading ? "Detecting..." : " Find Near Me"}
            </button>
          </div>

          {/* User location badge */}
          {userLocation && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 mb-3 text-sm text-blue-700">
               Your area: <strong>{userLocation}</strong>
            </div>
          )}

          {/* Reports list */}
          {!userLocation ? (
            <div className="bg-white rounded-2xl shadow p-6 text-center text-gray-400">
              <p className="text-4xl mb-2">📍</p>
              <p>Click "Find Near Me" to see emergency reports in your area</p>
            </div>
          ) : nearbyReports.length === 0 ? (
            <div className="bg-green-50 rounded-2xl shadow p-6 text-center text-green-600">
              <p className="text-4xl mb-2">✅</p>
              <p>No emergencies in your area right now!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {nearbyReports.map((report) => (
                <div
                  key={report.id}
                  className={`rounded-xl p-4 shadow-sm ${statusColors[report.status] || "border-l-4 border-gray-400 bg-gray-50"}`}
                >
                  <p className="font-bold">{report.title}</p>
                  <p className="text-sm text-gray-600 mt-1">{report.description}</p>
                  <p className="text-xs text-gray-400 mt-2">📍 {report.location}</p>
                  <span
                    className={`text-xs font-bold ${
                      report.status === "Critical" ? "text-red-600" :
                      report.status === "Warning" ? "text-yellow-600" : "text-green-600"
                    }`}
                  >
                    {report.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default VolunteerPage;
