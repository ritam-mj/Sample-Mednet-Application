import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TextInputProps } from 'react-native';
import { theme } from './theme';

interface FormFieldProps extends TextInputProps {
  label?: string;
  placeholder?: string;
  value?: string;
  onChangeText?: (text: string) => void;
  secureTextEntry?: boolean;
  keyboardType?: TextInputProps['keyboardType'];
  autoCapitalize?: TextInputProps['autoCapitalize'];
  error?: string;
  required?: boolean;
  disabled?: boolean;
  style?: any;
  inputStyle?: any;
  labelStyle?: any;
  errorStyle?: any;
}

export default function FormField({
  label,
  placeholder,
  value,
  onChangeText,
  secureTextEntry = false,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
  error,
  required = false,
  disabled = false,
  style,
  inputStyle,
  labelStyle,
  errorStyle,
  ...rest
}: FormFieldProps) {
  const [isFocused, setIsFocused] = useState(false);

  const getInputStyle = () => {
    const baseStyle = theme.components.input.default;
    const focusStyle = isFocused ? theme.components.input.focused : {};
    const errorStyle = error ? theme.components.input.error : {};
    const disabledStyle = disabled ? { opacity: 0.6 } : {};
    
    return [baseStyle, focusStyle, errorStyle, disabledStyle, inputStyle];
  };

  return (
    <View style={[styles.container, style]}>
      {label && (
        <Text style={[styles.label, labelStyle]}>
          {label}
          {required && <Text style={styles.required}> *</Text>}
        </Text>
      )}
      <TextInput
        style={getInputStyle()}
        placeholder={placeholder}
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        editable={!disabled}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        placeholderTextColor={theme.colors.textLight}
        {...rest}
      />
      {error && (
        <Text style={[styles.error, errorStyle]}>{error}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: theme.spacing.md,
  },
  label: {
    fontSize: theme.fonts.sizes.medium,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  required: {
    color: theme.colors.error,
  },
  error: {
    fontSize: theme.fonts.sizes.small,
    color: theme.colors.error,
    marginTop: theme.spacing.xs,
  },
}); 