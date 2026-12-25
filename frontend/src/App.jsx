import { Routes, Route } from "react-router-dom";
import Layout from "./components/layout/Layout";
import DashboardLayout from "./components/layout/DashboardLayout";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Terms from "./pages/Terms";
import Dashboard from "./pages/Dashboard";
import Editor from "./pages/Editor";
import Challenges from "./pages/Challenges";
import MyProjects from "./pages/MyProjects";
import Progress from "./pages/Progress";
import Settings from "./pages/Settings";
import AdminDashboard from "./pages/AdminDashboard";
import AdminSubmissions from "./pages/AdminSubmissions";
import AdminUsers from "./pages/AdminUsers";
import NotFound from "./pages/NotFound";
import GuestRoute from "./routes/GuestRoute";
import ProtectedRoute from "./routes/ProtectedRoute";
import RoleRoute from "./routes/RoleRoute";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/terms" element={<Terms />} />

        <Route element={<GuestRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/editor" element={<Editor />} />
          <Route path="/challenges" element={<Challenges />} />
          <Route path="/projects" element={<MyProjects />} />
          <Route path="/progress" element={<Progress />} />
          <Route path="/settings" element={<Settings />} />

          <Route element={<RoleRoute roles={["admin"]} />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/submissions" element={<AdminSubmissions />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  );
}
