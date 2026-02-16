import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import AuthPage from './pages/Auth';
import FeedPage from './pages/Feed';
import ChatsPage from './pages/Chats';
import ProfilePage from './pages/Profile';
import SettingsPage from './pages/Settings';
import { Layout } from './components/layout/Layout';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) return <div>Loading...</div>;
  if (!isAuthenticated) return <Navigate to="/auth" />;

  return <>{children}</>;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/auth" element={<AuthPage />} />
      <Route path="/" element={
        <ProtectedRoute>
          <Layout>
            <FeedPage />
          </Layout>
        </ProtectedRoute>
      } />
      <Route path="/chats" element={
        <ProtectedRoute>
          <Layout>
            <ChatsPage />
          </Layout>
        </ProtectedRoute>
      } />
       <Route path="/calls" element={
        <ProtectedRoute>
          <Layout>
            <div>Calls Page (Coming Soon)</div>
          </Layout>
        </ProtectedRoute>
      } />
      <Route path="/settings" element={
        <ProtectedRoute>
          <Layout>
             <SettingsPage />
          </Layout>
        </ProtectedRoute>
      } />
      <Route path="/profile" element={
        <ProtectedRoute>
          <Layout>
             <ProfilePage />
          </Layout>
        </ProtectedRoute>
      } />
      {/* Add more routes here */}
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
        <Router>
          <AppRoutes />
        </Router>
    </AuthProvider>
  );
}

export default App;
