import React from 'react';
import {View, StyleSheet} from 'react-native';
import {RNCamera, BarCodeReadEvent} from 'react-native-camera';
import {API_URL} from '../api';

type Props = {
  token: string;
  onFound: (product: any) => void;
  onAdd: (barcode: string) => void;
};

export default function ScannerScreen({token, onFound, onAdd}: Props) {
  const handleBarCode = async (e: BarCodeReadEvent) => {
    try {
      const res = await fetch(`${API_URL}/product/${e.data}`, {
        headers: {Authorization: `Bearer ${token}`},
      });
      if (res.ok) {
        const product = await res.json();
        onFound(product);
      } else {
        onAdd(e.data);
      }
    } catch {
      onAdd(e.data);
    }
  };

  return (
    <View style={styles.container}>
      <RNCamera
        style={StyleSheet.absoluteFill}
        onBarCodeRead={handleBarCode}
        captureAudio={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1},
});
