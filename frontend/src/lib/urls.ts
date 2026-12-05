export type Environment = 'development' | 'production';

// Switch this variable to change environments manually
export const CURRENT_ENV: Environment = 'production';

export const API_URLS = {
  development: 'http://localhost:5000/api',
  production: 'https://scanbill.auitalent.com/api',
};

export const getBaseUrl = (): string => {
  // If a VITE_API_BASE_URL is provided in a .env file, it takes precedence
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL;
  }

  return API_URLS[CURRENT_ENV];
};
