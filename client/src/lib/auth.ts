import { jwtDecode } from 'jwt-decode';

export interface TokenPayload {
  userId: string;
  exp: number;
}

export function getToken(): string | null {
  return localStorage.getItem('token');
}

export function setToken(token: string): void {
  localStorage.setItem('token', token);
}

export function removeToken(): void {
  localStorage.removeItem('token');
}

export function isTokenValid(token: string): boolean {
  try {
    const decoded = jwtDecode<TokenPayload>(token);
    return decoded.exp > Date.now() / 1000;
  } catch {
    return false;
  }
}

export function getUserIdFromToken(token: string): string | null {
  try {
    const decoded = jwtDecode<TokenPayload>(token);
    return decoded.userId;
  } catch {
    return null;
  }
}
