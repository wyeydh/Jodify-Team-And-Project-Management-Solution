import { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/api';
import GlobalLoader from '../components/ui/GlobalLoader';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('Jodify_token'));
  const [loading, setLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutStage, setLogoutStage] = useState('Securing session...');
  const [logoutPercent, setLogoutPercent] = useState(15);

  useEffect(() => {
    const initAuth = async () => {
      const savedToken = localStorage.getItem('Jodify_token');
      if (savedToken) {
        try {
          const res = await authService.getMe();
          setUser(res.data);
          setToken(savedToken);
        } catch {
          localStorage.removeItem('Jodify_token');
          localStorage.removeItem('Jodify_user');
          setToken(null);
          setUser(null);
        }
      }
      setLoading(false);
    };
    initAuth();
  }, []);

  const login = async (email, password) => {
    const res = await authService.login({ email, password });
    const { token: newToken, user: newUser } = res.data;
    localStorage.setItem('Jodify_token', newToken);
    localStorage.setItem('Jodify_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
    return newUser;
  };

  const register = async (userData) => {
    const res = await authService.register(userData);
    const { token: newToken, user: newUser } = res.data;
    localStorage.setItem('Jodify_token', newToken);
    localStorage.setItem('Jodify_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
    return newUser;
  };

  const logout = () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    setLogoutPercent(20);
    setLogoutStage('Securing and closing session...');

    setTimeout(() => {
      setLogoutPercent(60);
      setLogoutStage('Clearing temporary cache & credentials...');
    }, 400);

    setTimeout(() => {
      setLogoutPercent(95);
      setLogoutStage('Redirecting to login portal...');
    }, 850);

    setTimeout(() => {
      setLogoutPercent(100);
      localStorage.removeItem('Jodify_token');
      localStorage.removeItem('Jodify_user');
      setToken(null);
      setUser(null);
      window.location.href = '/login';
    }, 1300);
  };

  const updateUser = (data) => {
    setUser((prev) => ({ ...prev, ...data }));
    localStorage.setItem('Jodify_user', JSON.stringify({ ...user, ...data }));
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, isLoggingOut, login, register, logout, updateUser }}>
      {children}
      {isLoggingOut && (
        <GlobalLoader
          show={true}
          message="Signing Out of JODIFY..."
          subtext={logoutStage}
          percentage={logoutPercent}
          fullScreen={true}
        />
      )}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

export default AuthContext;
