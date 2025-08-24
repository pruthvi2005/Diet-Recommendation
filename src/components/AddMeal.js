import React, { useState } from 'react';
import styled from 'styled-components';
import { db } from '../config/firebase.js';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-top: 1rem;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const Label = styled.label`
  font-weight: 500;
  color: #2c3e50;
`;

const Input = styled.input`
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
`;

const Select = styled.select`
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
`;

const Button = styled.button`
  padding: 0.75rem;
  background-color: #4CAF50;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 1rem;
  cursor: pointer;
  margin-top: 1rem;
  
  &:hover {
    background-color: #45a049;
  }
`;

const AddMeal = ({ onMealAdded }) => {
  const [mealData, setMealData] = useState({
    name: '',
    calories: '',
    protein: '',
    carbs: '',
    fat: '',
    mealType: 'breakfast',
    date: new Date().toISOString().split('T')[0]
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { currentUser } = useAuth();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setMealData(prev => ({
      ...prev,
      [name]: name === 'calories' || name === 'protein' || name === 'carbs' || name === 'fat' 
        ? parseFloat(value) || '' 
        : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!currentUser) return;
    
    setIsSubmitting(true);
    try {
      // Create a date object for the selected date at midnight
      const selectedDate = new Date(mealData.date);
      selectedDate.setHours(0, 0, 0, 0);
      
      const mealToAdd = {
        name: mealData.name,
        mealType: mealData.mealType,
        calories: parseFloat(mealData.calories) || 0,
        protein: parseFloat(mealData.protein) || 0,
        carbs: parseFloat(mealData.carbs) || 0,
        fat: parseFloat(mealData.fat) || 0,
        date: selectedDate,
        userId: currentUser.uid,
        createdAt: serverTimestamp()
      };
      
      const docRef = await addDoc(collection(db, 'meals'), {
        ...mealToAdd,
        date: serverTimestamp() // Store as server timestamp
      });
      
      // Pass the meal data back to parent with the correct date format
      onMealAdded && onMealAdded({ 
        ...mealToAdd,
        id: docRef.id,
        date: selectedDate // Keep as Date object for local state
      });
      
      // Reset form
      setMealData({
        name: '',
        calories: '',
        protein: '',
        carbs: '',
        fat: '',
        mealType: 'breakfast',
        date: new Date().toISOString().split('T')[0]
      });
      
    } catch (error) {
      console.error('Error adding meal:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <h3>Add New Meal</h3>
      <Form onSubmit={handleSubmit}>
        <FormGroup>
          <Label>Meal Name</Label>
          <Input
            type="text"
            name="name"
            value={mealData.name}
            onChange={handleChange}
            required
            placeholder="e.g., Grilled Chicken Salad"
          />
        </FormGroup>
        
        <FormGroup>
          <Label>Meal Type</Label>
          <Select
            name="mealType"
            value={mealData.mealType}
            onChange={handleChange}
            required
          >
            <option value="breakfast">Breakfast</option>
            <option value="lunch">Lunch</option>
            <option value="dinner">Dinner</option>
            <option value="snack">Snack</option>
          </Select>
        </FormGroup>
        
        <FormGroup>
          <Label>Date</Label>
          <Input
            type="date"
            name="date"
            value={mealData.date}
            onChange={handleChange}
            required
          />
        </FormGroup>
        
        <FormGroup>
          <Label>Calories (kcal)</Label>
          <Input
            type="number"
            name="calories"
            value={mealData.calories}
            onChange={handleChange}
            min="0"
            step="1"
            required
          />
        </FormGroup>
        
        <div style={{ display: 'flex', gap: '1rem' }}>
          <FormGroup style={{ flex: 1 }}>
            <Label>Protein (g)</Label>
            <Input
              type="number"
              name="protein"
              value={mealData.protein}
              onChange={handleChange}
              min="0"
              step="0.1"
              required
            />
          </FormGroup>
          
          <FormGroup style={{ flex: 1 }}>
            <Label>Carbs (g)</Label>
            <Input
              type="number"
              name="carbs"
              value={mealData.carbs}
              onChange={handleChange}
              min="0"
              step="0.1"
              required
            />
          </FormGroup>
          
          <FormGroup style={{ flex: 1 }}>
            <Label>Fat (g)</Label>
            <Input
              type="number"
              name="fat"
              value={mealData.fat}
              onChange={handleChange}
              min="0"
              step="0.1"
              required
            />
          </FormGroup>
        </div>
        
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Adding...' : 'Add Meal'}
        </Button>
      </Form>
    </div>
  );
};

export default AddMeal;
