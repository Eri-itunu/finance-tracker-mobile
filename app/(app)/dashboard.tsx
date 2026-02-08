import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions, RefreshControl } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { LinearGradient } from 'expo-linear-gradient';
import { BarChart } from 'react-native-gifted-charts';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { FolderUp, FolderDown, LogOut, Wallet, CreditCard, PieChart } from 'lucide-react-native';

import { useFocusEffect } from 'expo-router';
import { getTotalIncome, getTotalSpending, getLatestSpending, getWeeklySpending } from '../../db/queries';

const { width } = Dimensions.get('window');

export default function Dashboard() {
    const { signOut, user } = useAuth();
    const [refreshing, setRefreshing] = useState(false);

    // State for dashboard data
    const [totalIncome, setTotalIncome] = useState(0);
    const [totalSpending, setTotalSpending] = useState(0);
    const [latestTx, setLatestTx] = useState<any>(null);
    const [weeklyData, setWeeklyData] = useState<any[]>([]);

    const fetchData = React.useCallback(async () => {
        if (!user) return;

        // Fetch from local DB
        // Note: For now we assume user.id matches local DB user_id or we use a single user approach locally?
        // In index.ts schema, tables have user_id. We should probably use user.id (from AuthContext) if it's numeric.
        // If AuthContext user comes from Supabase/API it might be string/UUID. 
        // For minimal viable product with local-first, let's assume we pass a numeric ID or 1 for now if user.id is string.
        // TODO: Ensure user.id is compatible. Based on models.py User is int ID. AuthContext user likely has standard fields.
        const userId = user.id ? Number(user.id) : 1;

        const income = getTotalIncome(userId);
        const spending = getTotalSpending(userId);
        const latest = getLatestSpending(userId);
        const weekly = getWeeklySpending(userId);

        setTotalIncome(income);
        setTotalSpending(spending);
        setLatestTx(latest);

        // Format weekly data for chart
        // Map row { day: 'YYYY-MM-DD', total: 123 } to { value: 123, label: 'Mon' }
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const formattedWeekly = weekly.map((w: any) => {
            const d = new Date(w.day);
            return {
                value: w.total,
                label: days[d.getDay()],
                frontColor: '#4ECDC4'
            };
        });
        // If empty, provide placeholder or empty list
        if (formattedWeekly.length === 0) {
            // Optional: fill with 0s for last 7 days so chart isn't empty
            const today = new Date();
            const placeholders = [];
            for (let i = 6; i >= 0; i--) {
                const d = new Date();
                d.setDate(today.getDate() - i);
                placeholders.push({ value: 0, label: days[d.getDay()], frontColor: '#4ECDC4' });
            }
            setWeeklyData(placeholders);
        } else {
            setWeeklyData(formattedWeekly);
        }
    }, [user]);

    useFocusEffect(
        React.useCallback(() => {
            fetchData();
        }, [fetchData])
    );

    const onRefresh = React.useCallback(async () => {
        setRefreshing(true);
        await fetchData();
        setRefreshing(false);
    }, [fetchData]);

    const totalBalance = totalIncome - totalSpending;


    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <StatusBar style="dark" />
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#007AFF" />}
            >
                {/* Header */}
                <View style={styles.header}>
                    <View>
                        <Text style={styles.greetingText}>Welcome back, </Text>
                        <Text style={styles.userName}>{user?.first_name || 'User'} {user?.last_name || 'User'}!</Text>
                    </View>
                    <TouchableOpacity onPress={signOut} style={styles.logoutButton}>
                        <LogOut size={24} color="#007AFF" />
                    </TouchableOpacity>
                </View>

                {/* Total Balance Card */}
                <LinearGradient
                    colors={['#007AFF', '#0055b3']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.card}
                >
                    <View style={styles.cardHeader}>
                        <Text style={styles.cardTitle}>Total Balance</Text>
                        <Wallet size={20} color="rgba(255,255,255,0.8)" />
                    </View>
                    <Text style={styles.balanceAmount}>${totalBalance.toFixed(2)}</Text>
                    <View style={styles.cardFooter}>
                        <View style={styles.cardFooterItem}>
                            <FolderUp size={16} color="#4ECDC4" />
                            <Text style={styles.cardFooterText}>Income: ${totalIncome.toFixed(2)}</Text>
                        </View>
                        <View style={styles.cardFooterItem}>
                            <FolderDown size={16} color="#FF6B6B" />
                            <Text style={styles.cardFooterText}>Expense: ${totalSpending.toFixed(2)}</Text>
                        </View>
                    </View>
                </LinearGradient>


                {/* Spending Chart */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Weekly Spending</Text>
                    <View style={styles.chartContainer}>
                        <BarChart
                            data={weeklyData}
                            barWidth={22}
                            noOfSections={3}
                            barBorderRadius={4}
                            frontColor="#007AFF"
                            yAxisThickness={0}
                            xAxisThickness={0}
                            hideRules
                            height={150}
                            width={width - 80}
                            isAnimated
                        />
                    </View>
                </View>

                {/* Recent Transactions (Latest Only for now as per updated requirements or just show latest if available) */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Recent Activity</Text>
                    {latestTx ? (
                        <View style={styles.transactionItem}>
                            <View style={styles.transactionLeft}>
                                <View style={[styles.transactionIcon, { backgroundColor: '#FFEBEE' }]}>
                                    <FolderDown size={20} color="#FF6B6B" />
                                </View>
                                <View>
                                    <Text style={styles.transactionTitle}>{latestTx.item_name || 'Expense'}</Text>
                                    <Text style={styles.transactionDate}>{new Date(latestTx.date).toLocaleDateString()}</Text>
                                </View>
                            </View>
                            <Text style={[styles.transactionAmount, { color: '#333' }]}>
                                -${latestTx.amount.toFixed(2)}
                            </Text>
                        </View>
                    ) : (
                        <Text style={{ color: '#888', fontStyle: 'italic' }}>No recent transactions</Text>
                    )}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F9FA',
    },
    scrollContent: {
        padding: 20,
        paddingBottom: 40,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
    },
    greetingText: {
        fontSize: 14,
        color: '#6c757d',
    },
    userName: {
        fontSize: 24,
        fontWeight: '700',
        color: '#212529',
    },
    logoutButton: {
        padding: 8,
        backgroundColor: '#E3F2FD',
        borderRadius: 12,
    },
    card: {
        borderRadius: 24,
        padding: 24,
        marginBottom: 32,
        shadowColor: '#007AFF',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 10,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    cardTitle: {
        color: 'rgba(255,255,255,0.8)',
        fontSize: 14,
        fontWeight: '500',
    },
    balanceAmount: {
        color: '#fff',
        fontSize: 36,
        fontWeight: '800',
        marginBottom: 24,
    },
    cardFooter: {
        flexDirection: 'row',
        gap: 16,
    },
    cardFooterItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: 'rgba(255,255,255,0.1)',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 12,
    },
    cardFooterText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '600',
    },
    actionsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 32,
    },
    actionButton: {
        alignItems: 'center',
        gap: 8,
    },
    iconContainer: {
        width: 56,
        height: 56,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    actionText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#495057',
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#212529',
        marginBottom: 16,
    },
    chartContainer: {
        backgroundColor: '#fff',
        padding: 16,
        borderRadius: 24,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    transactionItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#fff',
        padding: 16,
        borderRadius: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 1,
    },
    transactionLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    transactionIcon: {
        width: 40,
        height: 40,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    transactionTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#212529',
    },
    transactionDate: {
        fontSize: 12,
        color: '#868e96',
    },
    transactionAmount: {
        fontSize: 14,
        fontWeight: '700',
    },
});
