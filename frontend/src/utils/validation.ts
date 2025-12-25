/**
 * Validation Utilities
 */

/**
 * Validate email format
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate password strength
 */
export const isValidPassword = (password: string): {
  isValid: boolean;
  message?: string;
} => {
  if (password.length < 8) {
    return { isValid: false, message: 'Password must be at least 8 characters' };
  }
  return { isValid: true };
};

/**
 * Validate phone number (basic)
 */
export const isValidPhone = (phone: string): boolean => {
  const phoneRegex = /^[\d\s\-\+\(\)]{10,}$/;
  return phoneRegex.test(phone);
};

/**
 * Check if string is empty or whitespace
 */
export const isEmpty = (value: string | null | undefined): boolean => {
  return !value || value.trim().length === 0;
};

/**
 * Validate required fields
 */
export const validateRequired = (
  fields: Record<string, string | undefined>
): { isValid: boolean; missingFields: string[] } => {
  const missingFields = Object.entries(fields)
    .filter(([_, value]) => isEmpty(value))
    .map(([key]) => key);

  return {
    isValid: missingFields.length === 0,
    missingFields,
  };
};

export default {
  isValidEmail,
  isValidPassword,
  isValidPhone,
  isEmpty,
  validateRequired,
};
