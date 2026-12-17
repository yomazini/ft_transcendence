export type Role = "Admin" | "Analyst" | "Viewer";
export type TwoFactorChallenge = { two_factor_required: true; two_factor_token: string };

export interface User {
	id: string;
	org_id: string;
	email: string;
	is_2fa_enabled?: boolean;
	role: Role;
	created_at?: string;
}

export interface AuthResponse {
	access_token: string;
	token_type: string;
	user: User;
}

export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 128;
export const MAX_EMAIL_LENGTH = 254;
export const MAX_ORG_NAME_LENGTH = 50;
export const FORTY_TWO_LOGIN_URL = "/api/auth/42";
export const GOOGLE_LOGIN_URL = "/api/auth/google";


const TOKEN_KEY = "access_token";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function homePath(userId: string): string {
	return `/${userId}/new_job`;
}

export function isValidEmail(email: string): boolean {
	return EMAIL_PATTERN.test(email);
}

export function login( email: string, password: string): Promise<AuthResponse | TwoFactorChallenge> {
	return post<AuthResponse | TwoFactorChallenge>("/api/auth/login", { email, password });
}

export function verifyTwoFactor(two_factor_token: string, code: string): Promise<AuthResponse> {
	return post<AuthResponse>("/api/auth/2fa/verify", {two_factor_token, code});
}

export function recoverTwoFactor(two_factor_token: string, recovery_code: string): Promise<AuthResponse & { recovery_codes_remaining: number }> {
	return post<AuthResponse & { recovery_codes_remaining: number }>("/api/auth/2fa/recover", { two_factor_token, recovery_code });
}

export function register(
	email: string,
	password: string,
	org_name: string,
	org_description: string
): Promise<AuthResponse> 
{
	return post<AuthResponse>("/api/auth/signup", {
		email,
		password,
		org_name,
		org_description,
	});
}

export function completeFortyTwoSignup(
	signup_token: string,
	org_name: string,
	org_description: string,
	password: string,
): Promise<AuthResponse> {
	return post<AuthResponse>('/api/auth/42/complete', {
		signup_token,
		org_name,
		org_description: org_description,
		password,
	});
}

export function completeGoogleSignup(
	signup_token: string,
	org_name: string,
	org_description: string,
	password: string,
): Promise<AuthResponse> {
	return post<AuthResponse>('/api/auth/google/complete', {
		signup_token,
		org_name,
		org_description,
		password,
	});
}

export function acceptInvite( invite_token: string, password: string): Promise<AuthResponse> {
	return post<AuthResponse>("/api/auth/invite/accept", {
		invite_token,
		password,
	});
}

export function forgotPassword(email: string): Promise<{ message: string }> {
	return post<{ message: string }>("/api/auth/forgot-password", { email });
}

export function resetPassword(
	reset_token: string,
	new_password: string,
): Promise<{ message: string }> {
	return post<{ message: string }>("/api/auth/reset-password", {
		reset_token,
		new_password,
	})
}

async function post<T>(path: string, body: unknown): Promise<T> {
	let response: Response;

	try {
		response = await fetch(path, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(body),
		});
	} catch {
		throw new Error("Could not reach the server. Please try again.");
	}

	const data = await response.json().catch(() => null);
	if (!response.ok) {
		throw new Error(Array.isArray(data?.message) ? data.message.join(", ") : data?.message ?? "Something went wrong. Please try again.");
	}
	return data as T;
}

export function saveToken(token: string, remember: boolean): void {
	localStorage.removeItem(TOKEN_KEY);
	sessionStorage.removeItem(TOKEN_KEY);
	const storage = remember ? localStorage : sessionStorage;
	storage.setItem(TOKEN_KEY, token);
}

export function authHeaders(): Record<string, string> {
	const token = getToken();
	return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function getMe(): Promise<User> {
	const response = await fetch("/api/auth/me", { headers: authHeaders() });
	if (!response.ok) {
		throw Object.assign(new Error("Not logged in"), { status: response.status });
	}
	return (await response.json());
}

export function isAuthError(error: unknown): boolean {
	const status = (error as { status?: number } | null)?.status;
	return status === 401 || status === 403;
}

export async function logout(): Promise<void> {
	try {
		await fetch("/api/auth/logout", { method: "POST", headers: authHeaders() });
	} finally {
		clearToken();
	}
}

export async function changePassword(current_password: string, new_password: string): Promise<string> {
	const response = await fetch("/api/auth/change-password", {
		method: "POST",
		headers: { "Content-Type": "application/json", ...authHeaders() },
		body: JSON.stringify({ current_password, new_password }),
	});

	const data = await response.json().catch(() => null);
	if (!response.ok) {
		throw new Error(Array.isArray(data?.message) ? data.message.join(", ") : data?.message ?? "Could not change the password");
	}
	return data?.message ?? "Password changed.";
}

/** POST /auth/2fa/setup */
export async function setupTwoFactor():
Promise<{ qr_code: string, otpauth_url: string }> {
	const response = await fetch("/api/auth/2fa/setup", {
		method: "POST",
		headers: authHeaders(),
	});

	const data = await response.json().catch(() => null);
	if (!response.ok) {
		throw new Error(Array.isArray(data?.message) ? data.message.join(", "): data?.message ?? "Could not start 2FA setup");
	}
	return data;
}

/* POST /auth/2fa/enable {code} */
export async function enableTwoFactor(code: string):
Promise<{ enabled: boolean; recovery_codes: string[] }> {
	const response = await fetch("/api/auth/2fa/enable", {
		method: "POST",
		headers: { "Content-Type": "application/json", ...authHeaders() },
		body: JSON.stringify({ code }),
	});

	const data = await response.json().catch(() => null);
	if (!response.ok) {
		throw new Error(Array.isArray(data?.message) ? data.message.join(", "): data?.message ?? "Could not turn on 2FA");
	}
	return data;
}

/* POST /auth/2fa/enable {code} */
export async function disableTwoFactor(code: string):
Promise<{ enabled: boolean }> {
	const response = await fetch("/api/auth/2fa/disable", {
		method: "POST",
		headers: { "Content-Type": "application/json", ...authHeaders() },
		body: JSON.stringify({ code }),
	});

	const data = await response.json().catch(() => null);
	if (!response.ok) {
		throw new Error(Array.isArray(data?.message) ? data.message.join(", "): data?.message ?? "Could not turn off 2FA");
	}
	return data;
}

export async function regenerateRecoveryCodes(code: string):
Promise<{ recovery_codes: string[] }> {
	const response = await fetch("/api/auth/2fa/recovery-codes", {
		method: "POST",
		headers: { "Content-Type": "application/json", ...authHeaders() },
		body: JSON.stringify({ code }),
	});

	const data = await response.json().catch(() => null);
	if (!response.ok) {
		throw new Error(Array.isArray(data?.message) ? data.message.join(", "): data?.message ?? "Could not create new recovery codes");
	}
	return data;
}

export async function changeEmail(new_email: string, password: string): Promise<{ id: string; email: string }> {
	const response = await fetch("/api/auth/email", {
		method: "PATCH",
		headers: { "Content-Type": "application/json", ...authHeaders() },
		body: JSON.stringify({ new_email, password }),
	});

	const data = await response.json().catch(() => null);
	if (!response.ok) {
		throw new Error(Array.isArray(data?.message) ? data.message.join(", ") : data?.message ?? "Could not change the email");
	}
	return data;
}

export interface SecurityEvent {
	id: string;
	action: string;
	detail: string | null;
	created_at: string;
}

export async function getMyActivity(limit = 20): Promise<SecurityEvent[]> {
	const response = await fetch(`/api/auth/activity?limit=${limit}`, { headers: authHeaders() });
	const data = await response.json().catch(() => null);
	if (!response.ok) {
		throw new Error(data?.message ?? "Could not load your security activity");
	}
	return data as SecurityEvent[];
}

export async function exportMyData(): Promise<void> {
	const response = await fetch("/api/auth/gdpr/export", {
		method: "POST",
		headers: authHeaders(),
	});

	const data = await response.json().catch(() => null);

	if (!response.ok) {
		throw new Error(data?.message ?? "Could not export your data");
	}

	const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = `redditlens-my-data-${new Date().toISOString().slice(0, 10)}.json`;
	document.body.appendChild(link);
	link.click();
	link.remove();
	URL.revokeObjectURL(url);
}

export async function deleteMyData(password: string): Promise<void> {
	const response = await fetch("/api/auth/gdpr/delete", {
		method: "DELETE",
		headers: {  "Content-Type": "application/json" , ...authHeaders() },
		body: JSON.stringify({ password }),
	});

	if (!response.ok) {
		const data = await response.json().catch(() => null);
		throw new Error(Array.isArray(data?.message) ? data.message.join(", ") : data?.message ?? "Could not delete the account");
	}
	localStorage.removeItem(TOKEN_KEY);
	sessionStorage.removeItem(TOKEN_KEY);
}

export function getToken(): string | null {
	return localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(TOKEN_KEY);
}

export function clearToken(): void {
	localStorage.removeItem(TOKEN_KEY);
	sessionStorage.removeItem(TOKEN_KEY);
}

export function getTokenExp(): number | null {
	const token = getToken();
	if (!token) return null;
	try {
		const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
		const exp = JSON.parse(atob(payload)).exp;
		return typeof exp === "number" ? exp : null;
	} catch {
		return null;
	}
}




