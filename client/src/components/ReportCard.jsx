import { format } from "date-fns";
import useAuth from "../hooks/useAuth";

const statusStyles = {
  Critical: "border-l-4 border-red-500 bg-red-50",
  Warning:  "border-l-4 border-yellow-400 bg-yellow-50",
  Safe:     "border-l-4 border-green-500 bg-green-50",
};

const statusBadge = {
  Critical: "bg-red-100 text-red-700",
  Warning:  "bg-yellow-100 text-yellow-700",
  Safe:     "bg-green-100 text-green-700",
};

const statusEmoji = { Critical: "🔴", Warning: "🟡", Safe: "🟢" };

function ReportCard({ report, onDelete, onStatusChange }) {
  const { isAdmin } = useAuth();

  return (
    <div className={`rounded-xl p-4 mb-3 shadow-sm ${statusStyles[report.status] || "border-l-4 border-gray-400 bg-gray-50"}`}>
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2">

        {/* Left: info */}
        <div className="flex-1">
          <h3 className="font-bold text-base">
            {statusEmoji[report.status]} {report.title}
          </h3>
          <p className="text-sm text-gray-500 mt-0.5">📍 {report.location}</p>
          <p className="text-sm text-gray-700 mt-2">{report.description}</p>
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${statusBadge[report.status]}`}>
              {report.status}
            </span>
            <span className="text-xs text-gray-400">
              {report.created_at
                ? format(new Date(report.created_at), "MMM dd • hh:mm a")
                : "Just now"}
            </span>
          </div>
        </div>

        {/* Right: admin controls */}
        {isAdmin && (
          <div className="flex gap-2 flex-shrink-0">
            <select
              value={report.status}
              onChange={(e) => onStatusChange(report.id, e.target.value)}
              className="text-xs border rounded-lg px-2 py-1 bg-white focus:outline-none"
            >
              <option value="Critical">🔴 Critical</option>
              <option value="Warning">🟡 Warning</option>
              <option value="Safe">🟢 Safe</option>
            </select>
            <button
              onClick={() => onDelete(report.id)}
              className="bg-red-600 text-white px-2 py-1 rounded-lg text-xs hover:bg-red-700"
            >
              🗑️
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default ReportCard;
