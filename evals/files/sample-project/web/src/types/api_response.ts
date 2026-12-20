export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export interface ApiFailure {
  success: false;
  message: string;
  code: string;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;

export function unwrap<T>(response: ApiResponse<T>): T {
  if (!response.success) throw new Error(response.message);
  return response.data;
}
