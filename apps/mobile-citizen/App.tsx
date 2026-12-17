import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator, type NativeStackScreenProps } from '@react-navigation/native-stack';
import { NativeRoot, useAppearance } from '@urbanizago/app-ui/native';
import { CitizenApp } from '@urbanizago/app-ui/citizen';
type Routes = {
    Screen: {
        page: string;
    };
};
const Stack = createNativeStackNavigator<Routes>();
function Screen({ route, navigation }: NativeStackScreenProps<Routes, 'Screen'>) { return <CitizenApp page={route.params.page} onPage={page => navigation.push('Screen', { page })}/>; }
function AppNavigation() {
    const { scheme, colors } = useAppearance();
    const baseTheme = scheme === 'dark' ? DarkTheme : DefaultTheme;
    const theme = {
        ...baseTheme,
        colors: { ...baseTheme.colors, primary: colors.primary, background: colors.background,
            card: colors.surface, text: colors.text, border: colors.border, notification: colors.danger },
    };
    return <NavigationContainer theme={theme}><Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}><Stack.Screen name="Screen" component={Screen} initialParams={{ page: 'home' }}/></Stack.Navigator></NavigationContainer>;
}
export default function App() {
    return <NativeRoot role="CITIZEN"><AppNavigation/></NativeRoot>;
}
