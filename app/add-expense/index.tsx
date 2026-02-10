import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { Delete, ArrowLeft, ArrowRight, X } from 'lucide-react-native';
import { useAuthStore } from '../../store/useAuthStore';

const { width, height } = Dimensions.get('window');

export default function AddExpenseAmount() {
    const router = useRouter();
    const [amount, setAmount] = useState('0');
    const user = useAuthStore(state => state.user);
    const currency = user?.default_currency || 'USD';

    // Get currency symbol (duplicate helper, could be centralized)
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

    const handlePress = (val: string) => {
        if (amount === '0') {
            if (val === '.') {
                setAmount('0.');
            } else {
                setAmount(val);
            }
        } else {
            // Prevent multiple dots
            if (val === '.' && amount.includes('.')) return;
            // Limit decimal places to 2
            if (amount.includes('.') && amount.split('.')[1].length >= 2) return;

            setAmount(prev => prev + val);
        }
    };

    const handleDelete = () => {
        if (amount.length > 1) {
            setAmount(prev => prev.slice(0, -1));
        } else {
            setAmount('0');
        }
    };

    const handleContinue = () => {
        const numAmount = parseFloat(amount);
        if (numAmount > 0) {
            router.push({
                pathname: '/add-expense/details',
                params: { amount: amount }
            });
        }
    };

    const KeyButton = ({ value }: { value: string }) => (
        <TouchableOpacity
            style={styles.keyButton}
            onPress={() => handlePress(value)}
            activeOpacity={0.7}
        >
            <Text style={styles.keyText}>{value}</Text>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container}>
            {/* Header / Navigation */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
                    <X size={24} color="#2D3748" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Add Expense</Text>
                <View style={{ width: 24 }} />
            </View>

            {/* Display Area */}
            <View style={styles.displayContainer}>
                <Text style={styles.currencySymbol}>{currencySymbol}</Text>
                <Text style={styles.amountText}>{amount}</Text>
            </View>

            {/* Keypad */}
            <View style={styles.keypadContainer}>
                <View style={styles.keyRow}>
                    <KeyButton value="1" />
                    <KeyButton value="2" />
                    <KeyButton value="3" />
                </View>
                <View style={styles.keyRow}>
                    <KeyButton value="4" />
                    <KeyButton value="5" />
                    <KeyButton value="6" />
                </View>
                <View style={styles.keyRow}>
                    <KeyButton value="7" />
                    <KeyButton value="8" />
                    <KeyButton value="9" />
                </View>
                <View style={styles.keyRow}>
                    <KeyButton value="." />
                    <KeyButton value="0" />
                    <TouchableOpacity
                        style={styles.keyButton}
                        onPress={handleDelete}
                        onLongPress={() => setAmount('0')}
                        activeOpacity={0.7}
                    >
                        <Delete size={28} color="#2D3748" />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Continue Button */}
            <View style={styles.footer}>
                <TouchableOpacity
                    style={[styles.continueButton, parseFloat(amount) === 0 && styles.disabledButton]}
                    onPress={handleContinue}
                    disabled={parseFloat(amount) === 0}
                >
                    <Text style={styles.continueText}>Continue</Text>
                    <ArrowRight size={20} color="#FFF" />
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F7FAFC',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 10,
        paddingBottom: 20,
    },
    closeButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 20,
        backgroundColor: '#EDF2F7',
    },
    headerTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#2D3748',
    },
    displayContainer: {
        flex: 0.4,
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row',
    },
    currencySymbol: {
        fontSize: 40,
        fontWeight: '600',
        color: '#A0AEC0',
        marginRight: 8,
        marginTop: 12,
    },
    amountText: {
        fontSize: 64,
        fontWeight: '700',
        color: '#2D3748',
    },
    keypadContainer: {
        flex: 0.6,
        paddingHorizontal: 20,
        justifyContent: 'center',
    },
    keyRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 20,
    },
    keyButton: {
        width: width / 3 - 30,
        height: 70,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 35,
        backgroundColor: '#FFF',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    keyText: {
        fontSize: 28,
        fontWeight: '600',
        color: '#2D3748',
    },
    footer: {
        padding: 20,
        paddingBottom: 30, // Extra padding for SafeArea
    },
    continueButton: {
        backgroundColor: '#4ECDC4',
        height: 56,
        borderRadius: 28,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
        shadowColor: '#4ECDC4',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    disabledButton: {
        backgroundColor: '#CBD5E0',
        shadowOpacity: 0,
    },
    continueText: {
        fontSize: 18,
        fontWeight: '700',
        color: '#FFF',
    },
});
