import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../navigation/AppNavigator';
import {loginUser} from '../../firebase/FirebaseAuthentication';

export default function LoginScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim()) {
      Alert.alert('Missing email', 'Please enter your email address');
      return;
    }
    if (!password.trim()) {
      Alert.alert('Missing password', 'Please enter your password');
      return;
    }
    setLoading(true);
    try {
      await loginUser(email, password);
    } catch (error: any) {
      Alert.alert('Login Failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {/* Hero */}
      <View style={styles.hero}>
        <Text style={styles.heroEmoji}>🍽</Text>
        <Text style={styles.heroTitle}>Group Eats</Text>
        <Text style={styles.heroSub}>Order together, eat better</Text>
      </View>

      {/* Form card */}
      <ScrollView
        style={styles.card}
        contentContainerStyle={styles.cardContent}
        keyboardShouldPersistTaps="handled">
        <Text style={styles.formTitle}>Welcome back</Text>
        <Text style={styles.formSub}>Sign in to your account</Text>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            placeholder="you@example.com"
            placeholderTextColor="#B0B8C1"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            placeholder="••••••••"
            placeholderTextColor="#B0B8C1"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />
        </View>

        <TouchableOpacity
          style={[styles.btn, loading && styles.btnDisabled]}
          onPress={handleLogin}
          disabled={loading}
          activeOpacity={0.85}>
          <Text style={styles.btnText}>{loading ? 'Signing in...' : 'Sign In'}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => navigation.navigate('Signup')}
          style={styles.linkRow}>
          <Text style={styles.linkText}>Don't have an account? </Text>
          <Text style={styles.link}>Sign Up</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: '#FF6B35'},
  hero: {
    flex: 0.38,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 40,
  },
  heroEmoji: {fontSize: 48, marginBottom: 8},
  heroTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: -0.5,
  },
  heroSub: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.75)',
    marginTop: 4,
  },
  card: {
    flex: 0.62,
    backgroundColor: '#FAFAF8',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  cardContent: {padding: 28, paddingBottom: 48},
  formTitle: {fontSize: 24, fontWeight: '800', color: '#1A1A1A', marginBottom: 4},
  formSub: {fontSize: 14, color: '#6B7280', marginBottom: 28},
  inputGroup: {marginBottom: 18},
  label: {fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 6},
  input: {
    height: 52,
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 15,
    color: '#1A1A1A',
  },
  btn: {
    backgroundColor: '#FF6B35',
    height: 54,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 20,
    shadowColor: '#FF6B35',
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: {width: 0, height: 6},
    elevation: 6,
  },
  btnDisabled: {opacity: 0.6},
  btnText: {color: '#fff', fontSize: 16, fontWeight: '700'},
  linkRow: {flexDirection: 'row', justifyContent: 'center', alignItems: 'center'},
  linkText: {fontSize: 14, color: '#6B7280'},
  link: {fontSize: 14, color: '#FF6B35', fontWeight: '700'},
});
