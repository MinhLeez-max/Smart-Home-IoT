
export type UserRole = 'ADMIN' | 'USER';

export interface User {
    UserId: number;
    FullName: string;
    Email: string;
    Phone: string | null;
    RoleName: UserRole;
    IsActive: boolean;
    CreatedAt: string;
    UpdatedAt?: string;
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface RegisterRequest {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
}

export interface LoginResponse {
    accessToken: string;
    tokenType: string;
    expiresIn: string;
    user: User;
}

export interface UpdateProfileRequest {
    fullName: string;
    phone?: string | null;
}

export interface ChangePasswordRequest {
    currentPassword: string;
    newPassword: string;
}
