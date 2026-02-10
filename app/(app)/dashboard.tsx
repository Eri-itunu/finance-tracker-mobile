import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions, RefreshControl } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { useAuthStore } from '../../store/useAuthStore';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { FolderUp, FolderDown, Eye, EyeOff, TrendingUp, Plus, CreditCard, DollarSign, ArrowUpRight, ArrowDownRight, Wallet, PiggyBank } from 'lucide-react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useIncomes } from '../../hooks/useIncomes';
import { useSpendings } from '../../hooks/useSpendings';
import { useSavingsGoals } from '../../hooks/useSavings';
import { Facehash } from "facehash";

const { width } = Dimensions.get('window');

interface Transaction {
    id: string | number;
    type: 'income' | 'spending' | 'savings';
    amount: number;
    date: string;
    description: string;
}

export default function Dashboard() {
    const { signOut } = useAuth();
    const user = useAuthStore(state => state.user);

    const router = useRouter();
    const [balanceVisible, setBalanceVisible] = useState(true);

    const { data: incomeData, isLoading: incomeLoading, refetch: refetchIncome } = useIncomes();
    const { data: spendingData, isLoading: spendingLoading, refetch: refetchSpending } = useSpendings();
    const { data: savingsData, isLoading: savingsLoading, refetch: refetchSavings } = useSavingsGoals();

    const onRefresh = React.useCallback(async () => {
        await Promise.all([refetchIncome(), refetchSpending(), refetchSavings()]);
    }, [refetchIncome, refetchSpending, refetchSavings]);

    const dashboardData = React.useMemo(() => {
        let totalIncome = 0;
        let totalSpending = 0;
        let mergedTransactions: Transaction[] = [];

        if (incomeData) {
            totalIncome = incomeData.reduce((sum, item) => sum + item.amount, 0);
            const incomeTxs = incomeData.map(item => ({
                id: `inc-${item.id}`,
                type: 'income' as const,
                amount: item.amount,
                date: item.date || new Date().toISOString(),
                description: item.source || 'Income'
            }));
            mergedTransactions = [...mergedTransactions, ...incomeTxs];
        }

        if (spendingData) {
            const activeSpendings = spendingData.filter(s => !s.is_deleted);
            totalSpending = activeSpendings.reduce((sum, item) => sum + item.amount, 0);
            const spendingTxs = activeSpendings.map(item => ({
                id: `spd-${item.id}`,
                type: 'spending' as const,
                amount: item.amount,
                date: item.date || new Date().toISOString(),
                description: item.item_name || 'Expense'
            }));
            mergedTransactions = [...mergedTransactions, ...spendingTxs];
        }

        if (savingsData) {
            const savingsTxs = savingsData.flatMap(goal =>
                goal.savings_contributions.map(contribution => ({
                    id: `sav-${contribution.id}`,
                    type: 'savings' as const,
                    amount: contribution.amount,
                    date: contribution.date || new Date().toISOString(),
                    description: `Saved for ${goal.goal_name}`
                }))
            );
            mergedTransactions = [...mergedTransactions, ...savingsTxs];
        }

        mergedTransactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

        return {
            totalIncome,
            totalSpending,
            latestTransactions: mergedTransactions.slice(0, 10)
        };
    }, [incomeData, spendingData, savingsData]);

    const { totalIncome, totalSpending, latestTransactions } = dashboardData;
    const refreshing = incomeLoading || spendingLoading || savingsLoading;

    // Calculate total balance
    const totalBalance = totalIncome - totalSpending;
    const currency = user?.default_currency || 'USD';

    const getCurrencySymbol = (curr: string) => {
        const symbols: { [key: string]: string } = {
            'USD': '$',
            'EUR': '€',
            'GBP': '£',
            'NGN': '₦'
        };
        return symbols[curr] || '$';
    };

    const currencySymbol = getCurrencySymbol(currency);





    const renderTransactionIcon = (type: string) => {
        switch (type) {
            case 'income':
                return (
                    <View style={[styles.transactionIcon, { backgroundColor: '#E6FFFA' }]}>
                        <ArrowDownRight size={20} color="#38B2AC" />
                    </View>
                );
            case 'spending':
                return (
                    <View style={[styles.transactionIcon, { backgroundColor: '#FFF5F5' }]}>
                        <ArrowUpRight size={20} color="#E53E3E" />
                    </View>
                );
            case 'savings':
                return (
                    <View style={[styles.transactionIcon, { backgroundColor: '#EBF8FF' }]}>
                        <PiggyBank size={20} color="#3182CE" />
                    </View>
                );
            default:
                return (
                    <View style={[styles.transactionIcon, { backgroundColor: '#F7FAFC' }]}>
                        <DollarSign size={20} color="#718096" />
                    </View>
                );
        }
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <StatusBar style="dark" />
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#64CCC5" />}
            >
                {/* Header */}
                <View style={styles.header}>
                    <View style={styles.headerLeft}>
                        <View style={styles.avatar}>
                            <Text style={styles.avatarText}>
                                {user?.first_name?.charAt(0) || 'U'}{user?.last_name?.charAt(0) || ''}
                            </Text>
                        </View>
                        <Text style={styles.greetingText}>Hi, {user?.first_name || 'User'}! </Text>
                    </View>
                    <View style={styles.headerRight}>
                        <TouchableOpacity style={styles.iconButton}>
                            <TrendingUp size={20} color="#2D3748" />
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => signOut()} style={styles.iconButton}>
                            <CreditCard size={20} color="#2D3748" />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Balance Card */}
                <View style={styles.balanceCard}>
                    <LinearGradient
                        colors={['#F6E96B', '#F6E96B']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.balanceGradient}
                    >
                        <View style={styles.balanceHeader}>
                            <Text style={styles.currencyLabel}>Last 7 days</Text>
                            <TouchableOpacity onPress={() => setBalanceVisible(!balanceVisible)}>
                                {balanceVisible ? (
                                    <Eye size={24} color="#2D3748" />
                                ) : (
                                    <EyeOff size={24} color="#2D3748" />
                                )}
                            </TouchableOpacity>
                        </View>

                        

                        <Text style={styles.balanceAmount}>
                            {balanceVisible ? `${currencySymbol}${totalSpending.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '••••••'}
                        </Text>

                        
                    </LinearGradient>
                </View>

                {/* Latest Transactions */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Latest Transactions</Text>
                        <TouchableOpacity>
                            <Text style={styles.seeAllText}>See All</Text>
                        </TouchableOpacity>
                    </View>

                    {latestTransactions.length > 0 ? (
                        latestTransactions.map((tx, index) => (
                            <View key={tx.id} style={[styles.transactionCard, index !== latestTransactions.length - 1 && styles.transactionBorder]}>
                                <View style={styles.transactionLeft}>
                                    <View style={styles.transactionIconContainer}>
                                        {renderTransactionIcon(tx.type)}
                                    </View>
                                    <View>
                                        <Text style={styles.transactionName}>{tx.description}</Text>
                                        <Text style={styles.transactionTime}>
                                            {new Date(tx.date).toLocaleDateString()}
                                        </Text>
                                    </View>
                                </View>
                                <Text style={[
                                    styles.transactionAmount,
                                    { color: tx.type === 'income' ? '#38B2AC' : '#E53E3E' }
                                ]}>
                                    {tx.type === 'income' ? '+' : '-'}{currencySymbol}{tx.amount.toFixed(2)}
                                </Text>
                            </View>
                        ))
                    ) : (
                        <View style={styles.emptyState}>
                            <Text style={styles.noTransactionsText}>No recent transactions</Text>
                        </View>
                    )}
                </View>

                {/* Bottom Navigation Spacer */}
                <View style={styles.bottomSpacer} />
            </ScrollView>

            {/* Floating Action Button */}
            <TouchableOpacity
                style={styles.fab}
                onPress={() => router.push('/add-expense')}
                activeOpacity={0.8}
            >
                <Plus size={32} color="#FFF" />
            </TouchableOpacity>

        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#B6D7D5',
    },
    scrollContent: {
        padding: 20,
        paddingBottom: 100,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    avatar: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#2D5650',
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: '700',
    },
    greetingText: {
        fontSize: 20,
        fontWeight: '600',
        color: '#2D3748',
    },
    headerRight: {
        flexDirection: 'row',
        gap: 8,
    },
    iconButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    balanceCard: {
        marginBottom: 32,
        borderRadius: 32,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.1,
        shadowRadius: 16,
        elevation: 8,
    },
    balanceGradient: {
        padding: 24,
        paddingBottom: 20,
    },
    balanceHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    currencyLabel: {
        fontSize: 18,
        fontWeight: '700',
        color: '#2D3748',
    },
    exchangeRate: {
        fontSize: 11,
        color: '#64748B',
        marginBottom: 12,
    },
    balanceAmount: {
        fontSize: 48,
        fontWeight: '800',
        color: '#1A202C',
        marginBottom: 8,
    },
    balanceChange: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginBottom: 24,
    },
    balanceChangeText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#059669',
    },
    section: {
        marginBottom: 28,
        backgroundColor: '#FFF',
        borderRadius: 24,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#2D3748',
    },
    seeAllText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#64748B',
    },
    transactionCard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
    },
    transactionBorder: {
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    transactionLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    transactionIconContainer: {
        width: 40,
        height: 40,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
    },
    transactionIcon: {
        width: 40,
        height: 40,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
    },
    transactionName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#2D3748',
        marginBottom: 2,
    },
    transactionTime: {
        fontSize: 12,
        color: '#94A3B8',
    },
    transactionAmount: {
        fontSize: 16,
        fontWeight: '700',
    },
    emptyState: {
        padding: 20,
        alignItems: 'center',
    },
    noTransactionsText: {
        fontSize: 14,
        color: '#94A3B8',
        fontStyle: 'italic',
    },
    bottomSpacer: {
        height: 100, // Space for FAB
    },
    fab: {
        position: 'absolute',
        bottom: 120, // Adjusted to sit above tabs (assuming tabs are ~80-100 height)
        right: 20,
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: '#2D3748',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
        zIndex: 100,
    },
});