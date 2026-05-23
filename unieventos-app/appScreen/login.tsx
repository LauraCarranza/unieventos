import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, useColorScheme, Alert, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/button';
import { Input } from '@/components/input';
import { Colors } from '@/constants/Colors';

export default function LoginScreen() {
  const router = useRouter();
  const { signIn, loading } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const isDark = useColorScheme() === 'dark';
  const s = isDark ? dark : light;

  const handleLogin = async () => {
    if (!email || !password) { Alert.alert('Completa todos los campos'); return; }
    try {
      await signIn(email.trim(), password);
      router.replace('/(tabs)');
    } catch (e: any) {
      Alert.alert('Error al iniciar sesión', e.message || 'Credenciales incorrectas');
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={[styles.container, s.bg]} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Logo */}
        <View style={styles.logoSection}>
          <View style={styles.logoBox}>
            <Text style={styles.logoText}>UE</Text>
          </View>
          <Text style={[styles.appName, s.text]}>UniEventos</Text>
          <Text style={[styles.tagline, s.textSecondary]}>Hecho por estudiantes, para estudiantes</Text>
        </View>

        {/* Form */}
        <View style={[styles.card, s.card]}>
          <Text style={[styles.formTitle, s.text]}>Iniciar sesión</Text>
          <Input label="Correo electrónico" placeholder="tu@correo.com" value={email}
            onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
          <Input label="Contraseña" placeholder="••••••••" value={password}
            onChangeText={setPassword} secureTextEntry={!showPass}
            rightIcon={
              <TouchableOpacity onPress={() => setShowPass(!showPass)}>
                <Ionicons name={showPass ? 'eye-off-outline' : 'eye-outline'} size={20} color={Colors.textSecondary} />
              </TouchableOpacity>
            }
          />
          <TouchableOpacity style={{ alignSelf: 'flex-end', marginTop: -8, marginBottom: 16 }}>
            <Text style={{ color: Colors.primary, fontSize: 13, fontWeight: '600' }}>¿Olvidaste tu contraseña?</Text>
          </TouchableOpacity>
          <Button title="Ingresar" onPress={handleLogin} loading={loading} />
        </View>

        {/* Sign up */}
        <View style={styles.signupRow}>
          <Text style={[styles.signupText, s.textSecondary]}>¿No tienes cuenta?</Text>
          <TouchableOpacity onPress={() => router.push('/register')}>
            <Text style={[styles.signupLink]}> Regístrate gratis</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 24, paddingTop: 80, paddingBottom: 40 },
  logoSection: { alignItems: 'center', marginBottom: 40 },
  logoBox: { width: 80, height: 80, borderRadius: 24, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  logoText: { color: '#fff', fontSize: 28, fontWeight: '900' },
  appName: { fontSize: 28, fontWeight: '900', marginBottom: 4 },
  tagline: { fontSize: 13, textAlign: 'center' },
  card: { borderRadius: 20, padding: 24, marginBottom: 24 },
  formTitle: { fontSize: 22, fontWeight: '800', marginBottom: 20 },
  signupRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  signupText: { fontSize: 14 },
  signupLink: { fontSize: 14, color: Colors.primary, fontWeight: '700' },
});

const light = StyleSheet.create({ bg: { backgroundColor: Colors.background }, card: { backgroundColor: Colors.surface }, text: { color: Colors.text }, textSecondary: { color: Colors.textSecondary } });
const dark = StyleSheet.create({ bg: { backgroundColor: Colors.backgroundDark }, card: { backgroundColor: Colors.surfaceDark }, text: { color: '#F1F1F1' }, textSecondary: { color: '#9CA3AF' } });