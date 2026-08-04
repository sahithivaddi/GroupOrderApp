/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React from 'react';
import { AuthProvider } from './src/context/AuthContext';
import AppNavigator from './src/navigation/AppNavigator';
import { CartProvider } from './src/context/CartContext';
import { GroupOrderProvider } from './src/context/GroupOrderContext';

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <GroupOrderProvider>
          <AppNavigator />
        </GroupOrderProvider>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
