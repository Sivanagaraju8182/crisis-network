import { useState, useEffect } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";
import API from "../utils/api";
import useAuth from "../hooks/useAuth";

const COLORS = ["#ef4444", "#f59e0b", "#22c55e", "#3b82f6"];

function AdminDashboard({ showToast }) {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const { isAdmin } = useAuth();

  useEffect(() => {
    if (!isAdmin) return;
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [statsRes, usersRes] = await Promise.all([
        API.get("/admin/stats"),
        API.get("/admin/users"),
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data);
    } catch {
      showToast("Failed to load admin data", "error");
    }
    setLoading(false);
  };

  if (!isAdmin) {
    return (
      <div className="text-center py-20 text-red-500 text-xl font-bold">
        Admin access only
      </div>
    );
  }

  if (loading) {
    return <div className="text-center py-20 text-gray-400">Loading dashboard...</div>;
  }

  const barData = [
    { name: "Critical", count: stats.critical },
    { name: "Warning",  count: stats.warning  },
    { name: "Safe",     count: stats.safe     },
  ];

  const pieData = stats.usersByRole.map((r) => ({
    name: r.role,
    value: parseInt(r.count),
  }));

  return (
    <div className="max-w-5xl mx-auto p-4">
      <h2 className="text-2xl font-bold mb-6 text-gray-700">⚙️ Admin Dashboard</h2>

      {/* Stats cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Reports" value={stats.totalReports} color="bg-red-50 text-red-700" />
        <StatCard label="🔴 Critical"   value={stats.critical}     color="bg-red-100 text-red-600" />
        <StatCard label="🟡 Warning"    value={stats.warning}      color="bg-yellow-50 text-yellow-600" />
        <StatCard label="👥 Total Users" value={stats.totalUsers}  color="bg-blue-50 text-blue-600" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-2xl shadow p-5">
          <h3 className="font-bold mb-4 text-gray-600">Reports by Status</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={barData}>
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#ef4444" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl shadow p-5">
          <h3 className="font-bold mb-4 text-gray-600">Users by Role</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label>
                {pieData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Legend />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Users table */}
      <div className="bg-white rounded-2xl shadow p-5 overflow-x-auto">
        <h3 className="font-bold mb-4 text-gray-600">All Users</h3>
        <table className="w-full text-sm min-w-[400px]">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-left">
              <th className="p-3 rounded-tl-lg">Name</th>
              <th className="p-3">Email</th>
              <th className="p-3">Role</th>
              <th className="p-3 rounded-tr-lg">Joined</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-t hover:bg-gray-50">
                <td className="p-3 font-medium">{user.name}</td>
                <td className="p-3 text-gray-500">{user.email}</td>
                <td className="p-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                    user.role === "Admin"     ? "bg-red-100 text-red-600" :
                    user.role === "Volunteer" ? "bg-green-100 text-green-700" :
                                               "bg-gray-100 text-gray-600"
                  }`}>
                    {user.role}
                  </span>
                </td>
                <td className="p-3 text-gray-400">
                  {new Date(user.created_at).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatCard({ label, value, color }) {
  return (
    <div className={`${color} rounded-xl p-4 text-center shadow-sm`}>
      <div className="text-3xl font-bold">{value}</div>
      <div className="text-sm mt-1">{label}</div>
    </div>
  );
}

export default AdminDashboard;
