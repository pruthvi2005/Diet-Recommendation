import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { doc, updateDoc } from 'firebase/firestore';
import { db, auth } from '../config/firebase.js';

const Container = styled.div`
  max-width: 600px;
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

const FormGroup = styled.div`
  margin-bottom: 1.5rem;
`;

const Label = styled.label`
  display: block;
  margin-bottom: 0.5rem;
  color: #2c3e50;
  font-weight: 500;
`;

const Input = styled.input`
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
  
  &:focus {
    outline: none;
    border-color: #4CAF50;
  }
`;

const Select = styled.select`
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
  background-color: white;
  
  &:focus {
    outline: none;
    border-color: #4CAF50;
  }
`;

const Button = styled.button`
  width: 100%;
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
  
  &:disabled {
    background-color: #cccccc;
    cursor: not-allowed;
  }
`;

const ResultCard = styled.div`
  background: #f8f9fa;
  padding: 1.5rem;
  border-radius: 8px;
  margin-top: 1.5rem;
`;

const ResultTitle = styled.h3`
  color: #2c3e50;
  margin-top: 0;
`;

const ResultValue = styled.p`
  font-size: 1.25rem;
  font-weight: bold;
  color: #4CAF50;
  margin: 0.5rem 0;
`;

function HealthAssessment() {
  const [formData, setFormData] = useState({
    weight: '',
    height: '',
    age: '',
    gender: 'male',
    activityLevel: 'sedentary',
    goal: 'maintain'
  });
  
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const calculateBMR = () => {
    const weight = parseFloat(formData.weight);
    const height = parseFloat(formData.height);
    const age = parseInt(formData.age);
    
    if (formData.gender === 'male') {
      return 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age);
    } else {
      return 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age);
    }
  };

  const getActivityMultiplier = () => {
    const multipliers = {
      sedentary: 1.2,
      light: 1.375,
      moderate: 1.55,
      active: 1.725,
      veryActive: 1.9
    };
    return multipliers[formData.activityLevel] || 1.2;
  };

  const calculateCalories = () => {
    const bmr = calculateBMR();
    const activityMultiplier = getActivityMultiplier();
    let tdee = bmr * activityMultiplier;
    
    // Adjust based on goal
    if (formData.goal === 'lose') {
      tdee -= 500; // 500 calorie deficit for weight loss
    } else if (formData.goal === 'gain') {
      tdee += 500; // 500 calorie surplus for weight gain
    }
    
    return Math.round(tdee);
  };

  const calculateMacros = (calories) => {
    // 30% protein, 40% carbs, 30% fat split
    const proteinGrams = Math.round((calories * 0.3) / 4);
    const fatGrams = Math.round((calories * 0.3) / 9);
    const carbGrams = Math.round((calories * 0.4) / 4);
    
    return { protein: proteinGrams, carbs: carbGrams, fat: fatGrams };
  };

  const calculateBMI = () => {
    const weight = parseFloat(formData.weight);
    const heightInMeters = parseFloat(formData.height) / 100; // convert cm to m
    return (weight / (heightInMeters * heightInMeters)).toFixed(1);
  };

  const getWeightStatus = (bmi) => {
    if (bmi < 18.5) return 'Underweight';
    if (bmi < 25) return 'Normal weight';
    if (bmi < 30) return 'Overweight';
    return 'Obese';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const bmi = calculateBMI();
      const weightStatus = getWeightStatus(bmi);
      const dailyCalories = calculateCalories();
      const macros = calculateMacros(dailyCalories);
      
      const resultsData = {
        bmi: parseFloat(bmi),
        weightStatus,
        dailyCalories,
        ...macros,
        hasCompletedAssessment: true,
        lastAssessment: new Date().toISOString()
      };
      
      setResults(resultsData);
      
      // Save to user's profile
      if (auth.currentUser) {
        const userDocRef = doc(db, 'users', auth.currentUser.uid);
        await updateDoc(userDocRef, {
          healthStats: resultsData,
          hasCompletedAssessment: true,
          lastAssessment: new Date().toISOString()
        });
        
        // Redirect to dashboard after a short delay
        setTimeout(() => {
          navigate('/dashboard');
        }, 2000);
        const userUpdate = {
          weight: parseFloat(formData.weight),
          height: parseFloat(formData.height),
          age: parseInt(formData.age),
          gender: formData.gender,
          activityLevel: formData.activityLevel,
          goal: formData.goal,
          bmi: parseFloat(bmi),
          weightStatus,
          hasCompletedAssessment: true,
          // Add health stats for the dashboard
          healthStats: {
            bmi: parseFloat(bmi),
            bmiCategory: weightStatus,
            dailyCaloriesGoal: dailyCalories,
            carbs: 0,
            carbsGoal: macros.carbs,
            protein: 0,
            proteinGoal: macros.protein,
            fat: 0,
            fatGoal: macros.fat,
            dailyCalories: 0
          },
          // Keep macros for backward compatibility
          dailyCalories,
          macros
        };
        
        await updateDoc(doc(db, 'users', auth.currentUser.uid), userUpdate);
      }
    } catch (error) {
      console.error('Error saving health assessment:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleProceed = () => {
    navigate('/diet-plan');
  };

  return (
    <Container>
      <Title>Health Assessment</Title>
      <form onSubmit={handleSubmit}>
        <FormGroup>
          <Label>Weight (kg)</Label>
          <Input 
            type="number" 
            name="weight"
            value={formData.weight}
            onChange={handleChange}
            required 
            min="30"
            max="300"
            step="0.1"
          />
        </FormGroup>
        
        <FormGroup>
          <Label>Height (cm)</Label>
          <Input 
            type="number" 
            name="height"
            value={formData.height}
            onChange={handleChange}
            required 
            min="100"
            max="250"
          />
        </FormGroup>
        
        <FormGroup>
          <Label>Age</Label>
          <Input 
            type="number" 
            name="age"
            value={formData.age}
            onChange={handleChange}
            required 
            min="10"
            max="120"
          />
        </FormGroup>
        
        <FormGroup>
          <Label>Gender</Label>
          <Select 
            name="gender"
            value={formData.gender}
            onChange={handleChange}
            required
          >
            <option value="male">Male</option>
            <option value="female">Female</option>
          </Select>
        </FormGroup>
        
        <FormGroup>
          <Label>Activity Level</Label>
          <Select 
            name="activityLevel"
            value={formData.activityLevel}
            onChange={handleChange}
            required
          >
            <option value="sedentary">Sedentary (little or no exercise)</option>
            <option value="light">Lightly active (light exercise 1-3 days/week)</option>
            <option value="moderate">Moderately active (moderate exercise 3-5 days/week)</option>
            <option value="active">Very active (hard exercise 6-7 days/week)</option>
            <option value="veryActive">Extra active (very hard exercise & physical job)</option>
          </Select>
        </FormGroup>
        
        <FormGroup>
          <Label>Your Goal</Label>
          <Select 
            name="goal"
            value={formData.goal}
            onChange={handleChange}
            required
          >
            <option value="lose">Lose Weight</option>
            <option value="maintain">Maintain Weight</option>
            <option value="gain">Gain Weight</option>
          </Select>
        </FormGroup>
        
        <Button type="submit" disabled={loading}>
          {loading ? 'Calculating...' : 'Calculate My Plan'}
        </Button>
      </form>
      
      {results && (
        <ResultCard>
          <ResultTitle>Your Health Assessment</ResultTitle>
          <div>BMI: <ResultValue>{results.bmi} ({results.weightStatus})</ResultValue></div>
          <div>Daily Calorie Target: <ResultValue>{results.dailyCalories} kcal</ResultValue></div>
          <div>Recommended Daily Macros:</div>
          <ul>
            <li>Protein: {results.protein}g</li>
            <li>Carbohydrates: {results.carbs}g</li>
            <li>Fat: {results.fat}g</li>
          </ul>
          
          <Button onClick={handleProceed}>
            View My Personalized Diet Plan
          </Button>
        </ResultCard>
      )}
    </Container>
  );
}

export default HealthAssessment;
