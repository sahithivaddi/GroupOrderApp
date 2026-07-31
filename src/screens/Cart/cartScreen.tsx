import React from 'react';

import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import { useCart } from '../../context/CartContext';

export default function CartScreen({ navigation }: any) {
  const { cart, increaseQty, decreaseQty, removeItem } = useCart();

  const total = cart.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0,
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Cart</Text>

      {cart.length === 0 ? (
        <Text style={styles.empty}>Your cart is empty</Text>
      ) : (
        <FlatList
          data={cart}
          keyExtractor={(item, index) => index.toString()}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{item.name}</Text>

                <Text style={styles.price}>${item.price}</Text>
              </View>

              <View style={styles.quantityRow}>
                <TouchableOpacity
                  style={styles.qtyButton}
                  onPress={() => decreaseQty(item.name)}
                >
                  <Text style={styles.qtyText}>-</Text>
                </TouchableOpacity>

                <Text style={styles.quantity}>{item.quantity}</Text>

                <TouchableOpacity
                  style={styles.qtyButton}
                  onPress={() => increaseQty(item.name)}
                >
                  <Text style={styles.qtyText}>+</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity onPress={() => removeItem(item.name)}>
                <Text style={styles.remove}>Remove</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      )}

      <View style={styles.bottom}>
        <Text style={styles.total}>Total: ${total.toFixed(2)}</Text>

        <TouchableOpacity
          style={styles.checkoutButton}
          disabled={cart.length === 0}
          onPress={() => navigation.navigate('Checkout')}
        >
          <Text style={styles.checkoutText}>Proceed to Checkout</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,

    padding: 20,

    backgroundColor: '#fff',
  },

  title: {
    fontSize: 26,

    fontWeight: 'bold',

    marginBottom: 20,
  },

  empty: {
    textAlign: 'center',

    marginTop: 50,

    fontSize: 18,

    color: 'gray',
  },

  card: {
    backgroundColor: '#f7f7f7',

    padding: 15,

    borderRadius: 12,

    marginBottom: 15,
  },

  itemInfo: {
    marginBottom: 10,
  },

  itemName: {
    fontSize: 18,

    fontWeight: '600',
  },

  price: {
    marginTop: 5,

    fontSize: 16,
  },

  quantityRow: {
    flexDirection: 'row',

    alignItems: 'center',

    marginVertical: 10,
  },

  qtyButton: {
    width: 35,

    height: 35,

    borderRadius: 18,

    backgroundColor: '#ddd',

    justifyContent: 'center',

    alignItems: 'center',
  },

  qtyText: {
    fontSize: 22,

    fontWeight: 'bold',
  },

  quantity: {
    marginHorizontal: 20,

    fontSize: 18,

    fontWeight: '600',
  },

  remove: {
    color: 'red',

    marginTop: 5,
  },

  bottom: {
    borderTopWidth: 1,

    borderColor: '#ddd',

    paddingTop: 15,
  },

  total: {
    fontSize: 22,

    fontWeight: 'bold',

    marginBottom: 15,
  },

  checkoutButton: {
    backgroundColor: '#007AFF',

    padding: 15,

    borderRadius: 10,

    alignItems: 'center',
  },

  checkoutText: {
    color: '#fff',

    fontSize: 16,

    fontWeight: 'bold',
  },
});
