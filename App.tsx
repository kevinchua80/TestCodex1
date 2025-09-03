import React, {useState} from 'react';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import ScannerScreen from './src/screens/ScannerScreen';
import ProductDetailsScreen from './src/screens/ProductDetailsScreen';
import AddProductScreen from './src/screens/AddProductScreen';

type Screen = 'login' | 'register' | 'scanner' | 'details' | 'add';

function App() {
  const [screen, setScreen] = useState<Screen>('login');
  const [token, setToken] = useState<string | null>(null);
  const [product, setProduct] = useState<any>(null);
  const [barcode, setBarcode] = useState('');

  return (
    <SafeAreaProvider>
      {screen === 'login' && (
        <LoginScreen
          onLogin={t => {
            setToken(t);
            setScreen('scanner');
          }}
          onRegister={() => setScreen('register')}
        />
      )}
      {screen === 'register' && (
        <RegisterScreen onRegistered={() => setScreen('login')} />
      )}
      {screen === 'scanner' && token && (
        <ScannerScreen
          token={token}
          onFound={p => {
            setProduct(p);
            setScreen('details');
          }}
          onAdd={code => {
            setBarcode(code);
            setScreen('add');
          }}
        />
      )}
      {screen === 'details' && product && (
        <ProductDetailsScreen
          product={product}
          onBack={() => setScreen('scanner')}
        />
      )}
      {screen === 'add' && token && (
        <AddProductScreen
          token={token}
          barcode={barcode}
          onSubmitted={() => setScreen('scanner')}
        />
      )}
    </SafeAreaProvider>
  );
}

export default App;
