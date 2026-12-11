import React from "react";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { AuthProvider, useAuth } from "./src/lib/auth";
import LoginScreen from "./src/screens/LoginScreen";
import HomeScreen from "./src/screens/HomeScreen";
import BrowseScreen from "./src/screens/BrowseScreen";
import MapScreen from "./src/screens/MapScreen";
import MachineScreen from "./src/screens/MachineScreen";
import BookingsScreen from "./src/screens/BookingsScreen";
import OwnerScreen from "./src/screens/OwnerScreen";
import AddMachineScreen from "./src/screens/AddMachineScreen";
import ProfileScreen from "./src/screens/ProfileScreen";
import { colors } from "./src/theme";

export type RootStackParamList = {
  Tabs: undefined;
  Machine: { id: number };
  AddMachine: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator();
const theme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: colors.bg, primary: colors.green, card: "#fff", text: colors.ink, border: colors.line } };

function Tabs() {
  const { user } = useAuth();
  return (
    <Tab.Navigator screenOptions={{ headerStyle:{backgroundColor:"#fff"}, headerTintColor:colors.ink, tabBarActiveTintColor: colors.green }}>
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Browse" component={BrowseScreen} />
      <Tab.Screen name="Map" component={MapScreen} />
      <Tab.Screen name="Bookings" component={BookingsScreen} />
      {user?.role === "OWNER" && <Tab.Screen name="Owner" component={OwnerScreen} />}
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

function Root() {
  const { user, loading } = useAuth();
  if (loading) return null;
  return (
    <Stack.Navigator screenOptions={{ headerStyle:{backgroundColor:"#fff"}, headerTintColor:colors.ink }}>
      {user ? (
        <>
          <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown:false }} />
          <Stack.Screen name="Machine" component={MachineScreen} options={{ title:"Machine details" }} />
          <Stack.Screen name="AddMachine" component={AddMachineScreen} options={{ title:"Add equipment" }} />
        </>
      ) : (
        <Stack.Screen name="Tabs" component={LoginScreen} options={{ headerShown:false }} />
      )}
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <NavigationContainer theme={theme}>
          <StatusBar style="dark" />
          <Root />
        </NavigationContainer>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
