import api from '../services/api';
import { SavingsGoal, SavingsGoalCreate, SavingsContribution, SavingsContributionCreate, StandardResponse } from './types';

export const getSavingsGoals = async (): Promise<StandardResponse<SavingsGoal[]>> => {
    const response = await api.get<StandardResponse<SavingsGoal[]>>('/savings/');
    return response.data;
};

export const createSavingsGoal = async (data: SavingsGoalCreate): Promise<StandardResponse<SavingsGoal>> => {
    const response = await api.post<StandardResponse<SavingsGoal>>('/savings/', data);
    return response.data;
};

export const createContribution = async (goalId: number, data: SavingsContributionCreate): Promise<StandardResponse<SavingsContribution>> => {
    const response = await api.post<StandardResponse<SavingsContribution>>(`/savings/${goalId}/contributions/`, data);
    return response.data;
};
