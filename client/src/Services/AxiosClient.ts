import axios, { type InternalAxiosRequestConfig } from 'axios';

const isProduction = import.meta.env.PROD;

export const API_BASE_URL = isProduction
  ? import.meta.env.VITE_API_URL_PROD ||
    import.meta.env.VITE_API_URL ||
    'http://localhost:8080'
  : import.meta.env.VITE_API_URL_DEV ||
    import.meta.env.VITE_API_URL ||
    'http://localhost:8080';

let getTokenFn: () => string | null = () => null;

export const registerAuthTokenGetter = (getter: () => string | null): void => {
  getTokenFn = getter;
};

const attachBearerToken = (
  config: InternalAxiosRequestConfig
): InternalAxiosRequestConfig => {
  const token = getTokenFn();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
};

export const user = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const clientAdmin = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const client = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

user.interceptors.request.use(attachBearerToken);
clientAdmin.interceptors.request.use(attachBearerToken);
