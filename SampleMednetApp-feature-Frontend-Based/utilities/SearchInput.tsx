import React from 'react';
import { TextInput, StyleSheet } from 'react-native';

interface SearchInputProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  [key: string]: any;
}

export default function SearchInput({ value, onChangeText, placeholder, ...rest }: SearchInputProps) {
  return (
    <TextInput
      style={styles.input}
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  input: { borderWidth: 1, borderColor: '#c5d0e6', borderRadius: 8, padding: 12, fontSize: 16, backgroundColor: '#f5f8fd', marginBottom: 8 },
}); 