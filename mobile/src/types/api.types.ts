
export interface ApiResponse<T> {
    success: boolean;
    message?: string;
    data: T;
}

export interface ApiListResponse<T> {
    success: boolean;
    total: number;
    data: T[];
}

export interface Pagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export interface PaginatedResponse<T> {
    success: boolean;
    pagination: Pagination;
    data: T[];
}

export interface ApiError {
    success: false;
    message: string;
}
