import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { theme } from './theme';

interface CustomButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  style?: any;
  textStyle?: any;
  [key: string]: any;
}

export default function CustomButton({ 
  title, 
  onPress, 
  variant = 'primary', // 'primary', 'secondary', 'outline'
  size = 'medium', // 'small', 'medium', 'large'
  disabled = false,
  style, 
  textStyle,
  ...rest 
}: CustomButtonProps) {
  const getButtonStyle = () => {
    const baseStyle = theme.components.button[variant] || theme.components.button.primary;
    const sizeStyle = getSizeStyle();
    const disabledStyle = disabled ? { opacity: 0.6 } : {};
    
    return [baseStyle, sizeStyle, disabledStyle, style];
  };

  const getSizeStyle = () => {
    switch (size) {
      case 'small':
        return {
          paddingVertical: theme.spacing.sm,
          paddingHorizontal: theme.spacing.md,
        };
      case 'large':
        return {
          paddingVertical: theme.spacing.lg,
          paddingHorizontal: theme.spacing.xl,
        };
      default:
        return {
          paddingVertical: theme.spacing.md,
          paddingHorizontal: theme.spacing.lg,
        };
    }
  };

  const getTextStyle = () => {
    const baseTextStyle = theme.typography.button;
    const sizeTextStyle = getTextSizeStyle();
    
    return [baseTextStyle, sizeTextStyle, textStyle];
  };

  const getTextSizeStyle = () => {
    switch (size) {
      case 'small':
        return { fontSize: theme.fonts.sizes.small };
      case 'large':
        return { fontSize: theme.fonts.sizes.large };
      default:
        return { fontSize: theme.fonts.sizes.medium };
    }
  };

  return (
    <TouchableOpacity 
      style={getButtonStyle()} 
      onPress={onPress} 
      disabled={disabled}
      {...rest}
    >
      <Text style={getTextStyle()}>{title}</Text>
    </TouchableOpacity>
  );
} 