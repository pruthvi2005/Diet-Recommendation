import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import styled from 'styled-components';
import { useAuth } from '../contexts/AuthContext';
import { dietPlans } from '../data/dietPlans';

console.log('Diet Plans imported:', dietPlans);

const Container = styled.div`
  max-width: 800px;
  margin: 2rem auto;
  padding: 2rem;
  background: white;
  border-radius: 10px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
`;

const Title = styled.h1`
  color: #2c3e50;
  text-align: center;
  margin-bottom: 2rem;
`;

const Tabs = styled.div`
  display: flex;
  margin-bottom: 2rem;
  border-bottom: 1px solid #ddd;
`;

const Tab = styled.button.attrs({
  // Prevent the isActive prop from being passed to the DOM
  isActive: undefined
})`
  padding: 0.75rem 1.5rem;
  background: ${props => props.isActive ? '#4CAF50' : 'transparent'};
  color: ${props => props.isActive ? 'white' : '#2c3e50'};
  border: none;
  border-radius: 4px 4px 0 0;
  cursor: pointer;
  font-size: 1rem;
  margin-right: 0.5rem;
  
  &:hover {
    background: ${props => props.isActive ? '#45a049' : '#f5f5f5'};
  }
`;

const PlanContainer = styled.div`
  margin-top: 1.5rem;
`;

const MealCard = styled.div`
  background: #f8f9fa;
  border-radius: 8px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
`;

const MealTitle = styled.h3`
  color: #2c3e50;
  margin-top: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const MealContent = styled.div`
  margin-top: 1rem;
  p {
    margin: 0.5rem 0;
  }
`;

const MacroInfo = styled.div`
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid #eee;
  
  div {
    flex: 1;
    text-align: center;
    padding: 0.5rem;
    
    span {
      display: block;
      font-size: 1.25rem;
      font-weight: bold;
      color: #4CAF50;
    }
  }
`;

const Button = styled.button`
  display: block;
  width: 100%;
  padding: 0.75rem;
  background-color: #4CAF50;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 1rem;
  cursor: pointer;
  margin-top: 2rem;
  
  &:hover {
    background-color: #45a049;
  }
`;

const DietPlan = () => {
  const [activeTab, setActiveTab] = useState('daily');
  const [selectedDay, setSelectedDay] = useState('day1');
  const [dietaryPreference, setDietaryPreference] = useState('vegetarian');
  const [loading, setLoading] = useState(true);
  const [dietPlan, setDietPlan] = useState(null);
  const { currentUser, userData } = useAuth();
  const navigate = useNavigate();
  
  // Redirect to assessment if not completed
  useEffect(() => {
    console.log('Current userData:', userData);
    if (userData && !userData.hasCompletedAssessment) {
      navigate('/assessment');
    }
  }, [userData, navigate]);

  // Determine user's goal based on assessment data
  const determineUserGoal = useCallback(() => {
    if (!userData?.goal) return 'maintenance';
    
    switch(userData.goal) {
      case 'gain':
        return 'weightGain';
      case 'lose':
        return 'weightLoss';
      default:
        return 'maintenance';
    }
  }, [userData]);

  // Generate diet plan based on user's health stats and goal
  const generateDietPlan = useCallback(() => {
    if (!userData?.healthStats) return null;
    
    const { dailyCalories } = userData.healthStats;
    const userGoal = determineUserGoal();
    
    return {
      dailyCalories: dailyCalories || 2000,
      userGoal,
      dietPlans: dietPlans[userGoal]
    };
  }, [userData, determineUserGoal]);

  useEffect(() => {
    if (userData?.hasCompletedAssessment) {
      const plan = generateDietPlan();
      console.log('Generated diet plan:', plan);
      console.log('Available diet plans:', dietPlans);
      setDietPlan(plan);
      setLoading(false);
    }
  }, [userData, generateDietPlan]);

  const handleDayChange = (day) => {
    setSelectedDay(day);
  };

  const handleDietaryPreferenceChange = (preference) => {
    setDietaryPreference(preference);
  };

  if (loading) {
    return <div>Loading your personalized diet plan...</div>;
  }

  if (!dietPlan) {
    return (
      <Container>
        <Title>Diet Plan</Title>
        <p>No diet plan available. Please complete your health assessment first.</p>
        <Button onClick={() => navigate('/assessment')}>
          Go to Health Assessment
        </Button>
        <Button onClick={() => {
          // For testing purposes - set mock user data
          const mockUserData = {
            hasCompletedAssessment: true,
            goal: 'gain',
            healthStats: {
              dailyCalories: 2500
            }
          };
          setUserData(mockUserData);
          const plan = {
            dailyCalories: 2500,
            userGoal: 'weightGain',
            dietPlans: dietPlans.weightGain
          };
          setDietPlan(plan);
          setLoading(false);
        }} style={{ marginLeft: '10px' }}>
          Test Diet Plan
        </Button>
      </Container>
    );
  }

  // Get goal name for display
  const getGoalName = (goal) => {
    switch(goal) {
      case 'weightGain':
        return 'Weight Gain';
      case 'weightLoss':
        return 'Weight Loss';
      case 'maintenance':
        return 'Weight Maintenance';
      default:
        return 'Personalized';
    }
  };

  // Get day name for display
  const getDayName = (day) => {
    return day.replace('day', 'Day ');
  };

  return (
    <Container>
      <Title>Your Personalized Diet Plan</Title>
      <h3 style={{ textAlign: 'center', marginBottom: '1rem' }}>
        {getGoalName(dietPlan.userGoal)} Plan - {dietPlan.dailyCalories} kcal
      </h3>
      
      <Tabs>
        <Tab 
          isActive={activeTab === 'daily'}
          onClick={() => setActiveTab('daily')}
        >
          Daily Plan
        </Tab>
        <Tab 
          isActive={activeTab === 'weekly'}
          onClick={() => setActiveTab('weekly')}
        >
          Weekly Overview
        </Tab>
      </Tabs>

      {activeTab === 'daily' && (
        <>
          <div style={{ marginTop: '1.5rem', marginBottom: '1.5rem' }}>
            <h3>Dietary Preference</h3>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
              <Tab 
                isActive={dietaryPreference === 'vegetarian'}
                onClick={() => handleDietaryPreferenceChange('vegetarian')}
              >
                Vegetarian
              </Tab>
              <Tab 
                isActive={dietaryPreference === 'nonVegetarian'}
                onClick={() => handleDietaryPreferenceChange('nonVegetarian')}
              >
                Non-Vegetarian
              </Tab>
            </div>
          </div>

          <div style={{ marginTop: '1.5rem', marginBottom: '1.5rem' }}>
            <h3>Select Day</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem' }}>
              {Object.keys(dietPlan.dietPlans[dietaryPreference]).map((day) => (
                <Tab 
                  key={day}
                  isActive={selectedDay === day}
                  onClick={() => handleDayChange(day)}
                  style={{ marginBottom: '0.5rem' }}
                >
                  {getDayName(day)}
                </Tab>
              ))}
            </div>
          </div>

          <PlanContainer>
            <h2>{getDayName(selectedDay)} Meal Plan</h2>
            
            {dietPlan.dietPlans[dietaryPreference][selectedDay] && (
              <>
                <MealCard>
                  <MealTitle>Breakfast</MealTitle>
                  <MealContent>
                    <p>{dietPlan.dietPlans[dietaryPreference][selectedDay].breakfast}</p>
                  </MealContent>
                </MealCard>
                
                <MealCard>
                  <MealTitle>Morning Snack</MealTitle>
                  <MealContent>
                    <p>{dietPlan.dietPlans[dietaryPreference][selectedDay].morningSnack}</p>
                  </MealContent>
                </MealCard>
                
                <MealCard>
                  <MealTitle>Lunch</MealTitle>
                  <MealContent>
                    <p>{dietPlan.dietPlans[dietaryPreference][selectedDay].lunch}</p>
                  </MealContent>
                </MealCard>
                
                <MealCard>
                  <MealTitle>Evening Snack</MealTitle>
                  <MealContent>
                    <p>{dietPlan.dietPlans[dietaryPreference][selectedDay].eveningSnack}</p>
                  </MealContent>
                </MealCard>
                
                <MealCard>
                  <MealTitle>Dinner</MealTitle>
                  <MealContent>
                    <p>{dietPlan.dietPlans[dietaryPreference][selectedDay].dinner}</p>
                  </MealContent>
                </MealCard>
                
                <MealCard>
                  <MealTitle>Total Calories</MealTitle>
                  <MealContent>
                    <p><strong>{dietPlan.dietPlans[dietaryPreference][selectedDay].totalCalories} kcal</strong></p>
                  </MealContent>
                </MealCard>
              </>
            )}
          </PlanContainer>
        </>
      )}

      {activeTab === 'weekly' && (
        <PlanContainer>
          <h2>Weekly Meal Plan - {dietaryPreference === 'vegetarian' ? 'Vegetarian' : 'Non-Vegetarian'}</h2>
          
          <div style={{ marginBottom: '1.5rem' }}>
            <Tab 
              isActive={dietaryPreference === 'vegetarian'}
              onClick={() => handleDietaryPreferenceChange('vegetarian')}
              style={{ marginRight: '0.5rem' }}
            >
              Vegetarian
            </Tab>
            <Tab 
              isActive={dietaryPreference === 'nonVegetarian'}
              onClick={() => handleDietaryPreferenceChange('nonVegetarian')}
            >
              Non-Vegetarian
            </Tab>
          </div>
          
          {Object.entries(dietPlan.dietPlans[dietaryPreference]).map(([day, meals]) => (
            <MealCard key={day}>
              <MealTitle>{getDayName(day)}</MealTitle>
              <MealContent>
                <p><strong>Breakfast:</strong> {meals.breakfast}</p>
                <p><strong>Morning Snack:</strong> {meals.morningSnack}</p>
                <p><strong>Lunch:</strong> {meals.lunch}</p>
                <p><strong>Evening Snack:</strong> {meals.eveningSnack}</p>
                <p><strong>Dinner:</strong> {meals.dinner}</p>
                <p><strong>Total Calories:</strong> {meals.totalCalories} kcal</p>
              </MealContent>
            </MealCard>
          ))}
        </PlanContainer>
      )}
      
      <Button onClick={() => navigate('/dashboard')}>
        Back to Dashboard
      </Button>
    </Container>
  );
};

export default DietPlan;
