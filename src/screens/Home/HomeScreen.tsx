import React from 'react';
import {
  TouchableOpacity,
  Text,
  View,
  StyleSheet,
  Image,
  FlatList,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';

export default function Home() {
  const navigation = useNavigation();
  const restaurants = [
    {
      id: '1',
      name: 'Burger king',
      cuisine: 'Burgers • Fries • Shakes',
      rating: '4.4',
      image:
        'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1000',
    },
    {
      id: '2',
      name: 'Chick-fil-A',
      cuisine: 'Chicken Sandwiches • Nuggets • Salads',
      rating: '4.6',
      image:
        'https://www.tastingtable.com/img/gallery/12-facts-you-didnt-know-about-chick-fil-as-chicken/intro-1737573743.webp',
    },
  ];

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('Menu')}
    >
      <Image source={{ uri: item.image }} style={styles.image} />
      <View style={{ padding: 20 }}>
        <Text style={styles.name}>{item.name}</Text>
        <Text>{item.cuisine}</Text>
        <Text>⭐ {item.rating}</Text>
      </View>
    </TouchableOpacity>
  );
  return (
    <View style={styles.container}>
      <View style={styles.container}>
        <FlatList
          data={restaurants}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
        />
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
  name: {
    fontSize: 20,
    fontWeight: '700',
  },
  button: {
    backgroundColor: '#007AFF',
    height: 50,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
