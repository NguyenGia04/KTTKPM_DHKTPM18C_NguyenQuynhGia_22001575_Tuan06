import axios from 'axios';

const USER_SERVICE_URL = 'http://localhost:8081';
const FOOD_SERVICE_URL = 'http://localhost:8082';
const ORDER_SERVICE_URL = 'http://localhost:8083';
const PAYMENT_SERVICE_URL = 'http://localhost:8084';

export const userApi = axios.create({ baseURL: USER_SERVICE_URL });
export const foodApi = axios.create({ baseURL: FOOD_SERVICE_URL });
export const orderApi = axios.create({ baseURL: ORDER_SERVICE_URL });
export const paymentApi = axios.create({ baseURL: PAYMENT_SERVICE_URL });
