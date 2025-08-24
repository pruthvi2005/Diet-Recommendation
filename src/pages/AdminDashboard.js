import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../config/firebase.js';
import { useNavigate, Navigate } from 'react-router-dom';
import styled from 'styled-components';

const AdminContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 1rem;
`;

const Header = styled.header`
  background: #2c3e50;
  color: white;
  padding: 1.5rem;
  text-align: center;
  border-radius: 10px;
  margin-bottom: 1.5rem;
`;

const Title = styled.h1`
  margin: 0;
  font-size: 1.8rem;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const StatCard = styled.div`
  background: white;
  border-radius: 10px;
  padding: 1.5rem;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  text-align: center;
`;

const StatValue = styled.p`
  font-size: 2rem;
  font-weight: bold;
  color: #4CAF50;
  margin: 0.5rem 0 0;
`;

const StatLabel = styled.span`
  font-size: 1rem;
  color: #7f8c8d;
`;

const TableContainer = styled.div`
  background: white;
  border-radius: 10px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  overflow: hidden;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  
  th, td {
    padding: 1rem;
    text-align: left;
    border-bottom: 1px solid #ecf0f1;
  }
  
  th {
    background: #f8f9fa;
    font-weight: 600;
    color: #2c3e50;
  }
  
  tr:hover {
    background: #f8f9fa;
  }
`;

const Badge = styled.span.attrs({
  // This prevents the variant prop from being passed to the DOM
  variant: undefined
})`
  display: inline-block;
  padding: 0.25rem 0.5rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
  background: ${({ variant }) => {
    if (variant === 'success') return '#e6f7e6';
    if (variant === 'warning') return '#fff8e6';
    if (variant === 'danger') return '#ffebee';
    return '#f1f1f1';
  }};
  color: ${({ variant }) => {
    if (variant === 'success') return '#2e7d32';
    if (variant === 'warning') return '#ed6c02';
    if (variant === 'danger') return '#d32f2f';
    return '#2c3e50';
  }};
`;

const SearchBar = styled.div`
  margin-bottom: 1.5rem;
  
  input {
    width: 100%;
    padding: 0.75rem 1rem;
    border: 1px solid #ddd;
    border-radius: 4px;
    font-size: 1rem;
    
    &:focus {
      outline: none;
      border-color: #4CAF50;
    }
  }
`;

const LogoutButton = styled.button`
  background: #e74c3c;
  color: white;
  border: none;
  border-radius: 4px;
  padding: 0.5rem 1rem;
  cursor: pointer;
  margin-top: 1rem;
  
  &:hover {
    background: #c0392b;
  }
`;

function AdminDashboard() {
  const { currentUser, logout, isAdmin } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();
  
  useEffect(() => {
    const fetchUsers = async () => {
      if (!currentUser) {
        navigate('/login');
        return;
      }
      
      try {
        const usersRef = collection(db, 'users');
        const q = query(usersRef, where('role', '!=', 'admin'));
        const querySnapshot = await getDocs(q);
        
        const usersData = [];
        querySnapshot.forEach((doc) => {
          usersData.push({ id: doc.id, ...doc.data() });
        });
        
        setUsers(usersData);
      } catch (error) {
        console.error('Error fetching users:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchUsers();
  }, [currentUser, navigate]);
  
  const handleLogout = async () => {
    const success = await logout();
    if (success) {
      navigate('/login');
    } else {
      console.error('Failed to log out');
    }
  };

  // Redirect to dashboard if not admin
  if (!loading && !isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }
  
  const filteredUsers = users.filter(user => 
    user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  const getBMICategory = (bmi) => {
    if (!bmi) return 'N/A';
    if (bmi < 18.5) return 'Underweight';
    if (bmi < 25) return 'Normal';
    if (bmi < 30) return 'Overweight';
    return 'Obese';
  };
  
  const getStatusBadge = (status) => {
    switch (status) {
      case 'Normal':
        return <Badge variant="success">{status}</Badge>;
      case 'Underweight':
      case 'Overweight':
        return <Badge variant="warning">{status}</Badge>;
      case 'Obese':
        return <Badge variant="danger">{status}</Badge>;
      default:
        return <Badge>N/A</Badge>;
    }
  };
  
  if (loading || !isAdmin) {
    return <div>Loading...</div>;
  }
  
  return (
    <AdminContainer>
      <Header>
        <Title>Admin Dashboard</Title>
        <p>Manage users and view health analytics</p>
      </Header>
      
      <StatsGrid>
        <StatCard>
          <StatLabel>Total Users</StatLabel>
          <StatValue>{users.length}</StatValue>
        </StatCard>
        
        <StatCard>
          <StatLabel>Active Today</StatLabel>
          <StatValue>--</StatValue>
        </StatCard>
        
        <StatCard>
          <StatLabel>Average BMI</StatLabel>
          <StatValue>
            {users.length > 0 
              ? (users.reduce((sum, user) => sum + (user.bmi || 0), 0) / users.length).toFixed(1)
              : '--'}
          </StatValue>
        </StatCard>
        
        <StatCard>
          <StatLabel>Cancer Patients</StatLabel>
          <StatValue>{users.filter(u => u.healthCondition === 'cancer').length}</StatValue>
        </StatCard>
      </StatsGrid>
      
      <TableContainer>
        <SearchBar>
          <input 
            type="text" 
            placeholder="Search users by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </SearchBar>
        
        <Table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Age</th>
              <th>BMI</th>
              <th>Status</th>
              <th>Health Condition</th>
              <th>Daily Calories</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.length > 0 ? (
              filteredUsers.map((user) => {
                const bmiCategory = getBMICategory(user.bmi);
                return (
                  <tr key={user.id}>
                    <td>{user.name || 'N/A'}</td>
                    <td>{user.email}</td>
                    <td>{user.age || '--'}</td>
                    <td>{user.bmi ? user.bmi.toFixed(1) : '--'}</td>
                    <td>{getStatusBadge(bmiCategory)}</td>
                    <td>
                      {user.healthCondition === 'cancer' 
                        ? `Cancer (${user.cancerType || 'N/A'})` 
                        : user.healthCondition || 'None'}
                    </td>
                    <td>{user.dailyCalories || '--'}</td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '2rem' }}>
                  No users found
                </td>
              </tr>
            )}
          </tbody>
        </Table>
      </TableContainer>
      
      <LogoutButton onClick={handleLogout}>Log Out</LogoutButton>
    </AdminContainer>
  );
}

export default AdminDashboard;
