import api from '../services/api';
import { Income, IncomeCreate, StandardResponse } from './types';

export const getIncomes = async (): Promise<StandardResponse<Income[]>> => {
    const response = await api.get<StandardResponse<Income[]>>('/income/');
    return response.data;
};

export const createIncome = async (data: IncomeCreate): Promise<StandardResponse<Income>> => {
    const response = await api.post<StandardResponse<Income>>('/income/', data);
    return response.data;
};
