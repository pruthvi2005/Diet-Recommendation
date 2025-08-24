import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { auth } from './config/firebase.js';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import HealthAssessment from './pages/HealthAssessment';
import DietPlan from './pages/DietPlan';
import Auth from './pages/Auth';
import styled from 'styled-components';

const AppContainer = styled.div`
  font-family: 'Poppins', sans-serif;
  max-width: 100%;
  margin: 0 auto;
  background: #f8f9fa;
  min-height: 100vh;
  color: #2c3e50;
`;

const Header = styled.header`
  background: #4CAF50;
  color: white;
  padding: 1.5rem;
  text-align: center;
  border-radius: 0 0 20px 20px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
`;

const ProgressContainer = styled.div`
  display: flex;
  justify-content: space-around;
  align-items: center;
  background: white;
  margin: 1rem;
  padding: 1.5rem;
  border-radius: 15px;
  box-shadow: 0 4px 6px rgba(0,0,0,0.05);
`;

const ProgressText = styled.div`
  text-align: center;
  h3 {
    margin: 0;
    font-size: 1.5rem;
    color: #4CAF50;
  }
  p {
    margin: 0.25rem 0 0;
    color: #7f8c8d;
    font-size: 0.9rem;
  }
`;

const MacroBar = styled.div`
  margin: 1rem 0;
  p {
    margin: 0.25rem 0;
    display: flex;
    justify-content: space-between;
    font-size: 0.9rem;
  }
`;

const Bar = styled.div`
  height: 8px;
  background: #ecf0f1;
  border-radius: 4px;
  margin: 0.25rem 0 1rem;
  overflow: hidden;
`;

const Progress = styled.div`
  height: 100%;
  width: ${props => props.percentage}%;
  background: ${props => props.color};
  border-radius: 4px;
`;

const MealCard = styled.div`
  background: white;
  margin: 1rem;
  border-radius: 15px;
  overflow: hidden;
  box-shadow: 0 4px 6px rgba(0,0,0,0.05);
`;

const MealHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #ecf0f1;
  h2 {
    margin: 0;
    font-size: 1.25rem;
    color: #2c3e50;
  }
  span {
    color: #7f8c8d;
    font-size: 0.9rem;
  }
`;

const MealItem = styled.div`
  display: flex;
  padding: 1rem 1.5rem;
  align-items: center;
  border-bottom: 1px solid #f8f9fa;
  
  img {
    width: 60px;
    height: 60px;
    border-radius: 10px;
    object-fit: cover;
    margin-right: 1rem;
  }
`;

const MealInfo = styled.div`
  flex: 1;
  h3 {
    margin: 0 0 0.25rem;
    font-size: 1rem;
  }
  p {
    margin: 0;
    color: #7f8c8d;
    font-size: 0.85rem;
  }
`;

const CalorieCount = styled.span`
  color: #4CAF50;
  font-weight: 600;
`;

const AddButton = styled.button`
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: #4CAF50;
  color: white;
  border: none;
  font-size: 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(76, 175, 80, 0.3);
  cursor: pointer;
  transition: transform 0.2s;
  
  &:hover {
    transform: scale(1.05);
  }
`;

function App() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      if (user) {
        setUser(user);
        // Check if user is admin
        const idTokenResult = await user.getIdTokenResult();
        setIsAdmin(!!idTokenResult.claims.admin);
      } else {
        setUser(null);
        setIsAdmin(false);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return <div>Loading...</div>;
  }

  // Custom route components for authentication
  const PublicRoute = ({ children }) => {
    // Only redirect to dashboard if user is logged in and trying to access the root auth page
    if (window.location.pathname === '/auth' && user) {
      return <Navigate to="/dashboard" />;
    }
    return children;
  };

  const PrivateRoute = ({ children }) => {
    return user ? children : <Navigate to="/auth" />;
  };

  return (
    <AuthProvider>
      <Router>
        <AppContainer>
          <Header>
            <h1>Health & Nutrition Tracker</h1>
          </Header>
          <Routes>
            {/* Public routes */}
            <Route path="/auth" element={
              <PublicRoute>
                <Auth />
              </PublicRoute>
            } />
            
            {/* Private routes */}
            <Route path="/dashboard" element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            } />
            
            <Route path="/assessment" element={
              <PrivateRoute>
                <HealthAssessment />
              </PrivateRoute>
            } />
            
            <Route path="/diet-plan" element={
              <PrivateRoute>
                <DietPlan />
              </PrivateRoute>
            } />
            
            <Route path="/admin" element={
              <PrivateRoute>
                {isAdmin ? <AdminDashboard /> : <Navigate to="/dashboard" />}
              </PrivateRoute>
            } />
            
            {/* Redirects */}
            <Route path="/" element={<Navigate to="/auth" />} />
            
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </AppContainer>
      </Router>
    </AuthProvider>
  );
}

export default App;
