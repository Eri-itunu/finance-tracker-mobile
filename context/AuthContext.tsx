import React, { createContext, useContext, useEffect, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import api from '../services/api';
import { useRouter, useSegments } from 'expo-router';

interface AuthContextType {
    user: any;
    isLoading: boolean;
    signIn: (email: string, password: string) => Promise<void>;
    signUp: (email: string, password: string) => Promise<void>;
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
                    // We could call /users/me here
                    const response = await api.get('/users/me/');
                    setUser(response.data);
                }
            } catch (e) {
                console.log('Error loading user', e);
                await SecureStore.deleteItemAsync('token');
            } finally {
                setIsLoading(false);
            }
        };
        loadUser();
    }, []);

    useProtectedRoute(user);

    const signIn = async (email: string, password: string) => {
        // Note: We need to use FormData for OAuth2PasswordRequestForm
        const formData = new FormData();
        formData.append('username', email); // FastAPI OAuth2 expects 'username' (which is our email)
        formData.append('password', password);

        const response = await api.post('/token', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        console.log(response.data);
        const { access_token } = response.data;
        await SecureStore.setItemAsync('token', access_token);

        const userResponse = await api.get('/users/me/');
        setUser(userResponse.data);
    };

    const signUp = async (email: string, password: string) => {
        await api.post('/users/', { email, password });
        await signIn(email, password);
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
