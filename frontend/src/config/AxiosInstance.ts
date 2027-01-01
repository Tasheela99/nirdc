import axios, { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from "axios";
import BASE_URL from "./ApiConfig";

const instance = axios.create({
    baseURL: BASE_URL,
    timeout: 120000, // Allow large file uploads
    withCredentials: true, // Browser automatically attaches HttpOnly auth cookie
    headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
    },
});

// Request interceptor
instance.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        if (config.data instanceof FormData) {
            delete config.headers["Content-Type"];
        }
        return config;
    },
    (error: AxiosError) => {
        return Promise.reject(error);
    }
);

// Response interceptor
instance.interceptors.response.use(
    (response: AxiosResponse) => {
        return response;
    },
    (error: AxiosError) => {
        const reqUrl = error.config?.url || "";
        const isAuthProbeOrLogin =
            reqUrl.includes('/users/sign-in') ||
            reqUrl.includes('/users/me') ||
            reqUrl.includes('/users/sign-out');

        if (error.response?.status === 401 && !isAuthProbeOrLogin) {
            // Clear any legacy localStorage auth keys if present
            localStorage.removeItem("token");
            localStorage.removeItem("userInfo");

            // Only redirect to /login if currently on a protected route (strip language prefix /en, /si, /ta)
            const rawPathname = window.location.pathname;
            const langMatch = rawPathname.match(/^\/(en|si|ta)(?=\/|$)/i);
            const activeLang = langMatch ? langMatch[1].toLowerCase() : "en";
            const pathname = rawPathname.replace(/^\/(en|si|ta)(?=\/|$)/i, "") || "/";
            const isProtectedRoute =
                pathname.startsWith('/admin') ||
                pathname.startsWith('/user') ||
                pathname.startsWith('/reviewer') ||
                pathname.startsWith('/director') ||
                pathname.startsWith('/proposal') ||
                pathname.startsWith('/applications') ||
                pathname.startsWith('/main-page');

            if (isProtectedRoute) {
                window.location.href = `/${activeLang}/login`;
            }
        }

        // Normalize 429 responses — ensure data is always an object with a message
        if (error.response?.status === 429) {
            const data = error.response.data;
            if (typeof data === 'string') {
                error.response.data = { status: false, message: data, label: 'RATE_LIMITED' };
            }
        }

        return Promise.reject(error);
    }
);

// Centralized API call function
export const callAPI = async <T>(
    method: "GET" | "POST" | "PUT" | "DELETE" | "PATCH",
    endpoint: string,
    params?: any,
    additionalHeaders?: Record<string, string>
): Promise<T> => {
    try {
        const response: AxiosResponse = await instance({
            method,
            url: endpoint,
            data: params,
            headers: {
                ...additionalHeaders,
            },
        });

        return response.data as T;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            throw error;
        }
        throw new Error("An unexpected error occurred. Please try again.");
    }
};

export default instance;
