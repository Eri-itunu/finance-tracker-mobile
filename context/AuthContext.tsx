import React, { createContext, useContext, useEffect, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import api from '../services/api';
import { useRouter, useSegments } from 'expo-router';
import { useAuthStore } from '../store/useAuthStore';

export interface userSignUp {
    email: string;
    password: string;
    first_name: string;
    last_name: string;
    default_currency: string;
}

export interface UserLogin {
    email: string;
    password: string;
}

interface AuthContextType {
    user: any;
    isLoading: boolean;
    signIn: (user: UserLogin) => Promise<void>;
    signUp: (user: userSignUp) => Promise<void>;
    signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

// This hook can be used to access the user info.
export function useAuth() {
    return useContext(AuthContext);
}

// This hook will protect the route access based on user authentication.
function useProtectedRoute(user: any) {
    const segments = useSegments();
    const router = useRouter();

    useEffect(() => {
        const inAuthGroup = segments[0] === '(auth)';
        const inAppGroup = segments[0] === '(app)';

        // Check if we are at the root (Landing Page)
        const isRoot = (segments as string[]).length === 0;

        if (
            // If the user is not signed in and the initial segment is not anything in the auth group and not root.
            !user &&
            !inAuthGroup &&
            !isRoot
        ) {
            // Redirect to the sign-in page.
            router.replace('/(auth)/login');
        } else if (user && (inAuthGroup || isRoot)) {
            // Redirect away from the sign-in page or landing page if logged in.
            router.replace('/(app)/dashboard');
        }
    }, [user, segments]);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<any | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadUser = async () => {
            try {
                const token = await SecureStore.getItemAsync('token');
                if (token) {
                    // Verify token and get user info
                    const response = await api.get('/users/me/');
                    if (response.data && response.data.data) {
                        const userData = response.data.data;
                        setUser(userData);
                        useAuthStore.getState().login(userData, token);
                    }
                }
            } catch (e) {
                console.log('Error loading user', e);
                await SecureStore.deleteItemAsync('token');
                useAuthStore.getState().logout();
            } finally {
                setIsLoading(false);
            }
        };
        loadUser();
    }, []);

    useProtectedRoute(user);

    const signIn = async (user: UserLogin) => {
        console.log(user)
        const response = await api.post('/login', user);
        const { access_token } = response.data.data;
        await SecureStore.setItemAsync('token', access_token);

        const userResponse = await api.get('/users/me/');
        if (userResponse.data && userResponse.data.data) {
            const userData = userResponse.data.data;
            console.log(userData)
            setUser(userData);
            useAuthStore.getState().login(userData, access_token);
        }
    };



    const signUp = async (user: userSignUp) => {
        try {
            const response = await api.post('/register', user);

            if (response.data.success) {
                const { access_token, user: userData } = response.data.data;
                await SecureStore.setItemAsync('token', access_token);
                // Optionally set API header here if not handled by interceptor
                // api.defaults.headers.common['Authorization'] = `Bearer ${access_token}`; 
                setUser(userData);
            } else {
                throw new Error(response.data.message || 'Registration failed');
            }
        } catch (error: any) {
            console.log('Registration error:', error);
            if (error.response?.data?.error?.message) {
                throw new Error(error.response.data.error.message);
            }
            // Fallback for other error structures
            const errorMessage = error.response?.data?.message || 'Something went wrong during registration';
            throw new Error(errorMessage);
        }
    };

    const signOut = async () => {
        await SecureStore.deleteItemAsync('token');
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                signIn,
                signOut,
                signUp,
                user,
                isLoading,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}
