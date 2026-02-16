import React, { createContext, useContext, useState, useEffect } from 'react';
// import api from '../api/axios';

interface User {
  id: number;
  username: string;
  email?: string;
  avatar_url?: string;
  is_verified?: boolean;
}

interface AuthContextType {
  user: User | null;
  login: (token: string) => void;
  logout: () => void;
  isAuthenticated: boolean;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
            // In a real app we would verify token validitiy with an endpoint
            // For now, we decode or just assume valid if we have it, 
            // but ideally we should fetch /users/me
            // Since we don't have /users/me yet, we will just set loading false for now
            // and assume if token exists we are logged in (naively).
            // Better: Add /users/me to backend.
            setLoading(false); 
        } catch (error) {
          localStorage.removeItem('token');
        }
      }
      setLoading(false);
    };
    checkAuth();
  }, []);

  const login = (token: string) => {
    localStorage.setItem('token', token);
    // Fetch user details
    // setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!localStorage.getItem('token'), loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
