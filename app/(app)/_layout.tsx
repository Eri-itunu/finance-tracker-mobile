import { Tabs } from 'expo-router';
import { Home, PieChart, Wallet, Settings } from 'lucide-react-native';
import { BlurView } from 'expo-blur';
import { StyleSheet } from 'react-native';

export default function AppLayout() {
    return (
        <Tabs
            screenOptions={{
                tabBarActiveTintColor: '#007AFF',
                tabBarShowLabel: false,
                tabBarItemStyle: {
                    justifyContent: 'center',
                    alignItems: 'center',
                    paddingTop: 0,
                },
                tabBarStyle: {
                    position: 'absolute',
                    bottom: 25,
                    left: 20,
                    right: 20,
                    elevation: 0,
                    borderTopWidth: 0,
                    backgroundColor: 'transparent',
                    height: 70,
                    borderRadius: 35,
                    overflow: 'hidden',
                },
                tabBarBackground: () => (
                    <BlurView
                        tint="regular"
                        intensity={80} // High intensity for "liquid" look
                        style={StyleSheet.absoluteFill}
                    />
                ),
            }}
        >
            <Tabs.Screen
                name="dashboard"
                options={{
                    title: 'Dashboard',
                    tabBarIcon: ({ color }) => <Home size={24} color={color} />,
                    headerShown: false,
                }}
            />
            <Tabs.Screen
                name="transactions"
                options={{
                    title: 'Transactions',
                    tabBarIcon: ({ color }) => <Wallet size={24} color={color} />,
                    headerShown: false,
                }}
            />
            <Tabs.Screen
                name="savings"
                options={{
                    title: 'Savings',
                    tabBarIcon: ({ color }) => <PieChart size={24} color={color} />,
                    headerShown: false,
                }}
            />
        </Tabs>
    );
}

const styles = StyleSheet.create({
    // Add any extra styles if needed
});
