import React, { createContext, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';
const AuthContext = createContext(null);
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null), [token, setToken] = useState(null), [loading, setLoading] = useState(true);
  const clear = () => { setUser(null); setToken(null); };
  useEffect(() => {
    let mounted = true;
    authService.refresh().then(data => { if (mounted) { setUser(data.user); setToken(data.token); } }).catch(() => mounted && clear()).finally(() => mounted && setLoading(false));
    const refreshed = event => { if (mounted) { setUser(event.detail.user); setToken(event.detail.token); } };
    const expired = () => mounted && clear();
    const storage = event => { if (event.key === 'disasteraid:logout') clear(); };
    window.addEventListener('auth:refreshed', refreshed); window.addEventListener('auth:expired', expired); window.addEventListener('storage', storage);
    return () => { mounted=false; window.removeEventListener('auth:refreshed', refreshed); window.removeEventListener('auth:expired', expired); window.removeEventListener('storage', storage); };
  }, []);
  const login = async (email, password, selectedRole) => { const data=await authService.login({email,password,selectedRole}); setUser(data.user);setToken(data.token);return data; };
  const register = async form => authService.register(form);
  const logout = async () => { try { await authService.logout(); } finally { clear(); localStorage.setItem('disasteraid:logout', Date.now().toString()); } };
  const updateProfile = async form => { const data=await authService.updateProfile(form);setUser(data.user);return data; };
  return <AuthContext.Provider value={{user,token,loading,isAuthenticated:!!user,isAdmin:user?.role==='admin',isVolunteer:user?.role==='volunteer',isCitizen:user?.role==='citizen',login,register,logout,updateProfile,refreshUser:async()=>{const d=await authService.getMe();setUser(d.user);return d;}}}>{children}</AuthContext.Provider>;
};
export const useAuth = () => { const context=useContext(AuthContext);if(!context)throw new Error('useAuth must be used within an AuthProvider');return context; };
