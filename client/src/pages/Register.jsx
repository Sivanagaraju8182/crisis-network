import { useState } from "react";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function Register({ setShowLogin }) {
  const [formData, setFormData] = useState({ name: "", email: "", password: "", role: "Citizen" });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(`${API_URL}/auth/register`, formData);
      setMessage("Registration Successful ");
      setTimeout(() => setShowLogin(true), 1200);
    } catch {
      setMessage("Registration Failed  (Email may already exist)");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-sm">
        <div className="text-center mb-6">
          <div className="text-5xl mb-2">🚨</div>
          <h2 className="text-2xl font-bold">Create Account</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text" name="name" placeholder="Full Name"
            value={formData.name} onChange={handleChange}
            className="w-full border p-3 rounded-xl outline-none focus:ring-2 focus:ring-red-400"
            required
          />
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
          <select
            name="role" value={formData.role} onChange={handleChange}
            className="w-full border p-3 rounded-xl outline-none focus:ring-2 focus:ring-red-400"
          >
            <option value="Citizen"> Citizen</option>
            <option value="Volunteer"> Volunteer</option>
            <option value="Admin"> Admin</option>
          </select>

          <button
            type="submit" disabled={loading}
            className="w-full bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl font-bold disabled:opacity-50"
          >
            {loading ? "Registering..." : "Register"}
          </button>
        </form>

        {message && <p className="mt-4 text-center font-semibold text-sm">{message}</p>}

        <button
          onClick={() => setShowLogin(true)}
          className="mt-5 text-blue-600 hover:underline w-full text-center text-sm"
        >
          Already have an account? Login
        </button>
      </div>
    </div>
  );
}

export default Register;
