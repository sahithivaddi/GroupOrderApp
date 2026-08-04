import React from 'react';
import {View, Text, ActivityIndicator, StyleSheet} from 'react-native';

const SplashScreen = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.emoji}>🍽</Text>
      <Text style={styles.title}>Group Eats</Text>
      <Text style={styles.tagline}>Order together, eat better</Text>
      <ActivityIndicator
        size="small"
        color="rgba(255,255,255,0.7)"
        style={styles.loader}
      />
    </View>
  );
};

export default SplashScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FF6B35',
  },
  emoji: {fontSize: 56, marginBottom: 12},
  title: {
    fontSize: 36,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: -0.5,
    marginBottom: 6,
  },
  tagline: {fontSize: 15, color: 'rgba(255,255,255,0.75)', fontWeight: '400'},
  loader: {marginTop: 48},
});
