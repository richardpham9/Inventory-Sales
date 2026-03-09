import axios from 'axios';

const API_MODE = import.meta.env.VITE_API_MODE || 'node';
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const client = axios.create({
  baseURL: BASE_URL,
  timeout: 15000
});

const normalizeGasResponse = (res) => {
  const payload = res.data;
  if (payload && payload.ok === false) {
    const err = new Error(payload.message || 'Request failed');
    err.response = { data: payload };
    throw err;
  }
  return payload.data ?? payload;
};

const requestData = async (method, url, { data, params } = {}) => {
  const m = method.toUpperCase();

  if (API_MODE === 'gas') {
    if (m === 'GET') {
      const res = await client.get(url, { params });
      return normalizeGasResponse(res);
    }

    const effectiveParams = { ...(params || {}) };
    if (m !== 'POST') effectiveParams.__method = m;

    const res = await client.post(
      url,
      data ? JSON.stringify(data) : '',
      {
        params: effectiveParams,
        headers: { 'Content-Type': 'text/plain;charset=utf-8' }
      }
    );
    return normalizeGasResponse(res);
  }

  const res = await client.request({ method: m, url, data, params });
  return res.data;
};

const wrap = async (promise) => ({ data: await promise });

export const productsApi = {
  list: (params) => wrap(requestData('GET', '/products', { params })),
  create: (payload) => wrap(requestData('POST', '/products', { data: payload })),
  update: (id, payload) => wrap(requestData('PUT', `/products/${id}`, { data: payload })),
  remove: (id) => wrap(requestData('DELETE', `/products/${id}`))
};

export const discountsApi = {
  list: (params) => wrap(requestData('GET', '/discounts', { params })),
  create: (payload) => wrap(requestData('POST', '/discounts', { data: payload })),
  update: (id, payload) => wrap(requestData('PUT', `/discounts/${id}`, { data: payload })),
  remove: (id) => wrap(requestData('DELETE', `/discounts/${id}`))
};

export const staffApi = {
  list: (params) => wrap(requestData('GET', '/staff', { params })),
  create: (payload) => wrap(requestData('POST', '/staff', { data: payload })),
  update: (id, payload) => wrap(requestData('PUT', `/staff/${id}`, { data: payload })),
  remove: (id) => wrap(requestData('DELETE', `/staff/${id}`))
};

export const customersApi = {
  list: (params) => wrap(requestData('GET', '/customers', { params })),
  create: (payload) => wrap(requestData('POST', '/customers', { data: payload })),
  update: (id, payload) => wrap(requestData('PUT', `/customers/${id}`, { data: payload })),
  remove: (id) => wrap(requestData('DELETE', `/customers/${id}`))
};

export const salesApi = {
  sell: (payload) => wrap(requestData('POST', '/sell', { data: payload }))
};

export const transactionsApi = {
  list: (params) => wrap(requestData('GET', '/transactions', { params })),
  remove: (id) => wrap(requestData('DELETE', `/transactions/${id}`)),
  clearAll: () => wrap(requestData('DELETE', '/transactions'))
};

export const dashboardApi = {
  get: () => wrap(requestData('GET', '/dashboard'))
};

export default client;
