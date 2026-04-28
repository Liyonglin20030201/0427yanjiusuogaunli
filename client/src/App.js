import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { selectIsAuthenticated, getCurrentUser } from './features/auth/authSlice';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Layout from './components/Layout';
import PersonnelPage from './pages/personnel/PersonnelPage';
import PersonnelProfilePage from './pages/personnel/PersonnelProfilePage';
import ProjectPage from './pages/projects/ProjectPage';
import AchievementPage from './pages/achievements/AchievementPage';
import EquipmentPage from './pages/equipment/EquipmentPage';
import NoticePage from './pages/notices/NoticePage';
import NoticeDetail from './pages/notices/NoticeDetail';

const PrivateRoute = ({ children }) => {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  return isAuthenticated ? children : <Navigate to="/login" />;
};

function App() {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(selectIsAuthenticated);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(getCurrentUser());
    }
  }, [dispatch, isAuthenticated]);

  return (
    <Routes>
      <Route path="/login" element={
        isAuthenticated ? <Navigate to="/" /> : <Login />
      } />
      <Route path="/" element={
        <PrivateRoute>
          <Layout />
        </PrivateRoute>
      }>
        <Route index element={<Dashboard />} />
        <Route path="personnel" element={<PersonnelPage />} />
        <Route path="personnel/:id/profile" element={<PersonnelProfilePage />} />
        <Route path="projects" element={<ProjectPage />} />
        <Route path="achievements" element={<AchievementPage />} />
        <Route path="equipment" element={<EquipmentPage />} />
        <Route path="notices" element={<NoticePage />} />
        <Route path="notices/:id" element={<NoticeDetail />} />
      </Route>
    </Routes>
  );
}

export default App;