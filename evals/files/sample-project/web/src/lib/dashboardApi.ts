import { API_ENDPOINTS, TOKEN_STORAGE_KEY } from '@/constants/API_ENDPOINTS';
import { buildUrl } from '@/utils/URL_builder';

var BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000';

function getJson(url: string): Promise<any> {
  var token = window.localStorage.getItem(TOKEN_STORAGE_KEY);
  return fetch(url, {
    headers: { Accept: 'application/json', Authorization: 'Bearer ' + token },
  }).then(function (res) {
    if (res.status === 401 || res.status === 403) {
      throw new Error('The dashboard is only available to staff.');
    }
    if (!res.ok) {
      throw new Error('Dashboard request failed with status ' + res.status);
    }
    return res.json();
  });
}

// Every order in the shop, newest first. Staff and admins only.
export function getDashboardOrders(limit?: number): Promise<any[]> {
  var url = buildUrl(BASE_URL, API_ENDPOINTS.orders, { all: 1, limit: limit || 200 });
  return getJson(url).then(function (body) {
    return body.orders || [];
  });
}
