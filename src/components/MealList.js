import React from 'react';
import styled from 'styled-components';
import { format } from 'date-fns';

const MealContainer = styled.div`
  margin-top: 1.5rem;
`;

const MealCard = styled.div`
  background: #f8f9fa;
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 1rem;
  border-left: 4px solid #4CAF50;
`;

const MealHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
`;

const MealName = styled.h4`
  margin: 0;
  color: #2c3e50;
`;

const MealType = styled.span`
  background: #e9f5e9;
  color: #2e7d32;
  padding: 0.25rem 0.5rem;
  border-radius: 12px;
  font-size: 0.75rem;
  text-transform: capitalize;
`;

const MealDetails = styled.div`
  display: flex;
  justify-content: space-between;
  margin-top: 0.5rem;
  color: #666;
  font-size: 0.9rem;
`;

const MacroInfo = styled.div`
  display: flex;
  gap: 1rem;
  margin-top: 0.5rem;
  font-size: 0.85rem;
  
  span {
    color: #4CAF50;
    font-weight: 500;
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 2rem;
  color: #666;
  background: #f8f9fa;
  border-radius: 8px;
  margin-top: 1rem;
`;

const MealList = ({ meals, onDelete }) => {
  if (!meals || meals.length === 0) {
    return (
      <MealContainer>
        <h3>Today's Meals</h3>
        <EmptyState>No meals logged yet. Add your first meal to get started!</EmptyState>
      </MealContainer>
    );
  }

  // Group meals by date with proper date handling
  const mealsByDate = meals.reduce((acc, meal) => {
    try {
      // Handle both Firestore Timestamp and regular date strings
      const dateValue = meal.date?.toDate ? meal.date.toDate() : new Date(meal.date);
      
      // Check if the date is valid
      if (isNaN(dateValue.getTime())) {
        console.warn('Invalid date for meal:', meal);
        return acc;
      }
      
      const dateStr = format(dateValue, 'yyyy-MM-dd');
      if (!acc[dateStr]) {
        acc[dateStr] = [];
      }
      acc[dateStr].push(meal);
    } catch (error) {
      console.error('Error processing meal date:', error, meal);
    }
    return acc;
  }, {});

  // Calculate totals for each date
  const dateTotals = Object.entries(mealsByDate).map(([date, dateMeals]) => {
    const totals = dateMeals.reduce(
      (acc, meal) => {
        return {
          calories: acc.calories + (parseFloat(meal.calories) || 0),
          protein: acc.protein + (parseFloat(meal.protein) || 0),
          carbs: acc.carbs + (parseFloat(meal.carbs) || 0),
          fat: acc.fat + (parseFloat(meal.fat) || 0),
        };
      },
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
    
    return { date, ...totals };
  });

  return (
    <MealContainer>
      <h3>Your Meals</h3>
      {Object.entries(mealsByDate).map(([date, dateMeals]) => {
        const dateTotal = dateTotals.find(dt => dt.date === date);
        
        return (
          <div key={date} style={{ marginBottom: '2rem' }}>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              marginBottom: '1rem',
              paddingBottom: '0.5rem',
              borderBottom: '1px solid #eee'
            }}>
              <h4 style={{ margin: 0 }}>
                {format(new Date(date), 'EEEE, MMMM d, yyyy')}
              </h4>
              <div style={{ fontSize: '0.9rem', color: '#666' }}>
                <strong>{Math.round(dateTotal?.calories || 0)}</strong> kcal • 
                <strong>{Math.round(dateTotal?.protein || 0)}g</strong> protein • 
                <strong>{Math.round(dateTotal?.carbs || 0)}g</strong> carbs • 
                <strong>{Math.round(dateTotal?.fat || 0)}g</strong> fat
              </div>
            </div>
            
            {dateMeals.map((meal) => (
              <MealCard key={meal.id}>
                <MealHeader>
                  <MealName>{meal.name}</MealName>
                  <MealType>{meal.mealType}</MealType>
                </MealHeader>
                <MealDetails>
                  <span>{meal.calories} calories</span>
                  {onDelete && (
                    <button 
                      onClick={() => onDelete(meal.id)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#e74c3c',
                        cursor: 'pointer',
                        fontSize: '0.8rem'
                      }}
                    >
                      Delete
                    </button>
                  )}
                </MealDetails>
                <MacroInfo>
                  <div>Protein: <span>{meal.protein}g</span></div>
                  <div>Carbs: <span>{meal.carbs}g</span></div>
                  <div>Fat: <span>{meal.fat}g</span></div>
                </MacroInfo>
              </MealCard>
            ))}
          </div>
        );
      })}
    </MealContainer>
  );
};

export default MealList;
