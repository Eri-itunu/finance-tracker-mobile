import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Link } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function LandingPage() {
    return (
        <SafeAreaView style={styles.container}>
            <StatusBar style="light" />
            <View style={styles.content}>
                <View style={styles.header}>
                    <Text style={styles.title}>FinTrack</Text>
                    <Text style={styles.subtitle}>Master your money.</Text>
                </View>

                <View style={styles.buttonContainer}>
                    <Link href="/(auth)/login" asChild>
                        <TouchableOpacity style={styles.buttonPrimary}>
                            <Text style={styles.buttonTextPrimary}>Login</Text>
                        </TouchableOpacity>
                    </Link>

                    <Link href="/(auth)/signup" asChild>
                        <TouchableOpacity style={styles.buttonSecondary}>
                            <Text style={styles.buttonTextSecondary}>Create Account</Text>
                        </TouchableOpacity>
                    </Link>
                </View>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#007AFF', // Blue Theme
    },
    content: {
        flex: 1,
        justifyContent: 'space-between',
        padding: 24,
        paddingBottom: 48,
    },
    header: {
        marginTop: 60,
        alignItems: 'center',
    },
    title: {
        fontSize: 48,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 18,
        color: 'rgba(255, 255, 255, 0.8)',
    },
    buttonContainer: {
        width: '100%',
        gap: 16,
    },
    buttonPrimary: {
        backgroundColor: '#fff',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    buttonTextPrimary: {
        color: '#007AFF',
        fontSize: 18,
        fontWeight: 'bold',
    },
    buttonSecondary: {
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.5)',
    },
    buttonTextSecondary: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '600',
    },
});
