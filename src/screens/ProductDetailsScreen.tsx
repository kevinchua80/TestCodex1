import React from 'react';
import {View, Text, Image, Button, StyleSheet} from 'react-native';

type Props = {
  product: any;
  onBack: () => void;
};

export default function ProductDetailsScreen({product, onBack}: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.name}>{product.name || 'Unknown product'}</Text>
      <Text>Store: {product.store}</Text>
      <Text>Price: {product.price}</Text>
      {product.photo ? (
        <Image source={{uri: product.photo}} style={styles.image} />
      ) : null}
      <Button title="Back" onPress={onBack} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {padding: 16},
  name: {fontSize: 20, marginBottom: 8},
  image: {width: 200, height: 200, marginTop: 8},
});
