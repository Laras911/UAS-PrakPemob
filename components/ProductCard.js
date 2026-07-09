import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { colors } from '../styles/neomorphicStyles';

const ProductCard = ({ product, onPress }) => {
  return (
    <TouchableOpacity onPress={() => onPress(product)} activeOpacity={0.9}>
      <View style={styles.card}>
        <Image 
          source={{ uri: product.thumbnail || 'https://via.placeholder.com/80' }} 
          style={styles.image}
          resizeMode="cover"
        />
        <View style={styles.content}>
          <Text style={styles.title} numberOfLines={1}>
            {product.title || 'Produk'}
          </Text>
          <Text style={styles.category} numberOfLines={1}>
            {product.category || 'Kategori'}
          </Text>
          <View style={styles.priceRow}>
            <Text style={styles.price}>${product.price || 0}</Text>
            <View style={styles.rating}>
              <Text style={styles.ratingText}>⭐ {product.rating || 0}</Text>
            </View>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.cardBg,
    borderRadius: 20,
    marginHorizontal: 16,
    marginVertical: 8,
    padding: 12,
    flexDirection: 'row',
    elevation: 6,
    shadowColor: colors.shadowDark,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: 12,
    marginRight: 12,
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  category: {
    fontSize: 13,
    color: colors.textSecondary,
    textTransform: 'capitalize',
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  price: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.highlight,
  },
  rating: {
    backgroundColor: colors.accentLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  ratingText: {
    fontSize: 12,
    color: colors.textPrimary,
    fontWeight: '600',
  },
});

export default ProductCard;