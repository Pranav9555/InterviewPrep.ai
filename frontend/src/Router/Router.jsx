import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import { useSelector } from "react-redux";

import Auth from "../Pages/Auth";
import Home from "../Pages/Home";
import InterviewPage from "../Pages/InterviewPage";
import InterviewHistory from "../Pages/InterviewHistory";
import InterViewReport from "../Pages/InterViewReport";
import NotFound from "../components/NotFound";
import Dashboard from "../Pages/Dashboard";

function ProtectedRoute() {
  const { userData, loading } = useSelector((state) => state.user);


  if (loading) {
    return <div>Loading...</div>;
  }

  if (!userData) {
    return <Navigate to="/auth" replace />;
  }

  return <Outlet />;
}

const AppRouter = () => {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/auth" element={<Auth />} />
      <Route path="/" element={<Home />} />

      {/* Protected routes */}
      <Route element={<ProtectedRoute />}>

        <Route path="/interview" element={<InterviewPage />} />
        <Route path="/history" element={<InterviewHistory />} />
        <Route path="/interview-report/:id" element={<InterViewReport />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRouter;