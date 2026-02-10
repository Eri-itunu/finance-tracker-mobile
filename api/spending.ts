import api from '../services/api';
import { Spending, SpendingCreate, StandardResponse } from './types';

export const getSpendings = async (): Promise<StandardResponse<Spending[]>> => {
    const response = await api.get<StandardResponse<Spending[]>>('/spending/');
    return response.data;
};

export const createSpending = async (data: SpendingCreate): Promise<StandardResponse<Spending>> => {
    const response = await api.post<StandardResponse<Spending>>('/spending/', data);
    return response.data;
};
