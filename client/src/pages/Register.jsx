import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/common/Button';
import { ShieldAlert, UserPlus, Mail, Lock, User, Phone, MapPin, HeartHandshake } from 'lucide-react';

const SKILLS = ['First Aid', 'Search & Rescue', 'Medical Assistance', 'Driving / Logistics', 'Food Distribution', 'Firefighting Support', 'Water Rescue', 'Counselling'];
const initialForm = { name: '', email: '', phone: '', address: '', password: '', confirmPassword: '', experienceYears: '0', generalLocation: '' };
const namePattern = /^[\p{L}\p{M}]+(?:[ '\-][\p{L}\p{M}]+)*$/u;
const clean = (value) => value.trim().replace(/\s+/g, ' ');
const normalizedPhone = (value) => {
  const phone = clean(value).replace(/[\s().-]/g, '');
  return /^[6-9]\d{9}$/.test(phone) ? `+91${phone}` : phone;
};

// Kept at module scope so React preserves the native input node and focus on each state update.
const FieldError = ({ error, field }) => error ? <p id={`${field}-error`} className="mt-1 text-xs text-red-400">{error}</p> : null;
const FormInput = ({ field, label, icon: Icon, value, error, onChange, onBlur, className, ...props }) => (
  <div>
    <label htmlFor={field} className="block text-xs font-semibold text-slate-300 mb-1">{label} *</label>
    <div className="relative">
      <Icon className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
      <input id={field} name={field} value={value} onChange={onChange} onBlur={onBlur} className={className} aria-invalid={Boolean(error)} aria-describedby={error ? `${field}-error` : undefined} {...props} />
    </div>
    <FieldError field={field} error={error} />
  </div>
);

export const Register = () => {
  const { register } = useAuth();
  const [role, setRole] = useState('citizen');
  const [formData, setFormData] = useState(initialForm);
  const [skills, setSkills] = useState([]);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [registrationSuccess, setRegistrationSuccess] = useState('');

  const validate = (values = formData, accountRole = role) => {
    const next = {};
    const name = clean(values.name);
    const address = clean(values.address);
    if (!name || name.length < 2 || name.length > 60 || !namePattern.test(name)) next.name = 'Please enter a valid full name. Numbers are not allowed.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean(values.email))) next.email = 'Please enter a valid email address.';
    if (!/^\+[1-9]\d{7,14}$/.test(normalizedPhone(values.phone))) next.phone = 'Please enter a valid mobile number.';
    if (!address || address.length < 2 || address.length > 120 || !/[\p{L}\p{N}]/u.test(address)) next.address = 'Please enter a valid city or residential area.';
    const password = values.password;
    if (password.length < 8 || password.length > 128 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password) || !/[^A-Za-z0-9\s]/.test(password) || !password.trim()) next.password = 'Use 8+ characters with uppercase, lowercase, number, and special character.';
    if (!values.confirmPassword) next.confirmPassword = 'Please confirm your password.';
    else if (values.confirmPassword !== password) next.confirmPassword = 'Passwords do not match.';
    if (accountRole === 'volunteer') {
      if (!skills.length) next.skills = 'Select at least one volunteer skill.';
      const years = Number(values.experienceYears);
      if (!Number.isInteger(years) || years < 0 || years > 60) next.experienceYears = 'Experience must be a whole number between 0 and 60.';
      const location = clean(values.generalLocation || values.address);
      if (!location || location.length > 120 || !/[\p{L}\p{N}]/u.test(location)) next.generalLocation = 'Please enter a valid service location.';
    }
    return next;
  };
  const updateErrors = (values, field) => {
    const all = validate(values);
    setErrors((current) => ({ ...current, [field]: all[field], ...(field === 'password' ? { confirmPassword: all.confirmPassword } : {}) }));
  };
  const handleChange = (event) => {
    const { name, value } = event.target;
    const values = { ...formData, [name]: value };
    setFormData(values);
    if (submitted || errors[name]) updateErrors(values, name);
  };
  const handleBlur = (event) => updateErrors(formData, event.target.name);
  const toggleSkill = (skill) => {
    const next = skills.includes(skill) ? skills.filter((item) => item !== skill) : [...skills, skill];
    setSkills(next);
    if (submitted || errors.skills) setErrors((current) => ({ ...current, skills: next.length ? undefined : 'Select at least one volunteer skill.' }));
  };
  const switchRole = (nextRole) => { setRole(nextRole); setErrors({}); setFormError(''); };
  const handleSubmit = async (event) => {
    event.preventDefault(); setSubmitted(true); setFormError(''); setRegistrationSuccess('');
    const nextErrors = validate(); setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setLoading(true);
    try {
      const payload = { name: clean(formData.name), email: clean(formData.email).toLowerCase(), phone: normalizedPhone(formData.phone), address: clean(formData.address), password: formData.password, role };
      if (role === 'volunteer') Object.assign(payload, { skills, experienceYears: Number(formData.experienceYears), generalLocation: clean(formData.generalLocation || formData.address) });
      const response = await register(payload);
      setRegistrationSuccess(response.message || 'Registration successful. You can now sign in.');
    } catch (err) {
      if (err.response?.data?.errors) setErrors((current) => ({ ...current, ...err.response.data.errors }));
      setFormError(err.response?.data?.message || 'Registration failed. Please review the form and try again.');
      setFormData((current) => ({ ...current, password: '', confirmPassword: '' }));
    } finally { setLoading(false); }
  };
  const inputClass = (field) => `w-full pl-9 pr-3 py-2 bg-slate-900 border rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500/30 ${errors[field] ? 'border-red-500' : 'border-slate-700 focus:border-red-500'}`;
  const labelled = (field) => ({ 'aria-invalid': Boolean(errors[field]), 'aria-describedby': errors[field] ? `${field}-error` : undefined, onBlur: handleBlur });

  if (registrationSuccess) return <div className="min-h-[calc(100vh-12rem)] flex items-center justify-center px-4 py-12"><div className="max-w-md w-full glass-card p-7 rounded-2xl border border-slate-800 text-center"><div className="inline-flex p-3 rounded-2xl bg-emerald-600/20 text-emerald-400 mb-4"><UserPlus className="w-8 h-8" /></div><h1 className="text-2xl font-bold text-white">Registration Complete</h1><p className="mt-3 text-sm text-slate-400">{registrationSuccess}</p><Link to="/login" className="inline-flex mt-6 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-sm font-semibold text-white">Go to Sign In</Link></div></div>;
  return <div className="min-h-[calc(100vh-12rem)] flex items-center justify-center px-4 py-12"><div className="max-w-xl w-full space-y-6">
    <div className="text-center space-y-2"><div className="inline-flex p-3 rounded-2xl bg-red-600/20 border border-red-500/30 text-red-400 mb-2"><UserPlus className="w-8 h-8" /></div><h2 className="text-2xl sm:text-3xl font-bold text-white font-display">Create DisasterAid Account</h2><p className="text-xs sm:text-sm text-slate-400">Join the community emergency coordination and relief network.</p></div>
    <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-900/90 rounded-2xl border border-slate-800"><button type="button" onClick={() => switchRole('citizen')} className={`py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 ${role === 'citizen' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}><User className="w-4 h-4" />Citizen Account</button><button type="button" onClick={() => switchRole('volunteer')} className={`py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 ${role === 'volunteer' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}><HeartHandshake className="w-4 h-4" />Volunteer Responder</button></div>
    <div className="glass-card p-6 sm:p-8 rounded-2xl border border-slate-800 shadow-2xl">{formError && <div role="alert" className="mb-4 p-3 rounded-xl bg-red-950/80 border border-red-500/50 text-red-200 text-xs flex gap-2"><ShieldAlert className="w-4 h-4 text-red-400 shrink-0" />{formError}</div>}<form noValidate onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4"><FormInput field="name" label="Full Name" icon={User} value={formData.name} error={errors.name} onChange={handleChange} onBlur={handleBlur} className={inputClass('name')} type="text" placeholder="Rahul Sharma" autoComplete="name" /><FormInput field="email" label="Email Address" icon={Mail} value={formData.email} error={errors.email} onChange={handleChange} onBlur={handleBlur} className={inputClass('email')} type="email" placeholder="rahul@example.com" autoComplete="email" /></div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4"><FormInput field="phone" label="Mobile Number" icon={Phone} value={formData.phone} error={errors.phone} onChange={handleChange} onBlur={handleBlur} className={inputClass('phone')} type="tel" inputMode="tel" placeholder="+91 98765 43210" autoComplete="tel" /><FormInput field="address" label="City / Residential Area" icon={MapPin} value={formData.address} error={errors.address} onChange={handleChange} onBlur={handleBlur} className={inputClass('address')} type="text" placeholder="Sector 4, North District" autoComplete="address-level2" /></div>
      {role === 'volunteer' && <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3"><label className="block text-xs font-bold text-emerald-400">Volunteer Skills & Capabilities *</label><div className="grid grid-cols-2 sm:grid-cols-3 gap-2">{SKILLS.map((skill) => <button key={skill} type="button" onClick={() => toggleSkill(skill)} className={`p-2 rounded-lg text-xs font-medium border text-left ${skills.includes(skill) ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' : 'bg-slate-800/60 text-slate-400 border-slate-700'}`}>{skills.includes(skill) ? '✓ ' : '+ '}{skill}</button>)}</div><FieldError field="skills" error={errors.skills} /><div className="grid grid-cols-1 sm:grid-cols-2 gap-4"><div><label htmlFor="generalLocation" className="block text-xs font-semibold text-slate-300 mb-1">Service Location</label><input id="generalLocation" type="text" name="generalLocation" value={formData.generalLocation} onChange={handleChange} className={`w-full px-3 py-2 bg-slate-900 border rounded-xl text-sm text-white ${errors.generalLocation ? 'border-red-500' : 'border-slate-700'}`} placeholder="Defaults to residential area" {...labelled('generalLocation')} /><FieldError field="generalLocation" error={errors.generalLocation} /></div><div><label htmlFor="experienceYears" className="block text-xs font-semibold text-slate-300 mb-1">Years of Field Experience *</label><input id="experienceYears" type="number" min="0" max="60" step="1" name="experienceYears" value={formData.experienceYears} onChange={handleChange} className={`w-full px-3 py-2 bg-slate-900 border rounded-xl text-sm text-white ${errors.experienceYears ? 'border-red-500' : 'border-slate-700'}`} {...labelled('experienceYears')} /><FieldError field="experienceYears" error={errors.experienceYears} /></div></div></div>}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4"><FormInput field="password" label="Password" icon={Lock} value={formData.password} error={errors.password} onChange={handleChange} onBlur={handleBlur} className={inputClass('password')} type="password" autoComplete="new-password" /><FormInput field="confirmPassword" label="Confirm Password" icon={Lock} value={formData.confirmPassword} error={errors.confirmPassword} onChange={handleChange} onBlur={handleBlur} className={inputClass('confirmPassword')} type="password" autoComplete="new-password" /></div><p className="text-[11px] text-slate-400">Use 8–128 characters, including uppercase, lowercase, a number, and a special character.</p><Button type="submit" variant={role === 'volunteer' ? 'success' : 'blue'} loading={loading} disabled={loading} className="w-full mt-2" icon={UserPlus}>Complete Registration</Button>
    </form><div className="mt-6 pt-5 border-t border-slate-800 text-center text-xs text-slate-400">Already registered? <Link to="/login" className="text-red-400 hover:text-red-300 font-semibold">Sign In to Your Account</Link></div></div>
  </div></div>;
};
