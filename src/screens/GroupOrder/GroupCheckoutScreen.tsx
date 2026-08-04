import React, {useContext, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../navigation/AppNavigator';
import {AuthContext} from '../../context/AuthContext';
import {useGroupOrder} from '../../context/GroupOrderContext';
import {checkoutGroupOrder, GroupMember} from '../../services/groupOrderService';

type GroupCheckoutRouteProp = RouteProp<RootStackParamList, 'GroupCheckout'>;

export default function GroupCheckoutScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<GroupCheckoutRouteProp>();
  const {groupId} = route.params;
  const {user} = useContext(AuthContext);
  const {activeGroup, clearGroup} = useGroupOrder();
  const [placing, setPlacing] = useState(false);
  const [placed, setPlaced] = useState(false);

  if (!activeGroup) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#FF6B35" />
      </View>
    );
  }

  if (user?.uid !== activeGroup.hostId) {
    return (
      <View style={styles.center}>
        <Text style={styles.accessDenied}>🔒 Host only</Text>
      </View>
    );
  }

  const members = Object.entries(activeGroup.members) as [
    string,
    GroupMember,
  ][];

  const getMemberTotal = (member: GroupMember) =>
    member.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const grandTotal = members.reduce(
    (sum, [, m]) => sum + getMemberTotal(m),
    0,
  );

  const handlePlaceOrder = async () => {
    setPlacing(true);
    try {
      await checkoutGroupOrder(groupId);
      setPlaced(true);
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setPlacing(false);
    }
  };

  if (placed) {
    return (
      <View style={styles.successContainer}>
        <Text style={styles.successEmoji}>🎉</Text>
        <Text style={styles.successTitle}>Order Placed!</Text>
        <Text style={styles.successSub}>
          Your group order has been confirmed.
        </Text>
        <TouchableOpacity
          style={styles.homeBtn}
          onPress={() => {
            clearGroup();
            navigation.navigate('Home');
          }}>
          <Text style={styles.homeBtnText}>Back to Home</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.navigate('GroupOrder', {groupId})}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Order Summary</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {members.map(([uid, member]) => {
          const memberTotal = getMemberTotal(member);
          const isHost = uid === activeGroup.hostId;
          return (
            <View key={uid} style={styles.memberCard}>
              <View style={styles.memberHeader}>
                <Text style={styles.memberName} numberOfLines={1}>
                  {isHost ? '👑 ' : '👤 '}
                  {member.email}
                </Text>
                <Text style={styles.memberTotal}>
                  ${memberTotal.toFixed(2)}
                </Text>
              </View>
              {member.items.length === 0 ? (
                <Text style={styles.noItems}>No items added</Text>
              ) : (
                member.items.map((item, i) => (
                  <View key={i} style={styles.itemRow}>
                    <Text style={styles.itemEmoji}>{item.emoji}</Text>
                    <Text style={styles.itemName}>{item.name}</Text>
                    <Text style={styles.itemQty}>×{item.quantity}</Text>
                    <Text style={styles.itemPrice}>
                      ${(item.price * item.quantity).toFixed(2)}
                    </Text>
                  </View>
                ))
              )}
            </View>
          );
        })}

        <View style={styles.grandTotalCard}>
          <Text style={styles.grandTotalLabel}>Grand Total</Text>
          <Text style={styles.grandTotalAmount}>${grandTotal.toFixed(2)}</Text>
        </View>
      </ScrollView>

      <TouchableOpacity
        style={[styles.placeOrderBtn, placing && styles.disabled]}
        onPress={handlePlaceOrder}
        disabled={placing}>
        <Text style={styles.placeOrderText}>
          {placing
            ? 'Placing Order...'
            : `Place Order · $${grandTotal.toFixed(2)}`}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#f5f5f5'},
  center: {flex: 1, justifyContent: 'center', alignItems: 'center'},
  accessDenied: {fontSize: 18, color: '#888'},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 56,
    paddingBottom: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    gap: 12,
  },
  back: {color: '#FF6B35', fontSize: 16},
  title: {fontSize: 20, fontWeight: '700', color: '#1a1a1a'},
  content: {padding: 16, paddingBottom: 120},
  memberCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: {width: 0, height: 1},
    elevation: 2,
  },
  memberHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  memberName: {fontSize: 14, fontWeight: '700', color: '#1a1a1a', flex: 1},
  memberTotal: {fontSize: 15, fontWeight: '700', color: '#FF6B35'},
  noItems: {fontSize: 13, color: '#bbb', fontStyle: 'italic'},
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
    gap: 8,
  },
  itemEmoji: {fontSize: 18},
  itemName: {flex: 1, fontSize: 14, color: '#333'},
  itemQty: {fontSize: 13, color: '#999'},
  itemPrice: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    minWidth: 55,
    textAlign: 'right',
  },
  grandTotalCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 14,
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  grandTotalLabel: {color: '#fff', fontSize: 16, fontWeight: '600'},
  grandTotalAmount: {color: '#FF6B35', fontSize: 26, fontWeight: '800'},
  placeOrderBtn: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    right: 20,
    backgroundColor: '#FF6B35',
    borderRadius: 14,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeOrderText: {color: '#fff', fontSize: 17, fontWeight: '700'},
  disabled: {opacity: 0.6},
  successContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    backgroundColor: '#fff',
  },
  successEmoji: {fontSize: 64, marginBottom: 16},
  successTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  successSub: {
    fontSize: 15,
    color: '#888',
    marginBottom: 40,
    textAlign: 'center',
  },
  homeBtn: {
    backgroundColor: '#FF6B35',
    paddingHorizontal: 40,
    paddingVertical: 16,
    borderRadius: 12,
  },
  homeBtnText: {color: '#fff', fontSize: 16, fontWeight: '700'},
});
