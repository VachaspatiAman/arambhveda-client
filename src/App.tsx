import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";

// Main pages
import Index from "./pages/Index";
import About from "./pages/About";
import CollegeDetail from "./pages/CollegeDetail";
import Colleges from "./pages/Colleges";
import Compare from "./pages/Compare";
import Courses from "./pages/Courses";
import Dashboard from "./pages/Dashboard";
import ExamDetail from "./pages/ExamDetail";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import Profile from "./pages/Profile";
import Register from "./pages/Register";
import TopColleges from "./pages/TopColleges";

// Admin pages
import AdminAuditLogs from "./pages/admin/AdminAuditLogs";
import AdminBulkImport from "./pages/admin/AdminBulkImport";
import AdminCollegeForm from "./pages/admin/AdminCollegeForm";
import AdminColleges from "./pages/admin/AdminColleges";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminLeads from "./pages/admin/AdminLeads";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminMediaLibrary from "./pages/admin/AdminMediaLibrary";
import AdminNotifications from "./pages/admin/AdminNotifications";
import AdminPlaceholder from "./pages/admin/AdminPlaceholder";
import AdminUsers from "./pages/admin/AdminUsers";

// Dashboard pages
import AnalyticsPage from "./pages/dashboard/AnalyticsPage";
import AuditLogsPage from "./pages/dashboard/AuditLogsPage";
import BannersPage from "./pages/dashboard/BannersPage";
import BlogsPage from "./pages/dashboard/BlogsPage";
import CollegesManagement from "./pages/dashboard/CollegesManagement";
import CoursesPage from "./pages/dashboard/CoursesPage";
import ExamsPage from "./pages/dashboard/ExamsPage";
import SEOPage from "./pages/dashboard/SEOPage";
import SecurityPage from "./pages/dashboard/SecurityPage";
import SystemPage from "./pages/dashboard/SystemPage";
import TestimonialsPage from "./pages/dashboard/TestimonialsPage";

// ERP pages
import AttendancePage from "./pages/erp/AttendancePage";
import CallLogsPage from "./pages/erp/CallLogsPage";
import ERPDashboard from "./pages/erp/ERPDashboard";
import ERPLogin from "./pages/erp/ERPLogin";
import ERPPlaceholder from "./pages/erp/ERPPlaceholder";
import InviteUserPage from "./pages/erp/InviteUserPage";
import LeadsPage from "./pages/erp/LeadsPage";
import ProfilePage from "./pages/erp/ProfilePage";
import TeamPage from "./pages/erp/TeamPage";
import TodaysData from "./pages/erp/TodaysData";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Index />} />
            <Route path="/about" element={<About />} />
            <Route path="/colleges" element={<Colleges />} />
            <Route path="/college/:id" element={<CollegeDetail />} />
            <Route path="/compare" element={<Compare />} />
            <Route path="/courses" element={<Courses />} />
            <Route path="/exam/:slug" element={<ExamDetail />} />
            <Route path="/top-colleges" element={<TopColleges />} />
            
            {/* Auth Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/profile" element={<Profile />} />
            
            {/* Main Dashboard */}
            <Route path="/dashboard" element={<Dashboard />} />

            {/* Admin routes */}
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin/audit-logs" element={<AdminAuditLogs />} />
            <Route path="/admin/bulk-import" element={<AdminBulkImport />} />
            <Route path="/admin/college-form" element={<AdminCollegeForm />} />
            <Route path="/admin/colleges" element={<AdminColleges />} />
            <Route path="/admin/leads" element={<AdminLeads />} />
            <Route path="/admin/media-library" element={<AdminMediaLibrary />} />
            <Route path="/admin/notifications" element={<AdminNotifications />} />
            <Route path="/admin/placeholder" element={<AdminPlaceholder />} />
            <Route path="/admin/users" element={<AdminUsers />} />

            {/* User Dashboard routes */}
            <Route path="/dashboard/analytics" element={<AnalyticsPage />} />
            <Route path="/dashboard/audit-logs" element={<AuditLogsPage />} />
            <Route path="/dashboard/banners" element={<BannersPage />} />
            <Route path="/dashboard/blogs" element={<BlogsPage />} />
            <Route path="/dashboard/colleges" element={<CollegesManagement />} />
            <Route path="/dashboard/courses" element={<CoursesPage />} />
            <Route path="/dashboard/exams" element={<ExamsPage />} />
            <Route path="/dashboard/seo" element={<SEOPage />} />
            <Route path="/dashboard/security" element={<SecurityPage />} />
            <Route path="/dashboard/system" element={<SystemPage />} />
            <Route path="/dashboard/testimonials" element={<TestimonialsPage />} />

            {/* ERP routes */}
            <Route path="/erp" element={<ERPDashboard />} />
            <Route path="/erp/login" element={<ERPLogin />} />
            <Route path="/erp/attendance" element={<AttendancePage />} />
            <Route path="/erp/calls" element={<CallLogsPage />} />
            <Route path="/erp/placeholder" element={<ERPPlaceholder />} />
            <Route path="/erp/invite" element={<InviteUserPage />} />
            <Route path="/erp/leads" element={<LeadsPage />} />
            <Route path="/erp/profile" element={<ProfilePage />} />
            <Route path="/erp/team" element={<TeamPage />} />
            <Route path="/erp/todays-data" element={<TodaysData />} />

            {/* 404 Route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
