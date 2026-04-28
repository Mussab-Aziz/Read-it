import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import UsersPage from './pages/UsersPage';
import BooksPage from './pages/BooksPage';
import OrdersPage from './pages/OrdersPage';
import ShortsPage from './pages/ShortsPage';
import SummariesPage from './pages/SummariesPage';
import CommunitiesPage from './pages/CommunitiesPage';
import ReportsPage from './pages/ReportsPage';
import BookDisputesPage from './pages/BookDisputesPage';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
}

function AppRoutes() {
  const { isAuthenticated } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <Layout>
              <Routes>
                <Route index element={<Navigate to="/dashboard" replace />} />
                <Route path="dashboard"   element={<DashboardPage />} />
                <Route path="users"       element={<UsersPage />} />
                <Route path="books"       element={<BooksPage />} />
                <Route path="orders"      element={<OrdersPage />} />
                <Route path="shorts"      element={<ShortsPage />} />
                <Route path="summaries"   element={<SummariesPage />} />
                <Route path="communities" element={<CommunitiesPage />} />
                <Route path="reports"     element={<ReportsPage />} />
                <Route path="book-disputes" element={<BookDisputesPage />} />
                <Route path="*"           element={<Navigate to="/dashboard" replace />} />
              </Routes>
            </Layout>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
