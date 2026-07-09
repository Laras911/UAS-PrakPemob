import React, { useState, useEffect, useCallback } from 'react';
import { 
  View, 
  Text, 
  FlatList, 
  TextInput, 
  ActivityIndicator, 
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  Platform
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFocusEffect } from '@react-navigation/native';
import ProductCard from '../components/ProductCard';
import Button from '../components/Button';
import { colors, styles as globalStyles } from '../styles/neomorphicStyles';
import { getProducts, searchProducts, getCategories, getUser } from '../utils/api';
import { getCartItems } from '../utils/cart';

const HomeScreen = ({ navigation }) => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState(['Semua']);
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [cartCount, setCartCount] = useState(0);
  const [user, setUser] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const categoryMap = {
    'Semua': 'all',
    'Kecantikan': 'beauty',
    'Parfum': 'fragrances',
    'Furniture': 'furniture',
    'Sembako': 'groceries',
    'Dekorasi Rumah': 'home-decoration',
    'Peralatan Dapur': 'kitchen-accessories',
    'Laptop': 'laptops',
    'Kemeja Pria': 'mens-shirts',
    'Sepatu Pria': 'mens-shoes',
    'Jam Tangan Pria': 'mens-watches',
    'Aksesoris HP': 'mobile-accessories',
    'Motor': 'motorcycle',
    'Perawatan Kulit': 'skin-care',
    'Smartphone': 'smartphones',
  };

  useEffect(() => {
    loadUser();
    loadProducts();
    loadCategories();
    loadCartCount();
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadCartCount();
      loadUser();
    }, [])
  );

  const loadUser = async () => {
    const data = await getUser();
    if (data) {
      setUser(data);
    }
  };

  const loadProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getProducts();
      const productList = data.products || [];
      setProducts(productList);
      setFilteredProducts(productList);
    } catch (err) {
      console.error('Load products error:', err);
      setError('Gagal memuat produk. Periksa koneksi internet.');
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const data = await getCategories();
      // Ambil hanya 15 kategori pertama (sampai Sembako)
      const categoryList = Array.isArray(data) ? data.slice(0, 15) : ['Semua'];
      setCategories(categoryList);
      console.log('Categories loaded:', categoryList);
    } catch (err) {
      console.error('Load categories error:', err);
      setCategories([
        'Semua',
        'Kecantikan',
        'Parfum',
        'Furniture',
        'Sembako',
        'Dekorasi Rumah',
        'Peralatan Dapur',
        'Laptop',
        'Smartphone',
        'Tablet',
        'Aksesoris HP',
        'Kemeja Pria',
        'Sepatu Pria',
        'Jam Tangan Pria',
        'Tas Wanita'
      ]);
    }
  };

  const loadCartCount = async () => {
    const cart = await getCartItems();
    const total = cart.reduce((sum, item) => sum + item.qty, 0);
    setCartCount(total);
  };

  const handleSearch = async (query) => {
    setSearchQuery(query);
    if (query.trim()) {
      try {
        const data = await searchProducts(query);
        setFilteredProducts(data.products || []);
      } catch (err) {
        setFilteredProducts([]);
      }
    } else {
      applyFilter(selectedCategory);
    }
  };

  const applyFilter = (category) => {
    const englishCategory = categoryMap[category] || 'all';
    
    if (category === 'Semua' || englishCategory === 'all') {
      setFilteredProducts(products);
    } else {
      const filtered = products.filter(p => {
        const productCategory = p.category || '';
        return productCategory === englishCategory;
      });
      setFilteredProducts(filtered);
    }
  };

  const filterByCategory = (category) => {
    setSelectedCategory(category);
    setSearchQuery('');
    applyFilter(category);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadProducts();
    await loadCategories();
    await loadCartCount();
    setRefreshing(false);
  };

  const renderProduct = ({ item }) => (
    <ProductCard 
      product={item} 
      onPress={(product) => navigation.navigate('Detail', { productId: product.id })}
    />
  );

  const renderCategory = ({ item }) => {
    const categoryName = typeof item === 'string' ? item : String(item || '');
    
    if (!categoryName || categoryName.trim() === '') {
      return null;
    }
    
    const isActive = selectedCategory === categoryName;
    
    return (
      <TouchableOpacity
        style={[
          styles.categoryItem,
          isActive && styles.categoryActive
        ]}
        onPress={() => filterByCategory(categoryName)}
      >
        <Text style={[styles.categoryText, isActive && styles.categoryTextActive]}>
          {categoryName}
        </Text>
      </TouchableOpacity>
    );
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return '🌅 Selamat Pagi';
    if (hour < 15) return '☀️ Selamat Siang';
    if (hour < 18) return '🌤️ Selamat Sore';
    return '🌙 Selamat Malam';
  };

  if (loading) {
    return (
      <View style={globalStyles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.accent} />
        <Text style={globalStyles.loadingText}>Memuat produk...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={globalStyles.errorContainer}>
        <Text style={globalStyles.errorText}>{error}</Text>
        <Button title="Coba Lagi" onPress={loadProducts} />
      </View>
    );
  }

  return (
    <View style={globalStyles.containerNoPadding}>
      <StatusBar style="dark" />
      
      {/* Header dengan Sapaan - LEBIH RINGKAS */}
      <View style={styles.headerContainer}>
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>
              {getGreeting()} 👋
            </Text>
            <Text style={styles.userName}>
              {user?.username || 'Mahasiswa'}!
            </Text>
          </View>
          {cartCount > 0 && (
            <TouchableOpacity 
              style={styles.cartBadge}
              onPress={() => navigation.navigate('Cart')}
            >
              <Text style={styles.cartBadgeText}>🛒 {cartCount}</Text>
            </TouchableOpacity>
          )}
        </View>
        <Text style={styles.welcomeSubtitle}>
          Temukan barang bekas kampus terbaik!
        </Text>
      </View>

      {/* Search Bar - LEBIH RINGKAS */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="🔍 Cari produk..."
          value={searchQuery}
          onChangeText={handleSearch}
          placeholderTextColor={colors.textLight}
        />
      </View>

      {/* Category Filter - LEBIH RINGKAS */}
      {categories && categories.length > 0 && (
        <View style={styles.categoryContainer}>
          <FlatList
            horizontal
            data={categories.filter(cat => typeof cat === 'string' && cat.trim() !== '')}
            renderItem={renderCategory}
            keyExtractor={(item, index) => `category-${String(item)}-${index}`}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryList}
            initialNumToRender={10}
            maxToRenderPerBatch={10}
            windowSize={5}
            removeClippedSubviews={true}
          />
        </View>
      )}

      {/* Product List */}
      <FlatList
        data={filteredProducts}
        renderItem={renderProduct}
        keyExtractor={(item) => `product-${item.id}`}
        contentContainerStyle={{ paddingBottom: 80 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>🔍</Text>
            <Text style={styles.emptyTitle}>Tidak ada produk</Text>
            <Text style={styles.emptyText}>
              Coba cari dengan kata kunci lain
            </Text>
          </View>
        }
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={5}
        removeClippedSubviews={true}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'android' ? 8 : 12,
    paddingTop: 8,
    paddingBottom: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  userName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginTop: 0,
  },
  welcomeSubtitle: {
    fontSize: 12,
    color: colors.textLight,
    marginTop: 2,
  },
  cartBadge: {
    backgroundColor: colors.accent,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
    elevation: 4,
    shadowColor: colors.shadowDark,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  cartBadgeText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: 'bold',
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  searchInput: {
    backgroundColor: colors.cardBg,
    borderRadius: 15,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.textPrimary,
    elevation: 4,
    shadowColor: colors.shadowDark,
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  categoryContainer: {
    paddingVertical: 4,
    maxHeight: 42,
  },
  categoryList: {
    paddingHorizontal: 12,
  },
  categoryItem: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 18,
    marginHorizontal: 4,
    backgroundColor: colors.cardBg,
    elevation: 2,
    shadowColor: colors.shadowDark,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    overflow: 'hidden',
  },
  categoryActive: {
    backgroundColor: colors.accent,
  },
  categoryText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  categoryTextActive: {
    color: colors.white,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  emptyText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 4,
  },
});

export default HomeScreen;