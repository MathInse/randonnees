let requestCount = 0;

export function countRequest() {
  requestCount = requestCount + 1;
}

export function resetRequestCount() {
  requestCount = 0;
}

export function getRequestCount() {
  return requestCount;
}