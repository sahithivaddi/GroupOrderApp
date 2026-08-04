import React, {useContext, useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  SectionList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../navigation/AppNavigator';
import {AuthContext} from '../../context/AuthContext';
import {useGroupOrder} from '../../context/GroupOrderContext';
import {getRestaurants} from '../../services/restaurentService';
import {GroupOrderItem} from '../../services/groupOrderService';

type GroupMenuRouteProp = RouteProp<RootStackParamList, 'GroupMenu'>;

interface MenuItem {
  id: string;
  name: string;
  price: number;
  description: string;
}

interface MenuSection {
  title: string;
  data: MenuItem[];
}

export default function GroupMenuScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<GroupMenuRouteProp>();
  const {groupId} = route.params;
  const {user} = useContext(AuthContext);
  const {activeGroup, updateMyItems} = useGroupOrder();
  const [sections, setSections] = useState<MenuSection[]>([]);
  const [menuLoading, setMenuLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getRestaurants()
      .then(restaurants => {
        const s: MenuSection[] = restaurants.map(r => ({
          title: r.name,
          data: r.menu.map((item, idx) => ({
            id: `${r.id}_${idx}`,
            name: item.name,
            price: parseFloat(item.price),
            description: r.cuisine,
          })),
        }));
        setSections(s);
      })
      .catch(e => console.log('Menu load error:', e))
      .finally(() => setMenuLoading(false));
  }, []);

  if (!activeGroup || menuLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#FF6B35" />
      </View>
    );
  }

  const myItems: GroupOrderItem[] =
    activeGroup.members[user?.uid ?? '']?.items ?? [];

  const getQty = (itemId: string): number =>
    myItems.find(i => i.id === itemId)?.quantity ?? 0;

  const changeQty = async (item: MenuItem, delta: number) => {
    if (!user) return;
    const current = getQty(item.id);
    const newQty = current + delta;
    let updated: GroupOrderItem[];

    if (newQty <= 0) {
      updated = myItems.filter(i => i.id !== item.id);
    } else if (current === 0) {
      updated = [
        ...myItems,
        {
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: 1,
          emoji: '🍽',
        },
      ];
    } else {
      updated = myItems.map(i =>
        i.id === item.id ? {...i, quantity: newQty} : i,
      );
    }

    setSaving(true);
    try {
      await updateMyItems(user.uid, updated);
    } catch (e: any) {
      Alert.alert('Error saving items', e.message);
    } finally {
      setSaving(false);
    }
  };

  const myTotal = myItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const myItemCount = myItems.reduce((sum, i) => sum + i.quantity, 0);

  const renderItem = ({item}: {item: MenuItem}) => {
    const qty = getQty(item.id);
    return (
      <View style={styles.menuCard}>
        <View style={styles.itemInfo}>
          <Text style={styles.itemName}>{item.name}</Text>
          <Text style={styles.itemDesc}>{item.description}</Text>
          <Text style={styles.itemPrice}>${item.price.toFixed(2)}</Text>
        </View>
        <View style={styles.qtyControl}>
          {qty > 0 && (
            <>
              <TouchableOpacity
                style={styles.minusBtn}
                onPress={() => changeQty(item, -1)}>
                <Text style={styles.minusBtnText}>−</Text>
              </TouchableOpacity>
              <Text style={styles.qtyText}>{qty}</Text>
            </>
          )}
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => changeQty(item, 1)}>
            <Text style={styles.addBtnText}>+</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.navigate('GroupOrder', {groupId})}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Menu</Text>
        {saving && <Text style={styles.saving}>saving...</Text>}
      </View>

      <SectionList
        sections={sections}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        renderSectionHeader={({section: {title}}) => (
          <Text style={styles.sectionHeader}>{title}</Text>
        )}
        contentContainerStyle={styles.list}
        stickySectionHeadersEnabled={false}
      />

      {myItemCount > 0 && (
        <View style={styles.cartBar}>
          <Text style={styles.cartBarText}>
            {myItemCount} {myItemCount === 1 ? 'item' : 'items'} · $
            {myTotal.toFixed(2)}
          </Text>
          <TouchableOpacity
            onPress={() => navigation.navigate('GroupOrder', {groupId})}>
            <Text style={styles.cartBarAction}>View Group →</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#f5f5f5'},
  center: {flex: 1, justifyContent: 'center', alignItems: 'center'},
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
  title: {fontSize: 20, fontWeight: '700', flex: 1, color: '#1a1a1a'},
  saving: {fontSize: 12, color: '#bbb'},
  list: {padding: 16, paddingBottom: 120},
  sectionHeader: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1a1a1a',
    backgroundColor: '#f5f5f5',
    paddingVertical: 8,
    paddingHorizontal: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  menuCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: {width: 0, height: 1},
    elevation: 2,
  },
  itemInfo: {flex: 1, marginRight: 12},
  itemName: {fontSize: 16, fontWeight: '700', color: '#1a1a1a', marginBottom: 2},
  itemDesc: {fontSize: 12, color: '#888', marginBottom: 4},
  itemPrice: {fontSize: 15, fontWeight: '600', color: '#FF6B35'},
  qtyControl: {flexDirection: 'row', alignItems: 'center', gap: 6},
  minusBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#e8e8e8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  minusBtnText: {fontSize: 20, fontWeight: '700', color: '#333', lineHeight: 24},
  addBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FF6B35',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addBtnText: {fontSize: 20, fontWeight: '700', color: '#fff', lineHeight: 24},
  qtyText: {
    fontSize: 16,
    fontWeight: '700',
    minWidth: 24,
    textAlign: 'center',
    color: '#1a1a1a',
  },
  cartBar: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: '#1a1a1a',
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cartBarText: {color: '#fff', fontWeight: '700', fontSize: 15},
  cartBarAction: {color: '#FF6B35', fontWeight: '700', fontSize: 15},
});
