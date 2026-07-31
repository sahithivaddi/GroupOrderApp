import {
  getFirestore,
  collection,
  getDocs,
} from '@react-native-firebase/firestore';

export interface MenuItem {
  name: string;
  price: string;
}

export interface Restaurant {
  id: string;
  name: string;
  cuisine: string;
  rating: number;
  image: string;
  menu: MenuItem[];
}

const db = getFirestore();

export const getRestaurants = async (): Promise<Restaurant[]> => {
  const snapshot = await getDocs(collection(db, 'Restaurants'));

  return snapshot.docs.map(doc => {
    const data = doc.data();

    return {
      id: doc.id,
      name: data.name,
      cuisine: data.cuisine,
      rating: data.rating,
      image: data.image,
      menu: data.menu || [],
    };
  });
};
