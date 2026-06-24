import { Suspense, useEffect, useState } from 'react';
import { NavigationContainer, DarkTheme, DefaultTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Archive, BookmarkCheck, Home, Search, Settings } from 'lucide-react-native';

import { DATABASE_NAME } from './src/database/db';
import { initializeDatabase } from './src/database/migrations';
import { RootStackParamList, TabParamList } from './src/navigation/types';
import { ContentsScreen } from './src/screens/ContentsScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { ImportScreen } from './src/screens/ImportScreen';
import { ManualQuestionScreen } from './src/screens/ManualQuestionScreen';
import { QuestionDetailScreen } from './src/screens/QuestionDetailScreen';
import { ReviewScreen } from './src/screens/ReviewScreen';
import { SearchScreen } from './src/screens/SearchScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { SplashScreen } from './src/screens/SplashScreen';
import { AppThemeProvider, useAppTheme } from './src/theme/ThemeContext';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

export default function App() {
  return (
    <SafeAreaProvider>
      <Suspense fallback={<SplashScreen />}>
        <SQLiteProvider databaseName={DATABASE_NAME} onInit={initializeDatabase} useSuspense>
          <AppThemeProvider>
            <RootNavigation />
          </AppThemeProvider>
        </SQLiteProvider>
      </Suspense>
    </SafeAreaProvider>
  );
}

function RootNavigation() {
  const { colors: themeColors, theme } = useAppTheme();
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timeout = setTimeout(() => setShowSplash(false), 850);
    return () => clearTimeout(timeout);
  }, []);

  if (showSplash) {
    return <SplashScreen />;
  }

  return (
    <>
      <StatusBar style={theme === 'light' ? 'dark' : 'light'} />
      <NavigationContainer
        theme={{
          ...(theme === 'light' ? DefaultTheme : DarkTheme),
          colors: {
            ...(theme === 'light' ? DefaultTheme.colors : DarkTheme.colors),
            background: themeColors.background,
            card: themeColors.background,
            border: themeColors.border,
            primary: themeColors.primary,
            text: themeColors.text,
          },
        }}
      >
        <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: themeColors.background } }}>
          <Stack.Screen name="MainTabs" component={MainTabs} />
          <Stack.Screen name="QuestionDetail" component={QuestionDetailScreen} />
          <Stack.Screen name="Import" component={ImportScreen} />
          <Stack.Screen name="ManualQuestion" component={ManualQuestionScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </>
  );
}

function MainTabs() {
  const { colors: themeColors } = useAppTheme();

  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: themeColors.text,
        tabBarInactiveTintColor: themeColors.muted2,
        tabBarStyle: {
          backgroundColor: themeColors.background2,
          borderTopColor: themeColors.border,
          height: 72,
          paddingTop: 8,
          paddingBottom: 10,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '800',
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          title: 'Início',
          tabBarIcon: ({ color, size }) => <Home color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="Search"
        component={SearchScreen}
        options={{
          title: 'Buscar',
          tabBarIcon: ({ focused }) => (
            <Search color={focused ? themeColors.white : themeColors.muted2} size={focused ? 27 : 23} />
          ),
          tabBarItemStyle: {
            borderRadius: 18,
            marginHorizontal: 4,
            backgroundColor: themeColors.primarySoft,
          },
        }}
      />
      <Tab.Screen
        name="Contents"
        component={ContentsScreen}
        options={{
          title: 'Conteúdos',
          tabBarIcon: ({ color, size }) => <Archive color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="Review"
        component={ReviewScreen}
        options={{
          title: 'Revisão',
          tabBarIcon: ({ color, size }) => <BookmarkCheck color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          title: 'Ajustes',
          tabBarIcon: ({ color, size }) => <Settings color={color} size={size} />,
        }}
      />
    </Tab.Navigator>
  );
}
