import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
export default function  CheckOut()
 { 
  const navigation = useNavigation;
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Order Placed!</Text>
        <Text style={styles.subtitle}>
          Your group order has been placed successfully.
        </Text>
</View>
 
<TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate('Home')}>
          <Text style={styles.addText}>Back to Home</Text>
        </TouchableOpacity>
        </View>
          )}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent:'center',
    padding: 20,
    backgroundColor: '#fff',
  },

  content: {
    alignItems: 'center',
    paddingHorizontal: 24,
   
  },
   title: {
   
    fontSize: 30,
    fontWeight: '700',
    color: '#222',
  },
    subtitle: {
    marginTop: 20,
    textAlign: 'center',
    fontSize: 16,
    color: '#777',
    lineHeight: 24,
  },
    addButton: {
    marginTop: 20,
    backgroundColor: '#007AFF',
    padding:10,
    alignItems:'center',
    textAlign:'center',
    borderRadius: 10,
  },

  addText: {
    color: '#fff',
    fontWeight: '600',
  },
})
