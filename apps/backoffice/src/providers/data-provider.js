import { TOKEN_KEY } from "./auth-provider";
const fetcher = async (url, options) => {
    // Don't set Content-Type if body is FormData - let browser set it automatically
    const isFormData = options?.body instanceof FormData;
    const headers = {
        ...options?.headers,
        Authorization: `Bearer ${localStorage.getItem(TOKEN_KEY)}`,
    };
    // Only set Content-Type for non-FormData requests
    if (!isFormData) {
        headers["Content-Type"] = "application/json";
    }
    const response = await fetch(`${import.meta.env.VITE_API_URL}${url}`, {
        ...options,
        credentials: "include",
        headers,
    });
    const data = await response.json().catch(() => ({}));
    if (response.status < 200 || response.status > 299) {
        throw {
            message: data.message || "An error occurred",
            statusCode: response.status,
        };
    }
    return data;
};
export const dataProvider = {
    getList: async ({ resource, pagination, sorters, filters, meta }) => {
        const params = new URLSearchParams();
        if (pagination) {
            params.append("page", ((pagination.current ?? 1) - 1).toString());
            params.append("limit", (pagination.pageSize ?? 10).toString());
        }
        if (sorters && sorters.length > 0) {
            params.append("sortBy", sorters.map((sorter) => sorter.field).join(","));
            params.append("sortOrder", sorters.map((sorter) => sorter.order).join(","));
        }
        if (filters && filters.length > 0) {
            filters.forEach((filter) => {
                if ("field" in filter) {
                    // Handle different operators
                    if (filter.operator === "eq") {
                        params.append(filter.field, filter.value);
                    }
                    else if (filter.operator === "contains" && filter.value) {
                        // For contains operator, pass the field directly with the value
                        params.append(filter.field, filter.value);
                    }
                }
            });
        }
        const data = await fetcher(`/${resource}?${params.toString()}`);
        return {
            data: data.data,
            total: data.total,
        };
    },
    getOne: async ({ resource, id }) => {
        const data = await fetcher(`/${resource}/${id}`);
        return {
            data,
        };
    },
    update: async ({ resource, id, variables }) => {
        const data = await fetcher(`/${resource}/${id}`, {
            method: "PATCH",
            body: JSON.stringify(variables),
        });
        return {
            data,
        };
    },
    create: async ({ resource, variables }) => {
        const data = await fetcher(`/${resource}`, {
            method: "POST",
            body: JSON.stringify(variables),
        });
        return {
            data,
        };
    },
    deleteOne: async ({ resource, id }) => {
        const data = await fetcher(`/${resource}/${id}`, {
            method: "DELETE",
        });
        return {
            data,
        };
    },
    getApiUrl: () => import.meta.env.VITE_API_URL,
    custom: async ({ url, method, payload, query, headers }) => {
        const options = {
            method: method.toUpperCase(),
            headers: new Headers(headers),
            body: payload instanceof FormData ? payload : JSON.stringify(payload),
        };
        const data = await fetcher(`${url}${query ? `?${new URLSearchParams(query).toString()}` : ""}`, options);
        return { data };
    },
};
