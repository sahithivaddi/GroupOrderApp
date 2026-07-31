import React, { useEffect, useState } from 'react';

import {
  TouchableOpacity,
  Text,
  View,
  StyleSheet,
  Image,
  FlatList,
  ActivityIndicator,
} from 'react-native';

import { useNavigation } from '@react-navigation/native';
import { getRestaurants, Restaurant } from '../../services/restaurentService';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { RootStackParamList } from '../../navigation/AppNavigator';

export default function Home() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRestaurants();
  }, []);

  const loadRestaurants = async () => {
    try {
      const data = await getRestaurants();

      console.log('Restaurants:', data);

      setRestaurants(data);
    } catch (error) {
      console.log('Firestore Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item }: { item: Restaurant }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() =>
        navigation.navigate('Menu', {
          restaurantId: item.id,
          restaurantName: item.name,
          cuisine: item.cuisine,
          menu: item.menu,
          restaurantRating: item.rating,
        })
      }
    >
      <Image
        source={{
          uri: item.image,
        }}
        style={styles.image}
      />

      <View style={styles.details}>
        <Text style={styles.name}>{item.name}</Text>

        <Text>{item.cuisine}</Text>

        <Text>⭐ {item.rating}</Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={restaurants}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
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

  card: {
    backgroundColor: '#fff',
    borderRadius: 18,
    marginBottom: 20,
    overflow: 'hidden',
    elevation: 5,
  },

  image: {
    width: '100%',
    height: 150,
  },

  details: {
    padding: 20,
  },

  name: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 5,
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
