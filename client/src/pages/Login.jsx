import { useState } from "react";
import axios from "axios";
import Register from "./Register";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function Login() {
  const [showLogin, setShowLogin] = useState(true);
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post(`${API_URL}/auth/login`, formData);
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      setMessage("Login Successful ");
      setTimeout(() => window.location.reload(), 800);
    } catch {
      setMessage("Invalid email or password ❌");
    }
    setLoading(false);
  };

  if (!showLogin) return <Register setShowLogin={setShowLogin} />;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-sm">
        <div className="text-center mb-6">
          <div className="text-5xl mb-2">🚨</div>
          <h2 className="text-2xl font-bold">Crisis Network</h2>
          <p className="text-gray-400 text-sm mt-1">Login to continue</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email" name="email" placeholder="Email"
            value={formData.email} onChange={handleChange}
            className="w-full border p-3 rounded-xl outline-none focus:ring-2 focus:ring-red-400"
            required
          />
          <input
            type="password" name="password" placeholder="Password"
            value={formData.password} onChange={handleChange}
            className="w-full border p-3 rounded-xl outline-none focus:ring-2 focus:ring-red-400"
            required
          />
          <button
            type="submit" disabled={loading}
            className="w-full bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl font-bold disabled:opacity-50"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        {message && <p className="mt-4 text-center font-semibold text-sm">{message}</p>}

        <button
          onClick={() => setShowLogin(false)}
          className="mt-5 text-blue-600 hover:underline w-full text-center text-sm"
        >
          Create New Account
        </button>
      </div>
    </div>
  );
}

export default Login;
