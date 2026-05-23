import { View, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { TouchableOpacity } from 'react-native';

export default function RegisterScreen() {
  const router = useRouter();
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <Text>Registro próximamente</Text>
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={{ color: '#6C47FF', marginTop: 16 }}>Volver</Text>
      </TouchableOpacity>
    </View>
  );
}