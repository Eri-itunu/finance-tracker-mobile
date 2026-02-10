import api from '../services/api';

import { AuthData, UserCreate, UserLogin, StandardResponse } from './types';

export const register = async (data: UserCreate): Promise<StandardResponse<AuthData>> => {
    const response = await api.post<StandardResponse<AuthData>>('/auth/register', data);
    return response.data;
};

export const login = async (data: UserLogin): Promise<StandardResponse<AuthData>> => {
    // backend expects "username" and "password" for OAuth2PasswordRequestForm usually, 
    // BUT our auth.py uses schemas.UserLogin which takes {email, password} body JSON.
    // Let's verify auth.py again.
    // @router.post("/login",response_model=schemas.AuthResponse)
    // def login(user: schemas.UserLogin, db: Session = Depends(get_db)):
    // So it expects JSON body with email, password. Correct.
    const response = await api.post<StandardResponse<AuthData>>('/auth/login', data);
    return response.data;
};
