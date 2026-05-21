// Simple hook to get the current logged-in user
const useAuth = () => {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const isLoggedIn = !!token;
  const isAdmin = user?.role === "Admin";

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.reload();
  };

  return { user, token, isLoggedIn, isAdmin, logout };
};

export default useAuth;
