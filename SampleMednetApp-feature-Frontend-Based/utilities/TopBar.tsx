import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ViewStyle, TextStyle } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { theme } from './theme';

declare module 'react-native-vector-icons/MaterialIcons';

interface Profile {
  name: string;
}

interface TopBarProps {
  title?: string;
  showMenu?: boolean;
  showBack?: boolean;
  onBack?: () => void;
  onMenuPress?: () => void;
  currentProfile?: Profile;
  subtitle?: string;
  showLogout?: boolean;
  onLogout?: () => void;
  style?: ViewStyle;
  titleStyle?: TextStyle;
  subtitleStyle?: TextStyle;
}

export default function TopBar({ 
  title = "", 
  showMenu = true, 
  showBack = false, 
  onBack, 
  onMenuPress, 
  currentProfile, 
  subtitle, 
  showLogout = false, 
  onLogout,
  style,
  titleStyle,
  subtitleStyle
}: TopBarProps) {
  return (
    <View style={[styles.topBar, style]}>
      <View style={styles.topBarContent}>
        {showMenu && (
          <TouchableOpacity onPress={onMenuPress} style={styles.menuButton}>
            <Text style={styles.menuIcon}>&#9776;</Text>
          </TouchableOpacity>
        )}
        {showBack && (
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <MaterialIcons name="arrow-back" size={28} color={theme.colors.background} />
          </TouchableOpacity>
        )}
        <View style={styles.titleContainer}>
          {title && <Text style={[styles.topBarTitle, titleStyle]}>{title}</Text>}
          {subtitle && (
            <Text style={[styles.subtitle, subtitleStyle]}>{subtitle}</Text>
          )}
          {currentProfile && !title && (
            <Text style={[styles.profileName, titleStyle]}>Hi, {currentProfile.name}</Text>
          )}
        </View>
        {showLogout && (
          <TouchableOpacity onPress={onLogout} style={styles.logoutButton}>
            <MaterialIcons name="logout" size={24} color={theme.colors.background} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    width: '100%',
    backgroundColor: theme.colors.primary,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    marginTop: 25,
    marginBottom: 0,
  },
  topBarContent: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.md,
    justifyContent: 'flex-start',
  },
  menuButton: {
    marginRight: theme.spacing.md,
    padding: theme.spacing.xs,
    borderRadius: theme.borderRadius.small,
  },
  menuIcon: {
    fontSize: 28,
    color: theme.colors.background,
    fontWeight: 'bold',
  },
  backButton: {
    marginRight: theme.spacing.md,
    padding: theme.spacing.xs,
    borderRadius: theme.borderRadius.small,
  },
  logoutButton: {
    marginLeft: theme.spacing.md,
    padding: theme.spacing.xs,
    borderRadius: theme.borderRadius.small,
  },
  titleContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarTitle: {
    color: theme.colors.background,
    fontSize: theme.fonts.sizes.xxlarge,
    fontWeight: 'bold',
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  subtitle: {
    color: theme.colors.background,
    fontSize: theme.fonts.sizes.small,
    marginTop: theme.spacing.xs,
    textAlign: 'center',
    fontWeight: '400',
  },
  profileName: {
    color: theme.colors.background,
    fontSize: theme.fonts.sizes.xxlarge,
    fontWeight: 'bold',
    letterSpacing: 0.5,
    textAlign: 'center',
  },
}); 