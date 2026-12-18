import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '15s', target: 500 },
    { duration: '30s', target: 2000 },
    { duration: '30s', target: 5000 },
    { duration: '15s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<500'],
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://127.0.0.1:5000';

export default function () {
  const r = Math.random();
  if (r < 0.45) {
    const res = http.get(`${BASE_URL}/api/products`);
    check(res, { 'products 200': (x) => x.status === 200 });
  } else if (r < 0.70) {
    const res = http.get(`${BASE_URL}/api/health`);
    check(res, { 'health 200': (x) => x.status === 200 });
  } else if (r < 0.90) {
    const res = http.get(`${BASE_URL}/api/orders/track/BC-000000`);
    check(res, { 'track ok': (x) => x.status === 200 || x.status === 404 });
  } else {
    const res = http.post(
      `${BASE_URL}/api/auth/login`,
      JSON.stringify({ email: 'loadtest@example.com', password: 'Password123!' }),
      { headers: { 'Content-Type': 'application/json' } },
    );
    check(res, { 'login handled': (x) => x.status === 200 || x.status === 401 });
  }
  sleep(0.1);
}
