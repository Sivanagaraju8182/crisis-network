import { useEffect } from "react";

function Toast({ message, type, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [onClose]);

  const colors = {
    success: "bg-green-500",
    error:   "bg-red-500",
    info:    "bg-blue-500",
    warning: "bg-orange-500",
  };

  return (
    <div className={`fixed top-5 right-5 z-50 ${colors[type] || "bg-gray-700"} text-white px-5 py-3 rounded-xl shadow-lg flex items-center gap-3 max-w-xs`}>
      <span className="text-sm font-medium">{message}</span>
      <button onClick={onClose} className="text-xl font-bold leading-none">×</button>
    </div>
  );
}

export default Toast;
