import { withLayoutContext } from 'expo-router';
import { createNativeBottomTabNavigator } from '@bottom-tabs/react-navigation';

const { Navigator } = createNativeBottomTabNavigator();

export const NativeTabs = withLayoutContext(Navigator);
