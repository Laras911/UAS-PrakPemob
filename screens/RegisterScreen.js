import React, { useState } from 'react';
import { View, Text, ScrollView, Alert, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import Input from '../components/Input';
import Button from '../components/Button';
import { colors, styles as globalStyles } from '../styles/neomorphicStyles';

const RegisterScreen = ({ navigation }) => {

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const [errors, setErrors] = useState({});

  const validate = () => {

    const newErrors = {};

    if (!name.trim()) {
      newErrors.name = 'Nama wajib diisi';
    }

    if (!email.trim()) {
      newErrors.email = 'Email wajib diisi';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Format email tidak valid';
    }

    if (!password) {
      newErrors.password = 'Password wajib diisi';
    } else if (password.length < 6) {
      newErrors.password = 'Password minimal 6 karakter';
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {

    if (!validate()) return;

    setLoading(true);

    setTimeout(() => {

      setLoading(false);

      Alert.alert(
        'Registrasi Berhasil',
        'Akun berhasil dibuat. Silakan login.',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );

    }, 1000);

  };

  return (
    <ScrollView
      style={globalStyles.containerNoPadding}
      contentContainerStyle={styles.scrollContent}
      keyboardShouldPersistTaps="handled"
    >

      <StatusBar style="dark" />

      <View style={styles.header}>
        <Text style={styles.title}>📝 Daftar Akun</Text>
        <Text style={styles.subtitle}>
          Buat akun KampusMarket
        </Text>
      </View>

      <View style={styles.form}>

        <Input
          label="Nama Lengkap"
          value={name}
          onChangeText={setName}
          placeholder="Masukkan nama lengkap"
          error={errors.name}
        />

        <Input
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="Masukkan email"
          keyboardType="email-address"
          autoCapitalize="none"
          error={errors.email}
        />

        <Input
          label="Password"
          value={password}
          onChangeText={setPassword}
          placeholder="Minimal 6 karakter"
          secureTextEntry
          error={errors.password}
        />

        <Button
          title="Daftar"
          loading={loading}
          onPress={handleRegister}
          style={styles.registerButton}
        />

        <Button
          title="Sudah punya akun? Login"
          type="secondary"
          onPress={() => navigation.goBack()}
          style={styles.loginButton}
        />

      </View>

    </ScrollView>
  );

};

const styles = StyleSheet.create({

  scrollContent:{
    flexGrow:1,
    justifyContent:'center',
    paddingHorizontal:24,
    paddingVertical:40,
    backgroundColor:colors.background,
  },

  header:{
    alignItems:'center',
    marginBottom:40,
  },

  title:{
    fontSize:30,
    fontWeight:'bold',
    color:colors.textPrimary,
  },

  subtitle:{
    marginTop:6,
    color:colors.textSecondary,
    fontSize:15,
  },

  form:{
    marginTop:10,
  },

  registerButton:{
    marginTop:20,
  },

  loginButton:{
    marginTop:12,
  }

});

export default RegisterScreen;