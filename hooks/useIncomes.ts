import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getIncomes, createIncome } from '../api/income';
import { Income, IncomeCreate } from '../api/types';

export const useIncomes = () => {
    return useQuery({
        queryKey: ['incomes'],
        queryFn: async () => {
            const response = await getIncomes();
            return response.data;
        },
    });
};

export const useCreateIncome = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data: IncomeCreate) => {
            const response = await createIncome(data);
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['incomes'] });
        },
    });
};
