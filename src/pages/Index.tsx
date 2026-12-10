import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import Login from './Login';
import SplashScreen from '@/components/SplashScreen';

const Index = () => {
  const { isAuthenticated, role } = useAuth();
  const navigate = useNavigate();
  const [showSplash, setShowSplash] = useState(() => {
    const hasSeenSplash = sessionStorage.getItem('gv_splash_shown');
    return !hasSeenSplash;
  });

  useEffect(() => {
    if (isAuthenticated) {
      navigate(role === 'admin' ? '/admin' : '/dashboard');
    }
  }, [isAuthenticated, navigate, role]);

  const handleSplashComplete = () => {
    sessionStorage.setItem('gv_splash_shown', 'true');
    setShowSplash(false);
  };

  if (showSplash) {
    return <SplashScreen onComplete={handleSplashComplete} />;
  }

  return <Login />;
};

export default Index;
