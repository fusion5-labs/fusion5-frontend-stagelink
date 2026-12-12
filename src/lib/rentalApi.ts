export type ApiRequest = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: object;
  binary?: ArrayBuffer;
  query?: Record<string, string | number | boolean | undefined>;
  signal?: AbortSignal;
};

export class RentalApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'RentalApiError';
    this.status = status;
    this.code = code;
  }
}

export function apiObject(value: unknown): Record<string, unknown> {
  if (value && typeof value === 'object' && !Array.isArray(value)) return value as Record<string, unknown>;
  throw new RentalApiError(0, 'INVALID_API_RESPONSE', 'StageLink returned an unexpected response.');
}

export function isRentalApiError(issue: unknown): issue is RentalApiError {
  return issue instanceof Error && 'status' in issue && typeof issue.status === 'number'
    && 'code' in issue && typeof issue.code === 'string';
}
