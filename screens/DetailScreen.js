import React, { useState, useEffect } from 'react';
import { View, Text, Image, ScrollView, ActivityIndicator, StyleSheet, Alert } from 'react-native';
import Button from '../components/Button';
import { colors, styles as globalStyles } from '../styles/neomorphicStyles';
import { getProductDetail } from '../utils/api';
import { addToCart } from '../utils/cart';

const DetailScreen = ({ route, navigation }) => {
  const { productId } = route.params;
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadProductDetail();
  }, [productId]);

  const loadProductDetail = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getProductDetail(productId);
      setProduct(data);
    } catch (err) {
      setError('Gagal memuat detail produk');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    await addToCart(product);
    Alert.alert(
      "✅ Berhasil",
      `${product.title} ditambahkan ke keranjang!`,
      [
        { text: 'OK', style: 'cancel' },
        { 
          text: '🛒 Lihat Keranjang', 
          onPress: () => {
            // ✅ PERBAIKAN: navigasi ke tab Cart
            navigation.navigate('MainApp', {
              screen: 'Cart'
            });
          }
        }
      ]
    );
  };

  if (loading) {
    return (
      <View style={globalStyles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.accent} />
        <Text style={globalStyles.loadingText}>Memuat detail...</Text>
      </View>
    );
  }

  if (error || !product) {
    return (
      <View style={globalStyles.errorContainer}>
        <Text style={globalStyles.errorText}>{error || 'Produk tidak ditemukan'}</Text>
        <Button title="Kembali" onPress={() => navigation.goBack()} />
      </View>
    );
  }

  return (
    <ScrollView style={globalStyles.containerNoPadding}>
      <Image source={{ uri: product.thumbnail }} style={styles.image} />
      
      <View style={styles.content}>
        <Text style={styles.title}>{product.title}</Text>
        <Text style={styles.category}>📂 {product.category}</Text>
        
        <View style={styles.priceRow}>
          <Text style={styles.price}>${product.price}</Text>
          <Text style={styles.rating}>⭐ {product.rating} / 5</Text>
        </View>

        <View style={styles.stockRow}>
          <Text style={styles.stock}>
            {product.stock > 0 ? `✅ Stok: ${product.stock}` : '❌ Stok Habis'}
          </Text>
          <Text style={styles.brand}>🏷️ {product.brand || 'No Brand'}</Text>
        </View>

        <View style={styles.separator} />

        <Text style={styles.descriptionTitle}>📝 Deskripsi</Text>
        <Text style={styles.description}>{product.description}</Text>

        <Button
          title="🛒 Tambah ke Keranjang"
          onPress={handleAddToCart}
          style={styles.addButton}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  image: {
    width: '100%',
    height: 300,
    resizeMode: 'cover',
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  category: {
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: 12,
    textTransform: 'capitalize',
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  price: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.highlight,
  },
  rating: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  stockRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  stock: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  brand: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  separator: {
    height: 1,
    backgroundColor: colors.shadowDark,
    marginVertical: 16,
    opacity: 0.3,
  },
  descriptionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  description: {
    fontSize: 15,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  addButton: {
    marginTop: 20,
    marginBottom: 30,
  },
});

export default DetailScreen;