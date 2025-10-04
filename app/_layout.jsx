import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import { UserDetailProvider } from '../context/userDetailContext';
import { ActivityIndicator, View } from "react-native";
import Colors from '../assets/Colors';

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    'outfit': require('./../assets/fonts/Outfit-Regular.ttf'),
    'outfit-bold': require('./../assets/fonts/Outfit-Bold.ttf'),
    'rubik-dirt-regular': require('./../assets/fonts/RubikDirt-Regular.ttf'),
  });

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFFCEF' }}>
        <ActivityIndicator size="large" color={Colors.RED} />
      </View>
    );
  }

  return (
    <UserDetailProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        {/* Add other screen groups as needed */}
      </Stack>
    </UserDetailProvider>
  );
}