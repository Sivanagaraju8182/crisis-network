import { useState } from "react";
import Login from "./pages/Login";
import Home from "./pages/Home";
import MapPage from "./pages/MapPage";
import AdminDashboard from "./pages/AdminDashboard";
import VolunteerPage from "./pages/VolunteerPage";
import Navbar from "./components/Navbar";
import Toast from "./components/Toast";
import useAuth from "./hooks/useAuth";

function App() {
  const { isLoggedIn } = useAuth();
  const [activePage, setActivePage] = useState("home");
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "info") => {
    setToast({ message, type });
  };

  if (!isLoggedIn) return <Login />;

  const renderPage = () => {
    if (activePage === "home") return <Home showToast={showToast} />;
    if (activePage === "map") return <MapPage showToast={showToast} />;
    if (activePage === "volunteer") return <VolunteerPage showToast={showToast} />;
    if (activePage === "admin") return <AdminDashboard showToast={showToast} />;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar activePage={activePage} setActivePage={setActivePage} />
      <main className="py-6">{renderPage()}</main>
      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}
    </div>
  );
}

export default App;
