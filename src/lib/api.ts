
import axios, {
  AxiosError,
  InternalAxiosRequestConfig,
} from "axios";

const baseURL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://e-comarce-web-6ls8.onrender.com/api/v1";

// Axios instance
export const api = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    Accept: "application/json",
  },
});

// Access token (memory only)
let accessToken: string | null = null;

let refreshing: Promise<string | null> | null = null;

// Set access token
export const setAccessToken = (token: string | null) => {
  accessToken = token;
};

// Request interceptor
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Attach access token
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    // FormData হলে browser-কে multipart boundary সেট করতে দাও
    if (
      typeof FormData !== "undefined" &&
      config.data instanceof FormData
    ) {
      delete config.headers["Content-Type"];
    } else if (config.data !== undefined) {
      config.headers.setContentType("application/json");
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,

  async (error: AxiosError) => {
    const original = error.config as
      | (InternalAxiosRequestConfig & { _retry?: boolean })
      | undefined;

    // Handle unauthorized response
    if (
      error.response?.status === 401 &&
      original &&
      !original._retry &&
      !original.url?.includes("/auth/refresh") &&
      !original.url?.includes("/auth/login") &&
      !original.url?.includes("/auth/register")
    ) {
      original._retry = true;

      try {
        // Prevent multiple simultaneous refresh requests
        refreshing ??= api
          .post("/auth/refresh")
          .then((response) => {
            const token =
              response.data?.data?.accessToken ?? null;

            setAccessToken(token);

            return token;
          })
          .catch(() => {
            setAccessToken(null);
            return null;
          })
          .finally(() => {
            refreshing = null;
          });

        const token = await refreshing;

        if (token) {
          original.headers.Authorization = `Bearer ${token}`;

          return api(original);
        }
      } catch {
        setAccessToken(null);
      }
    }

    return Promise.reject(error);
  }
);

// Extract API response data
export const unwrap = (response: any) => {
  return response?.data?.data ?? response?.data ?? response;
};

// Extract error message
export const errorMessage = (error: any) => {
  return (
    error?.response?.data?.message ||
    error?.message ||
    "Something went wrong"
  );
};
