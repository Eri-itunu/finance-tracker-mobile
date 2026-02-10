import api from '../services/api';
import { UserData, StandardResponse } from './types';

export const getProfile = async (): Promise<StandardResponse<UserData>> => {
    const response = await api.get<StandardResponse<UserData>>('/users/me/');
    return response.data;
};
