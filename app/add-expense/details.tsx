import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, TextInput, ScrollView, Platform, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useAuthStore } from '../../store/useAuthStore';
import { useCategories } from '../../hooks/useCategories';
import { useCreateSpending } from '../../hooks/useSpendings';
import { Category } from '../../api/types';
import { Calendar, Check, X } from 'lucide-react-native';
import DateTimePicker from '@react-native-community/datetimepicker';

export default function AddExpenseDetails() {
    const router = useRouter();
    const { amount } = useLocalSearchParams();
    const user = useAuthStore(state => state.user);

    // React Query Hooks
    const { data: categories = [], isLoading: categoriesLoading } = useCategories();
    const { mutate: createExpense, isPending: isSubmitting } = useCreateSpending();

    // Form state
    const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
    const [date, setDate] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [description, setDescription] = useState(''); // item_name
    const [notes, setNotes] = useState('');

    const handleSubmit = () => {
        if (!selectedCategory || !amount || parseFloat(amount as string) <= 0) {
            alert("Please select a category and ensure amount is valid.");
            return;
        }

        const expenseData = {
            amount: parseFloat(amount as string),
            category_id: selectedCategory,
            date: date.toISOString(),
            item_name: description || 'Expense',
            notes: notes,
            is_deleted: false,
        };

        createExpense(expenseData, {
            onSuccess: () => {
                router.dismissAll();
                router.replace('/(app)/dashboard');
            },
            onError: (error) => {
                alert("Failed to save expense: " + error.message);
                console.error(error);
            }
        });
    };

    const onDateChange = (event: any, selectedDate?: Date) => {
        const currentDate = selectedDate || date;
        setShowDatePicker(Platform.OS === 'ios');
        setDate(currentDate);
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
                    <X size={24} color="#2D3748" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Expense Details</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>

                {/* Amount Summary */}
                <View style={styles.amountSummary}>
                    <Text style={styles.amountLabel}>Amount</Text>
                    <Text style={styles.amountValue}>
                        {user?.default_currency === 'NGN' ? '₦' : '$'}{parseFloat(amount as string).toFixed(2)}
                    </Text>
                </View>

                {/* Categories */}
                <Text style={styles.sectionTitle}>Category</Text>
                {categoriesLoading ? (
                    <ActivityIndicator size="small" color="#4ECDC4" />
                ) : (
                    <View style={styles.categoryGrid}>
                        {categories.map((cat) => (
                            <TouchableOpacity
                                key={cat.id}
                                style={[
                                    styles.categoryItem,
                                    selectedCategory === cat.id && styles.categorySelected
                                ]}
                                onPress={() => setSelectedCategory(cat.id)}
                            >
                                <Text style={[
                                    styles.categoryText,
                                    selectedCategory === cat.id && styles.categoryTextSelected
                                ]}>
                                    {cat.category_name}
                                </Text>
                                {selectedCategory === cat.id && (
                                    <View style={styles.checkIcon}>
                                        <Check size={12} color="#FFF" />
                                    </View>
                                )}
                            </TouchableOpacity>
                        ))}
                    </View>
                )}

                {/* Date Picker */}
                <Text style={styles.sectionTitle}>Date</Text>
                <TouchableOpacity onPress={() => setShowDatePicker(true)} style={styles.dateInput}>
                    <Calendar size={20} color="#718096" />
                    <Text style={styles.dateText}>{date.toLocaleDateString()}</Text>
                </TouchableOpacity>
                {showDatePicker && (
                    <DateTimePicker
                        testID="dateTimePicker"
                        value={date}
                        mode="date"
                        is24Hour={true}
                        display="default"
                        onChange={onDateChange}
                    />
                )}

                {/* Description */}
                <Text style={styles.sectionTitle}>What is it for?</Text>
                <TextInput
                    style={styles.input}
                    placeholder="e.g. Lunch with friends"
                    value={description}
                    onChangeText={setDescription}
                    placeholderTextColor="#A0AEC0"
                />

                {/* Notes */}
                <Text style={styles.sectionTitle}>Notes (Optional)</Text>
                <TextInput
                    style={[styles.input, styles.textArea]}
                    placeholder="Add details..."
                    value={notes}
                    onChangeText={setNotes}
                    multiline
                    numberOfLines={3}
                    placeholderTextColor="#A0AEC0"
                />

                <View style={{ height: 40 }} />
            </ScrollView>

            {/* Submit Button */}
            <View style={styles.footer}>
                <TouchableOpacity
                    style={[styles.submitButton, isSubmitting && styles.disabledButton]}
                    onPress={handleSubmit}
                    disabled={isSubmitting}
                >
                    {isSubmitting ? (
                        <ActivityIndicator color="#FFF" />
                    ) : (
                        <Text style={styles.submitText}>Save Expense</Text>
                    )}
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
        fontSize: 18,
        fontWeight: '600',
        color: '#2D3748',
    },
    scrollContent: {
        paddingHorizontal: 20,
    },
    amountSummary: {
        alignItems: 'center',
        marginBottom: 30,
        padding: 20,
        backgroundColor: '#FFF',
        borderRadius: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 1,
    },
    amountLabel: {
        fontSize: 14,
        color: '#718096',
        marginBottom: 4,
    },
    amountValue: {
        fontSize: 32,
        fontWeight: '700',
        color: '#2D3748',
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#4A5568',
        marginBottom: 12,
        marginTop: 10,
    },
    categoryGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
        marginBottom: 20,
    },
    categoryItem: {
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 20,
        backgroundColor: '#FFF',
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    categorySelected: {
        backgroundColor: '#4ECDC4',
        borderColor: '#4ECDC4',
    },
    categoryText: {
        fontSize: 14,
        color: '#4A5568',
        fontWeight: '500',
    },
    categoryTextSelected: {
        color: '#FFF',
    },
    checkIcon: {
        position: 'absolute',
        top: -4,
        right: -4,
        backgroundColor: '#38B2AC',
        borderRadius: 10,
        padding: 2,
    },
    dateInput: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFF',
        padding: 16,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        gap: 10,
        marginBottom: 20,
    },
    dateText: {
        fontSize: 16,
        color: '#2D3748',
    },
    input: {
        backgroundColor: '#FFF',
        padding: 16,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        fontSize: 16,
        color: '#2D3748',
        marginBottom: 20,
    },
    textArea: {
        height: 100,
        textAlignVertical: 'top',
    },
    footer: {
        padding: 20,
        borderTopWidth: 1,
        borderTopColor: '#E2E8F0',
        backgroundColor: '#FFF',
    },
    submitButton: {
        backgroundColor: '#2D3748',
        height: 56,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#2D3748',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    disabledButton: {
        backgroundColor: '#A0AEC0',
        shadowOpacity: 0,
    },
    submitText: {
        fontSize: 18,
        fontWeight: '700',
        color: '#FFF',
    },
});
