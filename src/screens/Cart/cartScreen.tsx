import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import {useCart} from '../../context/CartContext';

export default function CartScreen({navigation}: any) {
  const {cart, increaseQty, decreaseQty, removeItem} = useCart();

  const total = cart.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0,
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>My Cart</Text>
        <Text style={styles.count}>
          {cart.length} {cart.length === 1 ? 'item' : 'items'}
        </Text>
      </View>

      {cart.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>🛒</Text>
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptySub}>Add items from a restaurant menu</Text>
        </View>
      ) : (
        <FlatList
          data={cart}
          keyExtractor={(item, index) => index.toString()}
          contentContainerStyle={styles.list}
          renderItem={({item}) => (
            <View style={styles.card}>
              <View style={styles.cardTop}>
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={styles.itemPrice}>
                    ${(Number(item.price) * item.quantity).toFixed(2)}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => removeItem(item.name)}
                  hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
                  <Text style={styles.removeText}>✕</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.cardBottom}>
                <Text style={styles.unitPrice}>${item.price} each</Text>
                <View style={styles.qtyRow}>
                  <TouchableOpacity
                    style={styles.qtyBtn}
                    onPress={() => decreaseQty(item.name)}>
                    <Text style={styles.qtyBtnText}>−</Text>
                  </TouchableOpacity>
                  <Text style={styles.qtyVal}>{item.quantity}</Text>
                  <TouchableOpacity
                    style={[styles.qtyBtn, styles.qtyBtnAdd]}
                    onPress={() => increaseQty(item.name)}>
                    <Text style={[styles.qtyBtnText, styles.qtyBtnAddText]}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}
        />
      )}

      {cart.length > 0 && (
        <View style={styles.footer}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalAmount}>${total.toFixed(2)}</Text>
          </View>
          <TouchableOpacity
            style={styles.checkoutBtn}
            onPress={() => navigation.navigate('Checkout')}
            activeOpacity={0.85}>
            <Text style={styles.checkoutText}>Proceed to Checkout</Text>
            <Text style={styles.checkoutArrow}>→</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#FAFAF8'},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 56,
    paddingBottom: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  back: {color: '#FF6B35', fontSize: 16, fontWeight: '600'},
  title: {fontSize: 18, fontWeight: '800', color: '#1A1A1A'},
  count: {fontSize: 13, color: '#6B7280'},
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 80,
  },
  emptyEmoji: {fontSize: 64, marginBottom: 16},
  emptyTitle: {fontSize: 20, fontWeight: '700', color: '#1A1A1A', marginBottom: 6},
  emptySub: {fontSize: 14, color: '#6B7280'},
  list: {padding: 16, paddingBottom: 24},
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: {width: 0, height: 2},
    elevation: 3,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  itemInfo: {flex: 1, marginRight: 12},
  itemName: {fontSize: 16, fontWeight: '700', color: '#1A1A1A', marginBottom: 4},
  itemPrice: {fontSize: 17, fontWeight: '800', color: '#FF6B35'},
  removeText: {fontSize: 14, color: '#B0B8C1', fontWeight: '600'},
  cardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F5F5F5',
  },
  unitPrice: {fontSize: 13, color: '#6B7280'},
  qtyRow: {flexDirection: 'row', alignItems: 'center', gap: 10},
  qtyBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  qtyBtnAdd: {backgroundColor: '#FF6B35'},
  qtyBtnText: {fontSize: 18, fontWeight: '700', color: '#374151', lineHeight: 22},
  qtyBtnAddText: {color: '#fff'},
  qtyVal: {fontSize: 16, fontWeight: '700', minWidth: 24, textAlign: 'center', color: '#1A1A1A'},
  footer: {
    backgroundColor: '#fff',
    padding: 20,
    paddingBottom: 36,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  totalLabel: {fontSize: 16, color: '#6B7280', fontWeight: '500'},
  totalAmount: {fontSize: 26, fontWeight: '800', color: '#1A1A1A'},
  checkoutBtn: {
    backgroundColor: '#FF6B35',
    borderRadius: 14,
    height: 54,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    shadowColor: '#FF6B35',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: {width: 0, height: 4},
    elevation: 6,
  },
  checkoutText: {color: '#fff', fontSize: 16, fontWeight: '700'},
  checkoutArrow: {color: '#fff', fontSize: 18, fontWeight: '700'},
});
