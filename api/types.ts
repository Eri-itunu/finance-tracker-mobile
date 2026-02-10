export interface StandardResponse<T> {
    success: boolean;
    data: T;
    message?: string;
}

export enum Currency {
    NGN = 'NGN',
    GBP = 'GBP',
    USD = 'USD',
    EUR = 'EUR',
}

// --- Auth & User Types ---

export interface UserCreate {
    email: string;
    first_name: string;
    last_name: string;
    default_currency: Currency;
    password: string;
}

export interface UserLogin {
    email: string;
    password: string;
}

export interface UserData {
    id: number;
    email: string;
    first_name?: string;
    last_name?: string;
    default_currency?: Currency;
    created_at: string; // ISO date string
}

export interface AuthData {
    user: UserData;
    access_token: string;
    token_type: string;
}

export interface AuthResponse {
    success: boolean;
    data: AuthData;
    message?: string;
}

export interface UserUpdateRequest {
    first_name?: string;
    last_name?: string;
    default_currency?: Currency;
}

// --- Category Types ---

export interface CategoryBase {
    category_name: string;
    is_deleted?: boolean;
}

export interface CategoryCreate extends CategoryBase { }

export interface Category extends CategoryBase {
    id: number;
    user_id: number;
}

// --- Income Types ---

export interface IncomeBase {
    amount: number;
    source: string;
    type?: string;
    date?: string; // ISO date string
}

export interface IncomeCreate extends IncomeBase { }

export interface Income extends IncomeBase {
    id: number;
    user_id: number;
}

// --- Spending Types ---

export interface SpendingBase {
    amount: number;
    notes?: string;
    item_name?: string;
    date?: string; // ISO date string
    category_id?: number;
    is_deleted?: boolean;
}

export interface SpendingCreate extends SpendingBase { }

export interface Spending extends SpendingBase {
    id: number;
    user_id: number;
}

// --- Savings Types ---

export interface SavingsContributionBase {
    amount: number;
    date?: string; // ISO date string
}

export interface SavingsContributionCreate extends SavingsContributionBase { }

export interface SavingsContribution extends SavingsContributionBase {
    id: number;
    goal_id: number;
    user_id?: number;
}

export interface SavingsGoalBase {
    goal_name: string;
    target_amount: number;
    deadline?: string; // ISO date string
}

export interface SavingsGoalCreate extends SavingsGoalBase { }

export interface SavingsGoal extends SavingsGoalBase {
    id: number;
    user_id: number;
    created_at: string; // ISO date string
    savings_contributions: SavingsContribution[];
}
