import api from '../services/api';
import { Category, CategoryCreate, StandardResponse } from './types';

export const getCategories = async (): Promise<StandardResponse<Category[]>> => {
    const response = await api.get<StandardResponse<Category[]>>('/categories/');
    return response.data;
};

export const createCategory = async (data: CategoryCreate): Promise<StandardResponse<Category>> => {
    const response = await api.post<StandardResponse<Category>>('/categories/', data);
    return response.data;
};
