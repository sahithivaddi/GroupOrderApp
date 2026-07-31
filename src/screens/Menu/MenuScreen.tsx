import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import GroupOrderModal from '../GroupOrder/GroupOrderModal';
import { useCart } from '../../context/CartContext';

type Props = NativeStackScreenProps<RootStackParamList, 'Menu'>;

interface MenuItem {
  name: string;
  price: string;
  quantity?: number;
}

export default function MenuScreen({ route, navigation }: Props) {
  const { restaurantName, menu } = route.params;

  const { addToCart } = useCart();

  const [menuItems, setMenuItems] = useState<MenuItem[]>(
    menu.map(item => ({
      ...item,
      quantity: 1,
    })),
  );

  const [visible, setVisible] = useState(false);

  const groupOrderLink = 'https://goapp.com/group/ABCD123';

  const updateQuantity = (index: number, value: number) => {
    setMenuItems(previous =>
      previous.map((item, i) =>
        i === index
          ? {
              ...item,
              quantity: Math.max(1, value),
            }
          : item,
      ),
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{restaurantName}</Text>

      <FlatList
        data={menuItems}
        keyExtractor={(item, index) => index.toString()}
        contentContainerStyle={{ paddingBottom: 100 }}
        renderItem={({ item, index }) => (
          <View style={styles.card}>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemName}>{item.name}</Text>

              <Text style={styles.price}>${item.price}</Text>

              <View style={styles.quantityContainer}>
                <TouchableOpacity
                  style={styles.qtyButton}
                  onPress={() =>
                    updateQuantity(index, (item.quantity || 1) - 1)
                  }
                >
                  <Text style={styles.qtyText}>-</Text>
                </TouchableOpacity>

                <Text style={styles.quantity}>{item.quantity}</Text>

                <TouchableOpacity
                  style={styles.qtyButton}
                  onPress={() =>
                    updateQuantity(index, (item.quantity || 1) + 1)
                  }
                >
                  <Text style={styles.qtyText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity
              style={styles.addButton}
              onPress={() => {
                addToCart({
                  name: item.name,
                  price: item.price,
                  quantity: item.quantity || 1,
                });

                navigation.navigate('Cart');
              }}
            >
              <Text style={styles.addText}>Add</Text>
            </TouchableOpacity>
          </View>
        )}
      />

      <TouchableOpacity
        style={styles.groupButton}
        onPress={() => setVisible(true)}
      >
        <Text style={styles.groupButtonText}>Group Order</Text>
      </TouchableOpacity>

      <GroupOrderModal
        visible={visible}
        groupOrderLink={groupOrderLink}
        onClose={() => setVisible(false)}
      />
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

  card: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 20,
    marginBottom: 15,
    borderRadius: 12,
    elevation: 3,
  },

  itemName: {
    fontSize: 18,
    fontWeight: '600',
  },

  price: {
    marginTop: 5,
    fontSize: 16,
    color: '#444',
  },

  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },

  qtyButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E5E5E5',
    justifyContent: 'center',
    alignItems: 'center',
  },

  qtyText: {
    fontSize: 20,
    fontWeight: 'bold',
  },

  quantity: {
    marginHorizontal: 18,
    fontSize: 18,
    fontWeight: '600',
  },

  addButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    marginLeft: 20,
  },

  addText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },

  groupButton: {
    height: 50,
    backgroundColor: '#007AFF',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },

  groupButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
