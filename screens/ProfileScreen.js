import React, { useState, useCallback } from 'react';
import { 
  View, Text, Image, Alert, StyleSheet, ScrollView, 
  TouchableOpacity, Modal, TextInput, Platform 
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import Button from '../components/Button';
import { colors, styles as globalStyles } from '../styles/neomorphicStyles';
import { getUser, logoutUser, saveUser } from '../utils/api';

const ProfileScreen = ({ navigation }) => {
  const [user, setUser] = useState({
    name: 'Mahasiswa',
    username: 'mahasiswa',
    email: 'mahasiswa@student.ac.id',
    avatar: 'https://i.pravatar.cc/150?img=11'
  });
  const [modalVisible, setModalVisible] = useState(false);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editUsername, setEditUsername] = useState('');

  const loadUser = async () => {
    const data = await getUser();
    if (data) {
      setUser({
        name: data.name || data.username || 'Mahasiswa',
        username: data.username || 'mahasiswa',
        email: data.email || 'mahasiswa@student.ac.id',
        avatar: data.avatar || 'https://i.pravatar.cc/150?img=11'
      });
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadUser();
    }, [])
  );

  const handleLogout = () => {
    Alert.alert(
      'Konfirmasi Logout',
      'Apakah Anda yakin ingin keluar?',
      [
        { text: 'Batal', style: 'cancel' },
        { 
          text: 'Logout', 
          style: 'destructive',
          onPress: async () => {
            await logoutUser();
            navigation.replace('Login');
          }
        }
      ]
    );
  };

  const openEditModal = () => {
    setEditName(user.name);
    setEditUsername(user.username);
    setEditEmail(user.email);
    setModalVisible(true);
  };

  const handleSaveProfile = async () => {
    if (!editName.trim()) {
      Alert.alert('Error', 'Nama tidak boleh kosong');
      return;
    }
    if (!editEmail.trim() || !editEmail.includes('@')) {
      Alert.alert('Error', 'Email tidak valid');
      return;
    }
    if (!editUsername.trim()) {
      Alert.alert('Error', 'Username tidak boleh kosong');
      return;
    }

    const updatedUser = {
      ...user,
      name: editName,
      username: editUsername,
      email: editEmail,
    };

    await saveUser(updatedUser);
    setUser(updatedUser);
    setModalVisible(false);
    Alert.alert('✅ Berhasil', 'Profil berhasil diperbarui!');
  };

  // Pilih gambar dari galeri
  const pickImage = async () => {
    try {
      // Request permission
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Izin Diperlukan', 'Mohon izinkan akses ke galeri untuk mengganti foto profil');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.5,
      });

      if (!result.canceled) {
        const updatedUser = {
          ...user,
          avatar: result.assets[0].uri,
        };
        await saveUser(updatedUser);
        setUser(updatedUser);
        Alert.alert('✅ Berhasil', 'Foto profil berhasil diperbarui!');
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Gagal memilih gambar');
    }
  };

  // Ambil gambar dari kamera
  const takePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Izin Diperlukan', 'Mohon izinkan akses ke kamera untuk mengambil foto');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.5,
      });

      if (!result.canceled) {
        const updatedUser = {
          ...user,
          avatar: result.assets[0].uri,
        };
        await saveUser(updatedUser);
        setUser(updatedUser);
        Alert.alert('✅ Berhasil', 'Foto profil berhasil diperbarui!');
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Error', 'Gagal mengambil foto');
    }
  };

  // Pilihan sumber gambar
  const showImagePickerOptions = () => {
    Alert.alert(
      'Ganti Foto Profil',
      'Pilih sumber gambar',
      [
        { text: '📷 Kamera', onPress: takePhoto },
        { text: '🖼️ Galeri', onPress: pickImage },
        { text: 'Batal', style: 'cancel' },
      ]
    );
  };

  return (
    <ScrollView 
      style={globalStyles.containerNoPadding}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 30 }}
    >
      <Text style={globalStyles.header}>👤 Profil</Text>
      
      {/* Profile Card - TANPA TOMBOL EDIT */}
      <View style={styles.profileCard}>
        <TouchableOpacity onPress={showImagePickerOptions} activeOpacity={0.8}>
          <Image source={{ uri: user.avatar }} style={styles.avatar} />
          <View style={styles.editAvatarBadge}>
            <Text style={styles.editAvatarText}>📷</Text>
          </View>
        </TouchableOpacity>
        <Text style={styles.name}>{user.name}</Text>
        <Text style={styles.username}>@{user.username}</Text>
        <Text style={styles.email}>{user.email}</Text>
        
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>12</Text>
            <Text style={styles.statLabel}>Produk Terjual</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>8</Text>
            <Text style={styles.statLabel}>Produk Dibeli</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>4</Text>
            <Text style={styles.statLabel}>Ulasan</Text>
          </View>
        </View>
      </View>

      {/* Menu Pengaturan - DENGAN EDIT PROFIL */}
      <View style={styles.menuContainer}>
        <Text style={styles.menuTitle}>⚙️ Pengaturan</Text>
        
        <TouchableOpacity style={styles.menuItem} onPress={openEditModal}>
          <View style={styles.menuLeft}>
            <Text style={styles.menuIcon}>✏️</Text>
            <Text style={styles.menuText}>Edit Profil</Text>
          </View>
          <Text style={styles.menuArrow}>›</Text>
        </TouchableOpacity>
        
        <View style={styles.menuDivider} />
        
        <TouchableOpacity style={styles.menuItem} onPress={showImagePickerOptions}>
          <View style={styles.menuLeft}>
            <Text style={styles.menuIcon}>🖼️</Text>
            <Text style={styles.menuText}>Ganti Foto Profil</Text>
          </View>
          <Text style={styles.menuArrow}>›</Text>
        </TouchableOpacity>
        
        <View style={styles.menuDivider} />
        
        <TouchableOpacity style={styles.menuItem}>
          <View style={styles.menuLeft}>
            <Text style={styles.menuIcon}>🔔</Text>
            <Text style={styles.menuText}>Notifikasi</Text>
          </View>
          <Text style={styles.menuArrow}>›</Text>
        </TouchableOpacity>
        
        <View style={styles.menuDivider} />
        
        <TouchableOpacity style={styles.menuItem}>
          <View style={styles.menuLeft}>
            <Text style={styles.menuIcon}>🌙</Text>
            <Text style={styles.menuText}>Tema</Text>
          </View>
          <Text style={styles.menuArrow}>›</Text>
        </TouchableOpacity>
        
        <View style={styles.menuDivider} />
        
        <TouchableOpacity style={styles.menuItem}>
          <View style={styles.menuLeft}>
            <Text style={styles.menuIcon}>❓</Text>
            <Text style={styles.menuText}>Bantuan</Text>
          </View>
          <Text style={styles.menuArrow}>›</Text>
        </TouchableOpacity>
        
        <View style={styles.menuDivider} />
        
        <TouchableOpacity style={styles.menuItem}>
          <View style={styles.menuLeft}>
            <Text style={styles.menuIcon}>ℹ️</Text>
            <Text style={styles.menuText}>Tentang Aplikasi</Text>
          </View>
          <Text style={styles.menuArrow}>›</Text>
        </TouchableOpacity>
      </View>

      {/* Logout Button */}
      <Button
        title="🚪 Logout"
        type="danger"
        onPress={handleLogout}
        style={styles.logoutButton}
      />

      {/* Versi Aplikasi */}
      <Text style={styles.versionText}>KampusMarket v1.0.0</Text>

      {/* Modal Edit Profil */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>✏️ Edit Profil</Text>
            
            <TouchableOpacity onPress={showImagePickerOptions} style={styles.modalAvatarContainer}>
              <Image source={{ uri: user.avatar }} style={styles.modalAvatar} />
              <View style={styles.modalAvatarBadge}>
                <Text style={styles.modalAvatarBadgeText}>📷</Text>
              </View>
            </TouchableOpacity>

            <Text style={styles.modalLabel}>Nama Lengkap</Text>
            <TextInput
              style={styles.modalInput}
              value={editName}
              onChangeText={setEditName}
              placeholder="Nama lengkap"
              placeholderTextColor={colors.textLight}
            />

            <Text style={styles.modalLabel}>Username</Text>
            <TextInput
              style={styles.modalInput}
              value={editUsername}
              onChangeText={setEditUsername}
              placeholder="Username"
              placeholderTextColor={colors.textLight}
            />

            <Text style={styles.modalLabel}>Email</Text>
            <TextInput
              style={styles.modalInput}
              value={editEmail}
              onChangeText={setEditEmail}
              placeholder="Email"
              keyboardType="email-address"
              autoCapitalize="none"
              placeholderTextColor={colors.textLight}
            />

            <View style={styles.modalButtons}>
              <Button
                title="Batal"
                type="warning"
                onPress={() => setModalVisible(false)}
                style={styles.modalCancelButton}
              />
              <Button
                title="Simpan"
                type="success"
                onPress={handleSaveProfile}
                style={styles.modalSaveButton}
              />
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  profileCard: {
    backgroundColor: colors.cardBg,
    borderRadius: 20,
    padding: 20,
    marginHorizontal: 16,
    marginVertical: 10,
    alignItems: 'center',
    elevation: 8,
    shadowColor: colors.shadowDark,
    shadowOffset: { width: 6, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 8,
    borderWidth: 3,
    borderColor: colors.accentLight,
  },
  editAvatarBadge: {
    position: 'absolute',
    bottom: 8,
    right: 0,
    backgroundColor: colors.accent,
    borderRadius: 15,
    padding: 4,
    borderWidth: 2,
    borderColor: colors.white,
  },
  editAvatarText: {
    fontSize: 14,
    color: colors.white,
  },
  name: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  username: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  email: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 12,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.shadowDark,
    borderTopOpacity: 0.3,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  statLabel: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    backgroundColor: colors.shadowDark,
    opacity: 0.3,
  },
  menuContainer: {
    marginHorizontal: 16,
    marginVertical: 10,
    backgroundColor: colors.cardBg,
    borderRadius: 20,
    padding: 16,
    elevation: 6,
    shadowColor: colors.shadowDark,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuIcon: {
    fontSize: 18,
    marginRight: 12,
  },
  menuText: {
    fontSize: 15,
    color: colors.textPrimary,
  },
  menuArrow: {
    fontSize: 20,
    color: colors.textLight,
  },
  menuDivider: {
    height: 1,
    backgroundColor: colors.shadowDark,
    opacity: 0.15,
  },
  logoutButton: {
    marginHorizontal: 16,
    marginTop: 10,
    marginBottom: 8,
  },
  versionText: {
    textAlign: 'center',
    color: colors.textLight,
    fontSize: 12,
    marginBottom: 20,
    marginTop: 8,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: colors.background,
    borderRadius: 25,
    padding: 24,
    width: '90%',
    maxWidth: 400,
    elevation: 10,
    shadowColor: colors.shadowDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: 16,
  },
  modalAvatarContainer: {
    alignItems: 'center',
    marginBottom: 16,
    position: 'relative',
  },
  modalAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    borderColor: colors.accentLight,
  },
  modalAvatarBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: colors.accent,
    borderRadius: 14,
    padding: 4,
    borderWidth: 2,
    borderColor: colors.white,
  },
  modalAvatarBadgeText: {
    fontSize: 12,
    color: colors.white,
  },
  modalLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    marginTop: 8,
    marginBottom: 4,
  },
  modalInput: {
    backgroundColor: colors.cardBg,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.textPrimary,
    elevation: 3,
    shadowColor: colors.shadowDark,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  modalButtons: {
    flexDirection: 'row',
    marginTop: 20,
    gap: 10,
  },
  modalCancelButton: {
    flex: 1,
    marginRight: 4,
  },
  modalSaveButton: {
    flex: 1,
    marginLeft: 4,
  },
});

export default ProfileScreen;