import { Link } from 'expo-router';
import { Button, Text, View } from 'react-native';

export default function Home() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <Text>Welcome Home!</Text>
      <Link href="/(auth)/signin">
        <Button title="Go to Sign In" onPress={() => {}} />
      </Link>
    </View>
  );
}
