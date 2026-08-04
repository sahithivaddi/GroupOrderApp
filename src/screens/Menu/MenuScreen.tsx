import React from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../navigation/AppNavigator';
import {useCart} from '../../context/CartContext';

type Props = NativeStackScreenProps<RootStackParamList, 'Menu'>;

interface MenuItem {
  name: string;
  price: string;
}

export default function MenuScreen({route, navigation}: Props) {
  const {restaurantName, cuisine, menu} = route.params;
  const {cart, addToCart, increaseQty, decreaseQty, removeItem} = useCart();

  const getQty = (name: string): number =>
    cart.find(i => i.name === name)?.quantity ?? 0;

  const handleIncrease = (item: MenuItem) => {
    if (getQty(item.name) === 0) {
      addToCart({name: item.name, price: item.price, quantity: 1});
    } else {
      increaseQty(item.name);
    }
  };

  const handleDecrease = (item: MenuItem) => {
    if (getQty(item.name) <= 1) {
      removeItem(item.name);
    } else {
      decreaseQty(item.name);
    }
  };

  const totalItems = cart.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = cart.reduce(
    (sum, i) => sum + parseFloat(i.price) * i.quantity,
    0,
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>
        <View style={styles.headerText}>
          <Text style={styles.title} numberOfLines={1}>{restaurantName}</Text>
          <Text style={styles.cuisine}>{cuisine}</Text>
        </View>
      </View>

      <FlatList
        data={menu}
        keyExtractor={(item, index) => index.toString()}
        contentContainerStyle={styles.list}
        renderItem={({item}) => {
          const qty = getQty(item.name);
          return (
            <View style={styles.card}>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.price}>${item.price}</Text>
              </View>
              <View style={styles.qtyControl}>
                {qty > 0 && (
                  <>
                    <TouchableOpacity
                      style={styles.minusBtn}
                      onPress={() => handleDecrease(item)}>
                      <Text style={styles.minusBtnText}>−</Text>
                    </TouchableOpacity>
                    <Text style={styles.qtyText}>{qty}</Text>
                  </>
                )}
                <TouchableOpacity
                  style={styles.addBtn}
                  onPress={() => handleIncrease(item)}>
                  <Text style={styles.addBtnText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
      />

      {totalItems > 0 && (
        <TouchableOpacity
          style={styles.cartBar}
          onPress={() => navigation.navigate('Cart')}
          activeOpacity={0.92}>
          <View style={styles.cartBadge}>
            <Text style={styles.cartBadgeText}>{totalItems}</Text>
          </View>
          <Text style={styles.cartBarLabel}>View Cart</Text>
          <Text style={styles.cartBarPrice}>${totalPrice.toFixed(2)}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#FAFAF8'},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 56,
    paddingBottom: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    gap: 14,
  },
  back: {color: '#FF6B35', fontSize: 16, fontWeight: '600'},
  headerText: {flex: 1},
  title: {fontSize: 18, fontWeight: '800', color: '#1A1A1A'},
  cuisine: {fontSize: 12, color: '#6B7280', marginTop: 1},
  list: {padding: 16, paddingBottom: 100},
  card: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 18,
    marginBottom: 10,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: {width: 0, height: 2},
    elevation: 3,
  },
  itemInfo: {flex: 1, marginRight: 12},
  itemName: {fontSize: 16, fontWeight: '700', color: '#1A1A1A', marginBottom: 4},
  price: {fontSize: 15, fontWeight: '600', color: '#FF6B35'},
  qtyControl: {flexDirection: 'row', alignItems: 'center', gap: 8},
  minusBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  minusBtnText: {fontSize: 20, fontWeight: '700', color: '#374151', lineHeight: 24},
  addBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#FF6B35',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addBtnText: {fontSize: 20, fontWeight: '700', color: '#fff', lineHeight: 24},
  qtyText: {
    fontSize: 17,
    fontWeight: '700',
    minWidth: 24,
    textAlign: 'center',
    color: '#1A1A1A',
  },
  cartBar: {
    position: 'absolute',
    bottom: 24,
    left: 20,
    right: 20,
    backgroundColor: '#1A1A1A',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: {width: 0, height: 6},
    elevation: 8,
  },
  cartBadge: {
    backgroundColor: '#FF6B35',
    borderRadius: 10,
    minWidth: 26,
    height: 26,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  cartBadgeText: {color: '#fff', fontWeight: '800', fontSize: 13},
  cartBarLabel: {color: '#fff', fontWeight: '800', fontSize: 16},
  cartBarPrice: {color: 'rgba(255,255,255,0.7)', fontWeight: '600', fontSize: 15},
});
