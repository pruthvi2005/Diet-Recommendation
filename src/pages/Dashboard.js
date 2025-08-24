import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { 
  doc, 
  getDoc, 
  collection, 
  query, 
  where, 
  getDocs, 
  deleteDoc, 
  addDoc, 
  Timestamp 
} from 'firebase/firestore';
import { db } from '../config/firebase.js';
import styled from 'styled-components';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import AddMeal from '../components/AddMeal';
import MealList from '../components/MealList';

// Styled Components
const DashboardContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
`;

const HeaderContainer = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
`;

const LogoutButton = styled.button`
  background: #e74c3c;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
  font-weight: bold;
  transition: background 0.2s;
  
  &:hover {
    background: #c0392b;
  }
`;

const WelcomeSectionContainer = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  background: white;
  padding: 1.5rem;
  border-radius: 10px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
`;

const Loading = styled.div`
  text-align: center;
  padding: 2rem;
  font-size: 1.2rem;
  color: #666;
`;

const NavigationCards = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin: 2rem 0;
`;

const NavCard = styled(Link)`
  background: white;
  padding: 1.5rem;
  border-radius: 10px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  text-align: center;
  text-decoration: none;
  color: #2c3e50;
  transition: transform 0.2s, box-shadow 0.2s;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.15);
  }
`;

const NutritionSummary = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  margin: 2rem 0;
`;

const NutritionCard = styled.div`
  background: white;
  padding: 1.5rem;
  border-radius: 10px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  text-align: center;
  
  h3 {
    margin-top: 0;
    color: #2c3e50;
    font-size: 1.1rem;
  }
  
  p, div {
    margin: 0.5rem 0 0;
    color: #7f8c8d;
    font-size: 0.9rem;
  }
`;


const SectionTitle = styled.h2`
  margin: 0 0 1.5rem;
  color: #2c3e50;
  font-size: 1.5rem;
`;



const Header = styled.header`
  background: #4CAF50;
  color: white;
  padding: 1.5rem;
  text-align: center;
  border-radius: 10px;
  width: 100%;
`;

const WelcomeText = styled.h1`
  margin: 0;
  font-size: 1.8rem;
`;

const StatsContainer = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
  margin-bottom: 2rem;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const StatCard = styled.div`
  background: white;
  border-radius: 10px;
  padding: 1.5rem;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
`;

const StatTitle = styled.h3`
  color: #2c3e50;
  margin-top: 0;
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const StatValue = styled.p`
  font-size: 1.5rem;
  font-weight: bold;
  color: #4CAF50;
  margin: 0.5rem 0;
`;

const StatLabel = styled.span`
  font-size: 0.9rem;
  color: #7f8c8d;
`;

const ProgressBar = styled.div`
  height: 10px;
  background: #ecf0f1;
  border-radius: 5px;
  margin: 1rem 0;
  overflow: hidden;
`;

const ProgressFill = styled.div.attrs({
  percentage: undefined
})`
  height: 100%;
  width: ${({ percentage }) => percentage}%;
  background: ${({ color }) => color || '#4CAF50'};
  border-radius: 5px;
`;

const Section = styled.section`
  background: white;
  border-radius: 10px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
`;


const MealCard = styled.div`
  display: flex;
  align-items: center;
  padding: 1rem;
  border-radius: 8px;
  background: #f8f9fa;
  margin-bottom: 1rem;
  
  &:last-child {
    margin-bottom: 0;
  }
`;

const MealImage = styled.img`
  width: 60px;
  height: 60px;
  border-radius: 8px;
  object-fit: cover;
  margin-right: 1rem;
`;

const MealInfo = styled.div`
  flex: 1;
`;

const MealName = styled.h4`
  margin: 0 0 0.25rem;
  color: #2c3e50;
`;

const MealDetails = styled.p`
  margin: 0;
  font-size: 0.9rem;
  color: #7f8c8d;
`;

const WelcomeSection = styled.div`
  margin-bottom: 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  
  h1 {
    color: #2c3e50;
    margin-bottom: 0.5rem;
  }
  
  p {
    color: #7f8c8d;
    margin: 0;
  }
`;

const getCancerNutritionTips = (cancerType, treatmentStage) => {
  const tips = [
    "Stay hydrated with water and herbal teas",
    "Eat small, frequent meals if experiencing nausea",
    "Include protein-rich foods to support healing",
    "Choose whole, unprocessed foods when possible"
  ];
  
  if (cancerType) {
    tips.unshift(`For ${cancerType}, focus on nutrient-dense foods.`);
  }
  
  if (treatmentStage === 'treatment') {
    tips.push("Consider soft, easy-to-digest foods if experiencing mouth sores.");
  } else if (treatmentStage === 'recovery') {
    tips.push("Gradually increase physical activity as tolerated.");
  }
  
  return tips;
};

function Dashboard() {
  const [userData, setUserData] = useState({
    name: 'T S venkata pruthvi reddy',
    hasCompletedAssessment: true,
    healthStats: {
      bmi: 35.5,
      dailyCalories: 2355,
      protein: 177,
      carbs: 236,
      fat: 79,
      goal: 'Lose weight',
      cancerType: '',
      treatmentStage: ''
    },
    nutritionTips: [
      'Stay hydrated throughout the day',
      'Eat small, frequent meals',
      'Include protein with every meal',
      'Choose whole, unprocessed foods'
    ]
  });
  
  const [meals, setMeals] = useState([]);
  const [showAddMeal, setShowAddMeal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [todaysTotals, setTodaysTotals] = useState({
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0
  });
  
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      if (!currentUser) {
        navigate('/login');
        return;
      }

      try {
        setLoading(true);

        // Fetch user data
        const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
        if (userDoc.exists()) {
          const data = userDoc.data();
          setUserData(prev => ({
            ...prev,
            ...data,
            healthStats: {
              ...prev.healthStats,
              ...data.healthStats
            }
          }));
        }

        // Fetch today's meals
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        // First, verify the user ID is valid
        if (!currentUser?.uid) {
          throw new Error('No user is currently logged in');
        }

        const mealsQuery = query(
          collection(db, 'meals'),
          where('userId', '==', currentUser.uid.trim()),
          where('date', '>=', Timestamp.fromDate(today)),
          where('date', '<', Timestamp.fromDate(tomorrow))
        );
        
        console.log('Querying meals for user:', currentUser.uid.trim());

        const mealsSnapshot = await getDocs(mealsQuery);
        const mealsData = [];
        const totals = { calories: 0, protein: 0, carbs: 0, fat: 0 };

        mealsSnapshot.forEach(doc => {
          const meal = { id: doc.id, ...doc.data() };
          mealsData.push(meal);

          // Update totals
          totals.calories += parseFloat(meal.calories) || 0;
          totals.protein += parseFloat(meal.protein) || 0;
          totals.carbs += parseFloat(meal.carbs) || 0;
          totals.fat += parseFloat(meal.fat) || 0;
        });

        setMeals(mealsData);
        setTodaysTotals(totals);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [currentUser, navigate]);

  const handleAddMeal = async (newMeal) => {
    if (!currentUser) return false;

    try {
      // The AddMeal component now handles the date and numeric conversions
      // Just update the local state and totals
      setMeals(prev => [...prev, newMeal]);

      // Update totals with the new meal's nutrition data
      setTodaysTotals(prev => ({
        calories: prev.calories + (newMeal.calories || 0),
        protein: prev.protein + (newMeal.protein || 0),
        carbs: prev.carbs + (newMeal.carbs || 0),
        fat: prev.fat + (newMeal.fat || 0)
      }));

      return true;
    } catch (error) {
      console.error('Error adding meal:', error);
      return false;
    }
  };

  const handleDeleteMeal = async (mealId) => {
    try {
      await deleteDoc(doc(db, 'meals', mealId));

      // Find the meal to get its nutrition values
      const mealToDelete = meals.find(meal => meal.id === mealId);
      if (!mealToDelete) return false;

      // Update local state
      setMeals(prev => prev.filter(meal => meal.id !== mealId));

      // Update totals - values are already numbers, no need for parseFloat
      setTodaysTotals(prev => ({
        calories: prev.calories - (mealToDelete.calories || 0),
        protein: prev.protein - (mealToDelete.protein || 0),
        carbs: prev.carbs - (mealToDelete.carbs || 0),
        fat: prev.fat - (mealToDelete.fat || 0)
      }));

      return true;
    } catch (error) {
      console.error('Error deleting meal:', error);
      return false;
    }
  };

  // Calculate BMI status
  const bmi = userData?.healthStats?.bmi || 0;
  const bmiStatus = (() => {
    if (bmi < 18.5) return 'Underweight';
    if (bmi < 25) return 'Normal';
    if (bmi < 30) return 'Overweight';
    return 'Obese';
  })();
  
  // Calculate nutrition goals and percentages for progress bars
  const dailyCaloriesGoal = userData?.healthStats?.dailyCalories || 2000;
  const proteinGoal = userData?.healthStats?.protein || 150;
  const carbsGoal = userData?.healthStats?.carbs || 200;
  const fatGoal = userData?.healthStats?.fat || 67;
  
  const caloriesPercentage = Math.min(Math.round((todaysTotals.calories / dailyCaloriesGoal) * 100), 100);
  const proteinPercentage = Math.min(Math.round((todaysTotals.protein / proteinGoal) * 100), 100);
  const carbsPercentage = Math.min(Math.round((todaysTotals.carbs / carbsGoal) * 100), 100);
  const fatPercentage = Math.min(Math.round((todaysTotals.fat / fatGoal) * 100), 100);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/auth');
    } catch (error) {
      console.error('Failed to log out:', error);
    }
  };

  return (
    <DashboardContainer>
      <HeaderContainer>
        <Header>
          <WelcomeText>Welcome, {userData?.displayName || 'User'}!</WelcomeText>
        </Header>
        <LogoutButton onClick={handleLogout}>Logout</LogoutButton>
      </HeaderContainer>
      <WelcomeSectionContainer>
        <div>
          <p>Track your nutrition and stay healthy</p>
        </div>
        <button 
          onClick={() => setShowAddMeal(!showAddMeal)}
          style={{
            backgroundColor: showAddMeal ? '#e74c3c' : '#4CAF50',
            color: 'white',
            border: 'none',
            padding: '0.75rem 1.5rem',
            borderRadius: '4px',
            cursor: 'pointer',
            fontWeight: '600',
            fontSize: '1rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}
        >
          {showAddMeal ? (
            <>
              <span>Cancel</span>
              <span>✕</span>
            </>
          ) : (
            <>
              <span>+</span>
              <span>Add Meal</span>
            </>
          )}
        </button>
      </WelcomeSectionContainer>
      
      {showAddMeal && (
        <div style={{ marginBottom: '2rem' }}>
          <AddMeal onMealAdded={handleAddMeal} />
        </div>
      )}
      
      <MealList 
        meals={meals} 
        onDelete={handleDeleteMeal} 
        style={{ marginBottom: '2rem' }} 
      />
      
      <NutritionSummary>
        <NutritionCard>
          <h3>Calories</h3>
          <CircularProgressbar 
            value={caloriesPercentage} 
            text={`${caloriesPercentage}%`} 
            styles={buildStyles({
              pathColor: '#4CAF50',
              textColor: '#333',
              trailColor: '#f0f0f0',
              textSize: '24px'
            })}
          />
          <div>{todaysTotals.calories.toFixed(0)} / {dailyCaloriesGoal} kcal</div>
        </NutritionCard>
        
        <NutritionCard>
          <h3>Protein</h3>
          <CircularProgressbar 
            value={proteinPercentage} 
            text={`${proteinPercentage}%`} 
            styles={buildStyles({
              pathColor: '#2196F3',
              textColor: '#333',
              trailColor: '#f0f0f0',
              textSize: '24px'
            })}
          />
          <div>{todaysTotals.protein.toFixed(1)}g / {proteinGoal}g</div>
        </NutritionCard>
        
        <NutritionCard>
          <h3>Carbs</h3>
          <CircularProgressbar 
            value={carbsPercentage} 
            text={`${carbsPercentage}%`} 
            styles={buildStyles({
              pathColor: '#FFC107',
              textColor: '#333',
              trailColor: '#f0f0f0',
              textSize: '24px'
            })}
          />
          <div>{todaysTotals.carbs.toFixed(1)}g / {carbsGoal}g</div>
        </NutritionCard>
        
        <NutritionCard>
          <h3>Fat</h3>
          <CircularProgressbar 
            value={fatPercentage} 
            text={`${fatPercentage}%`} 
            styles={buildStyles({
              pathColor: '#FF5722',
              textColor: '#333',
              trailColor: '#f0f0f0',
              textSize: '24px'
            })}
          />
          <div>{todaysTotals.fat.toFixed(1)}g / {fatGoal}g</div>
        </NutritionCard>
      </NutritionSummary>

      <Section>
        <SectionTitle>Today's Meals</SectionTitle>
        {!userData?.meals || Object.keys(userData.meals).length === 0 ? (
          <p style={{ textAlign: 'center', color: '#7f8c8d' }}>No meals logged yet. Add your first meal to get started!</p>
        ) : (
          Object.entries(userData.meals).map(([mealType, mealItems]) => (
            <div key={mealType} style={{ marginBottom: '1.5rem' }}>
              <h3 style={{ textTransform: 'capitalize', color: '#2c3e50', marginBottom: '0.5rem' }}>{mealType}</h3>
              {mealItems.map(meal => (
                <MealCard key={meal.id}>
                  <MealImage 
                    src={`https://via.placeholder.com/60?text=${encodeURIComponent(meal.name?.charAt(0) || 'M')}`} 
                    alt={meal.name}
                  />
                  <MealInfo>
                    <MealName>{meal.name}</MealName>
                    <MealDetails>
                      {meal.calories || 0} kcal • {meal.protein || 0}g protein
                    </MealDetails>
                  </MealInfo>
                </MealCard>
              ))}
            </div>
          ))
        )}
      </Section>

      <Section>
        <SectionTitle>Nutrition Tips</SectionTitle>
        <ul style={{ paddingLeft: '1.25rem', margin: 0 }}>
          {(userData.nutritionTips || []).map((tip, index) => (
            <li key={index} style={{ marginBottom: '0.75rem', color: '#34495e' }}>{tip}</li>
          ))}
        </ul>
        {(!userData.nutritionTips || userData.nutritionTips.length === 0) && (
          <p style={{ textAlign: 'center', color: '#7f8c8d' }}>No nutrition tips available yet!</p>
        )}
      </Section>

      <NavigationCards>
        <NavCard to="/assessment">
          <h3>Health Assessment</h3>
          <p>Complete your health profile to get personalized recommendations</p>
          {!userData?.hasCompletedAssessment && (
            <div style={{ color: '#e74c3c', marginTop: '0.5rem' }}>
              Pending Completion
            </div>
          )}
        </NavCard>
        
        <NavCard to="/diet-plan">
          <h3>Your Diet Plan</h3>
          <p>View and manage your personalized diet plan</p>
          {userData?.hasCompletedAssessment ? (
            <div style={{ color: '#2ecc71', marginTop: '0.5rem' }}>
              View Plan
            </div>
          ) : (
            <div style={{ color: '#7f8c8d', marginTop: '0.5rem' }}>
              Complete assessment first
            </div>
          )}
        </NavCard>
      </NavigationCards>
      
      <Section>
        <SectionTitle>Your Health Stats</SectionTitle>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <StatCard>
            <h4 style={{ margin: '0 0 0.5rem', color: '#7f8c8d', fontSize: '0.9rem' }}>BMI</h4>
            <StatValue>{userData?.healthStats?.bmi || 'N/A'}</StatValue>
            {userData?.healthStats?.bmiCategory && (
              <p style={{ margin: '0.25rem 0 0', color: '#e74c3c', fontSize: '0.9rem' }}>
                {userData.healthStats.bmiCategory}
              </p>
            )}
          </StatCard>
          <StatCard>
            <h4 style={{ margin: '0 0 0.5rem', color: '#7f8c8d', fontSize: '0.9rem' }}>Daily Calories</h4>
            <StatValue>{userData?.healthStats?.dailyCaloriesGoal || 'N/A'}</StatValue>
            <p style={{ margin: '0.25rem 0 0', color: '#7f8c8d', fontSize: '0.9rem' }}>
              {todaysTotals.calories.toFixed(0)} / {userData?.healthStats?.dailyCalories || '0'} kcal
            </p>
          </StatCard>
        </div>
      </Section>

    </DashboardContainer>
  );
};

export default Dashboard;
