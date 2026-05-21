import useAuth from "../hooks/useAuth";

function Navbar({ activePage, setActivePage }) {
  const { user, isAdmin, logout } = useAuth();
  const isVolunteer = user?.role === "Volunteer";

  return (
    <nav className="bg-red-700 text-white shadow-lg">
      {/* Main nav row */}
      <div className="px-4 py-3 flex items-center justify-between flex-wrap gap-3">

        {/* Logo */}
        <div
          className="flex items-center gap-2 cursor-pointer"
          onClick={() => setActivePage("home")}
        >
          <span className="text-2xl">🚨</span>
          <span className="text-lg font-bold hidden sm:block">Crisis Network</span>
        </div>

        {/* Nav Links */}
        <div className="flex items-center gap-1 flex-wrap">
          <NavBtn label="Home" page="home" active={activePage} onClick={setActivePage} />
          <NavBtn label=" Map" page="map" active={activePage} onClick={setActivePage} />

          {/* Volunteer tab - only for Volunteers */}
          {isVolunteer && (
            <NavBtn label=" Volunteer" page="volunteer" active={activePage} onClick={setActivePage} />
          )}

          {/* Admin tab - only for Admins */}
          {isAdmin && (
            <NavBtn label=" Admin" page="admin" active={activePage} onClick={setActivePage} />
          )}
        </div>

        {/* User info + logout */}
        <div className="flex items-center gap-3">
          <span className="text-sm hidden md:block">
            👤 {user?.name}
            <span className={`ml-1 text-xs px-2 py-0.5 rounded-full font-bold ${
              isAdmin ? "bg-yellow-400 text-yellow-900" :
              isVolunteer ? "bg-green-400 text-green-900" :
              "bg-white text-red-700"
            }`}>
              {user?.role}
            </span>
          </span>
          <button
            onClick={logout}
            className="bg-white text-red-700 px-3 py-1 rounded-lg font-semibold text-sm hover:bg-red-100"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}

// Small reusable nav button
function NavBtn({ label, page, active, onClick }) {
  return (
    <button
      onClick={() => onClick(page)}
      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
        active === page
          ? "bg-red-900 text-white"
          : "hover:bg-red-600 text-red-100"
      }`}
    >
      {label}
    </button>
  );
}

export default Navbar;
