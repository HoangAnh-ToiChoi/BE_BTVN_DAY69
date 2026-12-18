import { Navigate, Route, Routes, useParams } from 'react-router-dom';

import { AppLayout } from './components/AppLayout.jsx';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage.jsx';
import { LoginPage } from './pages/auth/LoginPage.jsx';
import { RegisterPage } from './pages/auth/RegisterPage.jsx';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage.jsx';
import { VerifyEmailPage } from './pages/auth/VerifyEmailPage.jsx';
import { ProjectPage } from './pages/project/ProjectPage.jsx';
import { OverduePage } from './pages/views/OverduePage.jsx';
import { SearchPage } from './pages/views/SearchPage.jsx';
import { TodayPage } from './pages/views/TodayPage.jsx';
import { UpcomingPage } from './pages/views/UpcomingPage.jsx';

// key theo id để đổi project thì trang reset trạng thái (form đang mở, hộp thoại…)
function ProjectRoute() {
  const { id } = useParams();
  return <ProjectPage key={id} />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/verifyEmail" element={<VerifyEmailPage />} />
      <Route path="/forgotPassword" element={<ForgotPasswordPage />} />
      <Route path="/resetPassword" element={<ResetPasswordPage />} />
      <Route element={<AppLayout />}>
        <Route path="/today" element={<TodayPage />} />
        <Route path="/upcoming" element={<UpcomingPage />} />
        <Route path="/overdue" element={<OverduePage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/projects/:id" element={<ProjectRoute />} />
      </Route>
      <Route path="*" element={<Navigate to="/today" replace />} />
    </Routes>
  );
}
