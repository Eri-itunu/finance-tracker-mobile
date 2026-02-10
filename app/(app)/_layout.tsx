import React from 'react';
import { Platform } from 'react-native';
import { NativeTabs } from '../../components/native-tabs';

export default function AppLayout() {
    return (
        <NativeTabs
            translucent={true}
            sidebarAdaptable={true}
            hapticFeedbackEnabled={true}
            tabBarActiveTintColor="#1A202C"
            tabBarInactiveTintColor="#94A3B8"
            labeled={true}
        >
            <NativeTabs.Screen
                name="dashboard"
                options={{
                    title: 'Home',
                    tabBarIcon: ({ focused }: { focused: boolean }) =>
                        Platform.OS === 'ios'
                            ? { sfSymbol: focused ? 'house.fill' : 'house' }
                            : require('../../assets/adaptive-icon.png'), // Placeholder for Android
                }}
            />

            <NativeTabs.Screen
                name="transactions"
                options={{
                    title: 'Activity',
                    tabBarIcon: ({ focused }: { focused: boolean }) =>
                        Platform.OS === 'ios'
                            ? { sfSymbol: 'chart.xyaxis.line' }
                            : require('../../assets/adaptive-icon.png'),
                }}
            />

            <NativeTabs.Screen
                name="spending"
                options={{
                    title: 'Add',
                    tabBarIcon: ({ focused }: { focused: boolean }) =>
                        Platform.OS === 'ios'
                            ? { sfSymbol: focused ? 'plus.circle.fill' : 'plus.circle' }
                            : require('../../assets/adaptive-icon.png'),
                }}
            />

            <NativeTabs.Screen
                name="savings"
                options={{
                    title: 'Savings',
                    tabBarIcon: ({ focused }: { focused: boolean }) =>
                        Platform.OS === 'ios'
                            ? { sfSymbol: focused ? 'chart.pie.fill' : 'chart.pie' }
                            : require('../../assets/adaptive-icon.png'),
                }}
            />
        </NativeTabs>
    );
}