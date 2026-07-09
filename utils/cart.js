import AsyncStorage from '@react-native-async-storage/async-storage';

const CART_KEY = 'kampusmarket_cart';

// Ambil semua item
export const getCartItems = async () => {
  try {
    const data = await AsyncStorage.getItem(CART_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error(error);
    return [];
  }
};

// Tambah produk
export const addToCart = async (product) => {
  try {
    const cart = await getCartItems();

    const exist = cart.find(item => item.id === product.id);

    if (exist) {
      exist.qty += 1;
    } else {
      cart.push({
        ...product,
        qty: 1,
      });
    }

    await AsyncStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch (error) {
    console.error(error);
  }
};

export const removeFromCart = async (id) => {
  try {
    const cart = await getCartItems();

    const newCart = cart.filter(item => item.id !== id);

    await AsyncStorage.setItem(CART_KEY, JSON.stringify(newCart));
  } catch (error) {
    console.error(error);
  }
};

// Kosongkan keranjang
export const clearCart = async () => {
  await AsyncStorage.removeItem(CART_KEY);
};