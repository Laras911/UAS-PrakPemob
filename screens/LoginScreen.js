import React, { useState } from 'react';
import { View, Text, ScrollView, Alert, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import Input from '../components/Input';
import Button from '../components/Button';
import { colors, styles as globalStyles } from '../styles/neomorphicStyles';
import { loginUser } from '../utils/api';
import { saveUser } from '../utils/api';

const LoginScreen = ({ navigation }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};
    
    if (!username.trim()) {
      newErrors.username = 'Username wajib diisi';
    }
    
    if (!password) {
      newErrors.password = 'Password wajib diisi';
    } else if (password.length < 6) {
      newErrors.password = 'Password minimal 6 karakter';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    
    setLoading(true);
    try {
      const user = await loginUser(username, password);

      await saveUser(user);

      navigation.replace('MainApp');
    } catch (error) {
      Alert.alert('Login Gagal', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView 
      style={globalStyles.containerNoPadding}
      contentContainerStyle={styles.scrollContent}
      keyboardShouldPersistTaps="handled"
    >
      <StatusBar style="dark" />
      
      <View style={styles.header}>
        <Text style={styles.title}>🏫 KampusMarket</Text>
        <Text style={styles.subtitle}>Marketplace Mahasiswa</Text>
      </View>

      <View style={styles.form}>
        <Input
          label="Username"
          value={username}
          onChangeText={setUsername}
          placeholder="Masukkan username"
          error={errors.username}
        />
        
        <Input
          label="Password"
          value={password}
          onChangeText={setPassword}
          placeholder="Masukkan password (min 6 karakter)"
          secureTextEntry
          error={errors.password}
        />

        <Button
          title="Login"
          onPress={handleLogin}
          loading={loading}
          style={styles.loginButton}
        />

        <Button
          title="Belum punya akun? Daftar"
          type="secondary"
          onPress={() => navigation.navigate('Register')}
          style={{ marginTop: 12 }}
        />

        <Text style={styles.demoText}>
          Demo: username bebas, password min 6 karakter
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    marginTop: 4,
  },
  form: {
    marginTop: 20,
  },
  loginButton: {
    marginTop: 20,
  },
  demoText: {
    textAlign: 'center',
    color: colors.textLight,
    fontSize: 12,
    marginTop: 16,
  },
});

export default LoginScreen;