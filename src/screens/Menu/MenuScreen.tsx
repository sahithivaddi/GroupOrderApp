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
import { useNavigation } from '@react-navigation/native';
import GroupOrderModal from '../GroupOrder/GroupOrderModal';

type Props = NativeStackScreenProps<RootStackParamList, 'Menu'>;

interface MenuItem {
  name: string;
  price: string;
}

export default function MenuScreen({ route }: Props) {
  const { restaurantName, menu } = route.params;

  const [menuItems, setMenuItems] = useState<MenuItem[]>(menu);
  const [visible, setVisible] = useState<boolean>(false);
  const groupOrderLink = 'https://goapp.com/group/ABCD123';
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{restaurantName}</Text>

      <FlatList<MenuItem>
        data={menuItems}
        keyExtractor={(item, index) => index.toString()}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View>
              <Text style={styles.itemName}>{item.name}</Text>

              <Text style={styles.price}>${item.price}</Text>
            </View>

            <TouchableOpacity style={styles.addButton}>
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
    padding: 20,
    marginBottom: 15,
    borderRadius: 12,
    backgroundColor: '#fff',
    elevation: 3,
  },

  itemName: {
    fontSize: 18,
    fontWeight: '600',
  },

  price: {
    marginTop: 5,
    fontSize: 16,
  },

  addButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 8,
  },

  addText: {
    color: '#fff',
    fontWeight: '600',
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
