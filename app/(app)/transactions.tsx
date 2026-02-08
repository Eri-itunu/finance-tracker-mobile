import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function Transactions() {
    return (
        <View style={styles.container}>
            <Text style={styles.title}>Transactions</Text>
            <Text>List of income and spending will go here.</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 20,
    },
});
