import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getSpendings, createSpending } from '../api/spending';
import { Spending, SpendingCreate } from '../api/types';

export const useSpendings = () => {
    return useQuery({
        queryKey: ['spendings'],
        queryFn: async () => {
            const response = await getSpendings();
            return response.data;
        },
    });
};

export const useCreateSpending = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data: SpendingCreate) => {
            const response = await createSpending(data);
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['spendings'] });
        },
    });
};
