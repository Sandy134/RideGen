import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';

const BACKGROUND = '#121212';

export default function RootLayout() {
  return (
    <View style={styles.root}>
      {/* Fullscreen for the whole teaser experience (splash + promo). A future
          Login/Home screen can render its own <StatusBar hidden={false} /> to
          restore the bar. */}
      <StatusBar hidden />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: BACKGROUND },
          animation: 'none',
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BACKGROUND,
  },
});
