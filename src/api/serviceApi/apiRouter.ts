export const API_URL = import.meta.env.PROD
  ? import.meta.env.VITE_HR_API_PROD
  : import.meta.env.VITE_HR_API_DEV;
