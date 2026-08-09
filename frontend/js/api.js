const API_BASE_URL = "https://inventory-management-dashboard-p361.onrender.com";

async function apiRequest(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const token = localStorage.getItem("access_token");

    const headers = {
        "Content-Type": "application/json",
        ...options.headers,
    };

    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(url, {
        ...options,
        headers,
    });

    if (response.status === 401) {
        const refreshed = await tryRefreshToken();

        if (refreshed) {
            return apiRequest(endpoint, options);
        }

        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        window.location.href = "login.html";
        return null;
    }

    let data = null;
    try {
        data = await response.json();
    } catch (e) {
        data = null;
    }

    if (!response.ok) {
        let message = "Something went wrong";

        if (data?.detail) {
            if (typeof data.detail === "string") {
                message = data.detail;
            } else if (Array.isArray(data.detail)) {
                message = data.detail.map(err => err.msg).join(", ");
            }
        }

        throw new Error(message);
    }

    return data;
}

async function tryRefreshToken() {
    const refreshToken = localStorage.getItem("refresh_token");

    if (!refreshToken) {
        return false;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ refresh_token: refreshToken }),
        });

        if (!response.ok) {
            return false;
        }

        const data = await response.json();

        localStorage.setItem("access_token", data.access_token);
        localStorage.setItem("refresh_token", data.refresh_token);

        return true;

    } catch (error) {
        return false;
    }
}

const api = {
    get: (endpoint) => apiRequest(endpoint, { method: "GET" }),

    post: (endpoint, body) =>
        apiRequest(endpoint, {
            method: "POST",
            body: JSON.stringify(body),
        }),

    put: (endpoint, body) =>
        apiRequest(endpoint, {
            method: "PUT",
            body: JSON.stringify(body),
        }),

    patch: (endpoint, body) =>
        apiRequest(endpoint, {
            method: "PATCH",
            body: JSON.stringify(body),
        }),

    delete: (endpoint) => apiRequest(endpoint, { method: "DELETE" }),
};