import React, {useContext} from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import SplashScreen from '../screens/Splash/SplashScreen';
import LoginScreen from '../screens/Login/LoginScreen';
import SignupScreen from '../screens/Auth/SignupScreen';
import HomeScreen from '../screens/Home/HomeScreen';
import MenuScreen from '../screens/Menu/MenuScreen';
import {AuthContext} from '../context/AuthContext';
import CartScreen from '../screens/Cart/cartScreen';
import CheckOut from '../screens/Checkout/CheckOutScreen';
import GroupOrderScreen from '../screens/GroupOrder/GroupOrderScreen';
import GroupMenuScreen from '../screens/GroupOrder/GroupMenuScreen';
import GroupCheckoutScreen from '../screens/GroupOrder/GroupCheckoutScreen';

export type RootStackParamList = {
  Login: undefined;
  Signup: undefined;
  Home: undefined;
  Menu: {
    restaurantId: string;
    restaurantName: string;
    restaurantRating: number;
    cuisine: string;
    menu: {name: string; price: string}[];
  };
  Cart: undefined;
  Checkout: undefined;
  GroupOrder: {groupId: string};
  GroupMenu: {groupId: string};
  GroupCheckout: {groupId: string};
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const AppNavigator = () => {
  const {user, loading} = useContext(AuthContext);

  if (loading) {
    return <SplashScreen />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName={user ? 'Home' : 'Login'}
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
        }}>
        {!user ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Signup" component={SignupScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="Menu" component={MenuScreen} />
            <Stack.Screen name="Cart" component={CartScreen} />
            <Stack.Screen name="Checkout" component={CheckOut} />
            <Stack.Screen name="GroupOrder" component={GroupOrderScreen} />
            <Stack.Screen name="GroupMenu" component={GroupMenuScreen} />
            <Stack.Screen
              name="GroupCheckout"
              component={GroupCheckoutScreen}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
