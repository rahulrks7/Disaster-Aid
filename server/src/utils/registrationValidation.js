const NAME_PATTERN = /^[\p{L}\p{M}]+(?:[ '\-][\p{L}\p{M}]+)*$/u;
const ADDRESS_PATTERN = /[\p{L}\p{N}]/u;
const SUPPORTED_SKILLS = [
  'First Aid', 'Search & Rescue', 'Medical Assistance', 'Driving / Logistics',
  'Food Distribution', 'Firefighting Support', 'Water Rescue', 'Counselling',
];

const cleanText = (value) => (typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : '');

const normalizePhone = (value) => {
  const raw = cleanText(value).replace(/[\s().-]/g, '');
  if (/^[6-9]\d{9}$/.test(raw)) return `+91${raw}`; // Indian default for a local 10-digit entry
  return raw;
};

const validateRegistration = (body = {}) => {
  const errors = {};
  const allowedFields = new Set(['name', 'email', 'password', 'role', 'phone', 'address', 'skills', 'experienceYears', 'generalLocation']);
  if (!body || typeof body !== 'object' || Array.isArray(body) || Object.keys(body).some((key) => !allowedFields.has(key))) {
    return { errors: { request: 'Registration request contains unsupported fields.' }, normalized: {} };
  }
  const name = cleanText(body.name);
  const email = cleanText(body.email).toLowerCase();
  const phone = normalizePhone(body.phone);
  const address = cleanText(body.address);
  const password = typeof body.password === 'string' ? body.password : '';
  const role = body.role === 'volunteer' ? 'volunteer' : body.role === 'citizen' || !body.role ? 'citizen' : null;

  if (!name || name.length < 2 || name.length > 60 || !NAME_PATTERN.test(name)) {
    errors.name = 'Please enter a valid full name. Numbers are not allowed.';
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Please provide a valid email address.';
  if (!phone || !/^\+[1-9]\d{7,14}$/.test(phone)) errors.phone = 'Please enter a valid mobile number.';
  if (!address || address.length < 2 || address.length > 120 || !ADDRESS_PATTERN.test(address)) {
    errors.address = 'Please enter a valid city or residential area.';
  }
  if (password.length < 8 || password.length > 128 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password) || !/[^A-Za-z0-9\s]/.test(password) || !password.trim()) {
    errors.password = 'Password must be 8–128 characters and include uppercase, lowercase, number, and special character.';
  }
  if (!role) errors.role = 'Invalid account role.';

  const normalized = { name, email, phone, address, password, role };
  if (role === 'volunteer') {
    const skills = Array.isArray(body.skills) ? [...new Set(body.skills)] : [];
    const experienceYears = Number(body.experienceYears);
    const generalLocation = cleanText(body.generalLocation || address);
    if (!skills.length || skills.some((skill) => !SUPPORTED_SKILLS.includes(skill))) errors.skills = 'Select one or more supported volunteer skills.';
    if (!Number.isInteger(experienceYears) || experienceYears < 0 || experienceYears > 60) errors.experienceYears = 'Experience must be a whole number between 0 and 60.';
    if (!generalLocation || generalLocation.length > 120 || !ADDRESS_PATTERN.test(generalLocation)) errors.generalLocation = 'Please enter a valid service location.';
    Object.assign(normalized, { skills, experienceYears, generalLocation });
  }
  return { errors, normalized };
};

module.exports = { validateRegistration, normalizePhone, cleanText, SUPPORTED_SKILLS, NAME_PATTERN };
