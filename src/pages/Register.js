import React, { useState, useEffect } from 'react';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth, db } from '../config/firebase.js';
import { doc, setDoc } from 'firebase/firestore';
import { useNavigate, Link } from 'react-router-dom';
import styled from 'styled-components';

const RegisterContainer = styled.div`
  max-width: 100%;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
`;

const FormContainer = styled.div`
  max-width: 500px;
  margin: 2rem auto;
  padding: 2rem;
  background: white;
  border-radius: 10px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  width: 100%;
  box-sizing: border-box;
`;

const VismeForm = styled.div`
  width: 100%;
  min-height: 100vh;
  iframe {
    border: none;
    width: 100%;
    min-height: 100vh;
  }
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

const ErrorMessage = styled.p`
  color: #e74c3c;
  margin-top: 1rem;
`;

const LoginLink = styled.p`
  text-align: center;
  margin-top: 1.5rem;
  
  a {
    color: #4CAF50;
    text-decoration: none;
    
    &:hover {
      text-decoration: underline;
    }
  }
`;

function Register() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    weight: '',
    height: '',
    age: '',
    gender: 'male',
    activityLevel: 'sedentary',
    healthCondition: 'none',
    cancerType: '',
    treatmentStage: '',
    role: 'user' // Default role is user
  });
  
  const [error, setError] = useState('');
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

  const calculateDailyCalories = () => {
    const bmr = calculateBMR();
    const activityMultiplier = getActivityMultiplier();
    return Math.round(bmr * activityMultiplier);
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
    
    if (formData.password !== formData.confirmPassword) {
      return setError('Passwords do not match');
    }
    
    if (formData.password.length < 6) {
      return setError('Password should be at least 6 characters');
    }

    try {
      setError('');
      setLoading(true);
      
      // Create user account
      const userCredential = await createUserWithEmailAndPassword(
        auth, 
        formData.email, 
        formData.password
      );
      
      const user = userCredential.user;
      const bmi = calculateBMI();
      const dailyCalories = calculateDailyCalories();
      
      // Save user data to Firestore
      const userData = {
        uid: user.uid,
        name: formData.name,
        email: formData.email,
        weight: parseFloat(formData.weight),
        height: parseFloat(formData.height),
        age: parseInt(formData.age),
        gender: formData.gender,
        bmi: parseFloat(bmi),
        weightStatus: getWeightStatus(bmi),
        dailyCalories,
        activityLevel: formData.activityLevel,
        healthCondition: formData.healthCondition,
        cancerType: formData.healthCondition === 'cancer' ? formData.cancerType : null,
        treatmentStage: formData.healthCondition === 'cancer' ? formData.treatmentStage : null,
        role: formData.role || 'user',
        createdAt: new Date().toISOString()
      };
      
      await setDoc(doc(db, 'users', user.uid), userData);
      
      // Redirect based on role
      if (formData.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError('Failed to create account: ' + err.message);
      setLoading(false);
    }
  };

  const [showVismeForm, setShowVismeForm] = useState(false);
  const [formFilled, setFormFilled] = useState(false);

  const handleFormSubmit = (e) => {
    e.preventDefault();
    // Validate basic fields before showing Visme form
    if (!formData.name || !formData.email || !formData.password || !formData.confirmPassword) {
      setError('Please fill in all required fields');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setShowVismeForm(true);
  };

  // This function will be called from the Visme form when it's submitted
  const handleVismeFormComplete = async (formData) => {
    try {
      setFormFilled(true);
      // The actual form submission will be handled by Visme
      // We'll just show a success message and redirect
      navigate('/dashboard');
    } catch (err) {
      setError('Failed to submit form: ' + err.message);
    }
  };

  // Add event listener for Visme form submission
  useEffect(() => {
    window.addEventListener('message', (event) => {
      if (event.data.type === 'vismeFormSubmitted') {
        handleVismeFormComplete(event.data.formData);
      }
    });

    return () => {
      window.removeEventListener('message', (event) => {
        if (event.data.type === 'vismeFormSubmitted') {
          handleVismeFormComplete(event.data.formData);
        }
      });
    };
  }, []);

  if (showVismeForm) {
    return (
      <VismeForm>
        <div 
          className="visme_d" 
          data-title="Webinar Registration Form" 
          data-url="g7ddqxx0-untitled-project?fullPage=true" 
          data-domain="forms" 
          data-full-page="true" 
          data-min-height="100vh" 
          data-form-id="133190"
        >
        </div>
        <script src="https://static-bundles.visme.co/forms/vismeforms-embed.js"></script>
      </VismeForm>
    );
  }

  return (
    <RegisterContainer>
      <FormContainer>
        <Title>Create Your Account</Title>
        {error && <ErrorMessage>{error}</ErrorMessage>}
        <form onSubmit={handleSubmit}>
          <FormGroup>
          <Label>Full Name</Label>
          <Input 
            type="text" 
            name="name"
            value={formData.name}
            onChange={handleChange}
            required 
          />
        </FormGroup>
        
        <FormGroup>
          <Label>Email</Label>
          <Input 
            type="email" 
            name="email"
            value={formData.email}
            onChange={handleChange}
            required 
          />
        </FormGroup>
        
        <FormGroup>
          <Label>Password (min 6 characters)</Label>
          <Input 
            type="password" 
            name="password"
            value={formData.password}
            onChange={handleChange}
            required 
          />
        </FormGroup>
        
        <FormGroup>
          <Label>Confirm Password</Label>
          <Input 
            type="password" 
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            required 
          />
        </FormGroup>

        <FormGroup>
          <Label>Account Type</Label>
          <Select 
            name="role" 
            value={formData.role}
            onChange={handleChange}
          >
            <option value="user">Regular User</option>
            <option value="admin">Admin</option>
          </Select>
        </FormGroup>
        
        <h3>Health Information</h3>
        
        <FormGroup>
          <Label>Weight (kg)</Label>
          <Input 
            type="number" 
            name="weight"
            value={formData.weight}
            onChange={handleChange}
            min="30"
            max="300"
            step="0.1"
            required 
          />
        </FormGroup>
        
        <FormGroup>
          <Label>Height (cm)</Label>
          <Input 
            type="number" 
            name="height"
            value={formData.height}
            onChange={handleChange}
            min="100"
            max="250"
            required 
          />
        </FormGroup>
        
        <FormGroup>
          <Label>Age</Label>
          <Input 
            type="number" 
            name="age"
            value={formData.age}
            onChange={handleChange}
            min="1"
            max="120"
            required 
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
            <option value="other">Other</option>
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
          <Label>Health Condition</Label>
          <Select 
            name="healthCondition"
            value={formData.healthCondition}
            onChange={handleChange}
            required
          >
            <option value="none">None</option>
            <option value="cancer">Cancer</option>
            <option value="diabetes">Diabetes</option>
            <option value="heart">Heart Disease</option>
            <option value="other">Other</option>
          </Select>
        </FormGroup>
        
        {formData.healthCondition === 'cancer' && (
          <>
            <FormGroup>
              <Label>Type of Cancer</Label>
              <Input 
                type="text" 
                name="cancerType"
                value={formData.cancerType}
                onChange={handleChange}
                required
              />
            </FormGroup>
            <FormGroup>
              <Label>Treatment Stage</Label>
              <Select 
                name="treatmentStage"
                value={formData.treatmentStage}
                onChange={handleChange}
                required
              >
                <option value="">Select treatment stage</option>
                <option value="diagnosis">Newly Diagnosed</option>
                <option value="treatment">In Treatment</option>
                <option value="recovery">In Recovery</option>
                <option value="survivor">Long-term Survivor</option>
              </Select>
            </FormGroup>
          </>
        )}

        <Button type="submit" disabled={loading}>
          {loading ? 'Creating Account...' : 'Create Account'}
        </Button>
      </form>
      
      <LoginLink>
        Already have an account? <Link to="/login">Log In</Link>
      </LoginLink>
    </FormContainer>
  </RegisterContainer>
  );
};

export default Register;
