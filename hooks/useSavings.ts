import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getSavingsGoals, createSavingsGoal, createContribution } from '../api/savings';
import { SavingsGoal, SavingsGoalCreate, SavingsContributionCreate } from '../api/types';

export const useSavingsGoals = () => {
    return useQuery({
        queryKey: ['savingsGoals'],
        queryFn: async () => {
            const response = await getSavingsGoals();
            return response.data;
        },
    });
};

export const useCreateSavingsGoal = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data: SavingsGoalCreate) => {
            const response = await createSavingsGoal(data);
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['savingsGoals'] });
        },
    });
};

export const useCreateSavingsContribution = (goalId: number) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data: SavingsContributionCreate) => {
            const response = await createContribution(goalId, data);
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['savingsGoals'] });
        },
    });
};
