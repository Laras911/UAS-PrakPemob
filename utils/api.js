import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const API_BASE_URL = 'https://dummyjson.com';

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Get all products
export const getProducts = async () => {
  try {
    const response = await api.get('/products?limit=30');
    return response.data || { products: [] };
  } catch (error) {
    console.error('API Error - getProducts:', error);
    throw error;
  }
};

// Get product detail by ID
export const getProductDetail = async (id) => {
  try {
    const response = await api.get(`/products/${id}`);
    return response.data || null;
  } catch (error) {
    console.error('API Error - getProductDetail:', error);
    throw error;
  }
};

// Get all categories - SAMPAI SEMBAKO SAJA
export const getCategories = async () => {
  try {
    const response = await api.get('/products/category-list');
    console.log('Categories response:', response.data);
    
    let categories = [];
    
    if (Array.isArray(response.data)) {
      categories = response.data;
    } else if (response.data && typeof response.data === 'object') {
      if (Array.isArray(response.data.data)) {
        categories = response.data.data;
      } else if (Array.isArray(response.data.categories)) {
        categories = response.data.categories;
      } else {
        categories = Object.values(response.data).flat();
      }
    }
    
    // Hanya ambil 15 kategori pertama
    const limitedCategories = categories.slice(0, 14);
    
    // Mapping ke bahasa Indonesia
    const categoryMap = {
      'beauty': 'Kecantikan',
      'fragrances': 'Parfum',
      'furniture': 'Furniture',
      'groceries': 'Sembako',
      'home-decoration': 'Dekorasi Rumah',
      'kitchen-accessories': 'Peralatan Dapur',
      'laptops': 'Laptop',
      'mens-shirts': 'Kemeja Pria',
      'mens-shoes': 'Sepatu Pria',
      'mens-watches': 'Jam Tangan Pria',
      'mobile-accessories': 'Aksesoris HP',
      'motorcycle': 'Motor',
      'skin-care': 'Perawatan Kulit',
      'smartphones': 'Smartphone',
      'sports-accessories': 'Aksesoris Olahraga',
      'sunglasses': 'Kacamata Hitam',
      'tablets': 'Tablet',
      'tops': 'Atasan',
      'vehicle': 'Kendaraan',
      'womens-bags': 'Tas Wanita',
      'womens-dresses': 'Gaun Wanita',
      'womens-jewellery': 'Perhiasan Wanita',
      'womens-shoes': 'Sepatu Wanita',
      'womens-watches': 'Jam Tangan Wanita'
    };
    
    const mappedCategories = limitedCategories
      .filter(item => typeof item === 'string' && item.trim() !== '')
      .map(item => {
        const key = item.toLowerCase().trim();
        return categoryMap[key] || key.charAt(0).toUpperCase() + key.slice(1);
      });
    
    const uniqueCategories = ['Semua', ...new Set(mappedCategories)];
    
    console.log('Processed categories:', uniqueCategories);
    return uniqueCategories;
    
  } catch (error) {
    console.error('API Error - getCategories:', error);
    return [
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
    ];
  }
};

// Search products
export const searchProducts = async (query) => {
  try {
    const response = await api.get(`/products/search?q=${encodeURIComponent(query)}`);
    return response.data || { products: [] };
  } catch (error) {
    console.error('API Error - searchProducts:', error);
    return { products: [] };
  }
};

// Login simulation
export const loginUser = async (username, password) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (username && password && password.length >= 6) {
        resolve({
          id: 1,
          username: username,
          email: `${username}@student.ac.id`,
          token: 'dummy-token-12345'
        });
      } else {
        reject(new Error('Login gagal. Periksa username dan password (min 6 karakter)'));
      }
    }, 1000);
  });
};

const USER_KEY = 'kampusmarket_user';

export const saveUser = async (user) => {
  try {
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch (e) {
    console.log(e);
  }
};

export const getUser = async () => {
  try {
    const data = await AsyncStorage.getItem(USER_KEY);
    return data ? JSON.parse(data) : null;
  } catch (e) {
    return null;
  }
};

export const logoutUser = async () => {
  await AsyncStorage.removeItem(USER_KEY);
};