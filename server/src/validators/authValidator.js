import { isEmail, isPhone, str } from './common.js';

export function validateSignup(body) {
  const data = {
    name: str(body.name, 120),
    email: str(body.email, 200).toLowerCase(),
    phone: str(body.phone, 30),
    password: typeof body.password === 'string' ? body.password : '',
    description: str(body.description, 2000),
  };
  const errors = {};
  if (data.name.length < 2) errors.name = 'Organization name is required';
  if (!isEmail(data.email)) errors.email = 'Enter a valid email address';
  if (!isPhone(data.phone)) errors.phone = 'Enter a valid phone number';
  if (data.password.length < 8) errors.password = 'Password must be at least 8 characters';
  else if (!/[A-Za-z]/.test(data.password) || !/\d/.test(data.password)) {
    errors.password = 'Password must contain letters and numbers';
  }
  return { data, errors };
}

export function validateLogin(body) {
  const data = {
    email: str(body.email, 200).toLowerCase(),
    password: typeof body.password === 'string' ? body.password : '',
  };
  const errors = {};
  if (!isEmail(data.email)) errors.email = 'Enter a valid email address';
  if (!data.password) errors.password = 'Password is required';
  return { data, errors };
}
