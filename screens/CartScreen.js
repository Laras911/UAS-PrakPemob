import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Button from '../components/Button';
import { colors, styles as globalStyles } from '../styles/neomorphicStyles';
import {
    getCartItems,
    removeFromCart,
    clearCart,
    addToCart
} from '../utils/cart';

const CartScreen = ({ navigation }) => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadCart = async () => {
    const data = await getCartItems();
    setCartItems(data);
  };

  useFocusEffect(
    useCallback(() => {
      loadCart();
    }, [])
  );

  const handleAdd = async (item) => {
    await addToCart(item);
    await loadCart();
  };

  const handleRemove = async (id) => {
    await removeFromCart(id);
    await loadCart();
  };

  const handleClear = async () => {
    Alert.alert(
      'Kosongkan Keranjang',
      'Yakin ingin menghapus semua item?',
      [
        { text: 'Batal', style: 'cancel' },
        { 
          text: 'Hapus', 
          style: 'destructive',
          onPress: async () => {
            await clearCart();
            await loadCart();
          }
        }
      ]
    );
  };

  const renderItem = ({ item }) => (
    <View style={styles.cartItem}>
      <View style={styles.itemInfo}>
        <Text style={styles.itemTitle} numberOfLines={1}>
          {item.title}
        </Text>
        <Text style={styles.itemPrice}>${item.price} x {item.qty}</Text>
        <Text style={styles.itemSubtotal}>
          Subtotal: ${(item.price * item.qty).toFixed(2)}
        </Text>
      </View>
      
      <View style={styles.itemActions}>
        <Button
          title="-"
          type="warning"
          onPress={() => handleRemove(item.id)}
          style={styles.qtyButton}
          textStyle={styles.qtyButtonText}
        />
        
        <Text style={styles.qtyText}>{item.qty}</Text>
        
        <Button
          title="+"
          type="success"
          onPress={() => handleAdd(item)}
          style={styles.qtyButton}
          textStyle={styles.qtyButtonText}
        />
        
        <Button
          title="🗑️"
          type="danger"
          onPress={() => {
            Alert.alert(
              'Hapus Item',
              `Hapus ${item.title} dari keranjang?`,
              [
                { text: 'Batal', style: 'cancel' },
                { text: 'Hapus', onPress: () => handleRemove(item.id) }
              ]
            );
          }}
          style={styles.removeButton}
          textStyle={styles.removeButtonText}
        />
      </View>
    </View>
  );

  if (cartItems.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyIcon}>🛒</Text>
        <Text style={styles.emptyTitle}>Keranjang Kosong</Text>
        <Text style={styles.emptySubtitle}>
          Belum ada produk di keranjang Anda
        </Text>
        <Button 
          title="🛍️ Belanja Sekarang"
          onPress={() => navigation.navigate('Home')}
          style={styles.shopButton}
        />
      </View>
    );
  }

  const total = cartItems.reduce(
    (sum, item) => sum + (item.price * item.qty),
    0
  );

  return (
    <View style={globalStyles.containerNoPadding}>
      <View style={styles.header}>
        <Text style={globalStyles.header}>🛒 Keranjang</Text>
        <Button
          title="🧹 Kosongkan"
          type="danger"
          onPress={handleClear}
          style={styles.clearButton}
        />
      </View>
      
      <FlatList
        data={cartItems}
        renderItem={renderItem}
        keyExtractor={(item) => `cart-${item.id}`}
        contentContainerStyle={{ paddingBottom: 20 }}
        showsVerticalScrollIndicator={false}
      />
      
      <View style={styles.footer}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total Item:</Text>
          <Text style={styles.totalValue}>
            {cartItems.reduce((sum, item) => sum + item.qty, 0)}
          </Text>
        </View>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total Harga:</Text>
          <Text style={styles.totalPrice}>${total.toFixed(2)}</Text>
        </View>
        
        <Button
          title="💳 Checkout"
          type="success"
          onPress={() => Alert.alert('Checkout', 'Fitur checkout dalam pengembangan!')}
          style={styles.checkoutButton}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginTop: 8,
  },
  clearButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    minHeight: 40,
  },
  cartItem: {
    backgroundColor: colors.cardBg,
    borderRadius: 20,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 8,
    elevation: 6,
    shadowColor: colors.shadowDark,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  itemInfo: {
    marginBottom: 10,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  itemPrice: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 2,
  },
  itemSubtotal: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.highlight,
    marginTop: 2,
  },
  itemActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  qtyButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    minHeight: 36,
    borderRadius: 10,
    marginHorizontal: 4,
  },
  qtyButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  qtyText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginHorizontal: 12,
    minWidth: 30,
    textAlign: 'center',
  },
  removeButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    minHeight: 36,
    borderRadius: 10,
    marginLeft: 8,
  },
  removeButtonText: {
    fontSize: 14,
  },
  footer: {
    backgroundColor: colors.cardBg,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 16,
    elevation: 8,
    shadowColor: colors.shadowDark,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  totalLabel: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  totalValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  totalPrice: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.highlight,
  },
  checkoutButton: {
    marginTop: 12,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
    padding: 20,
  },
  emptyIcon: {
    fontSize: 80,
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
  },
  shopButton: {
    paddingHorizontal: 30,
  },
});

export default CartScreen;