import React, { ReactNode } from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';

interface TabBarProps {
  tabs: string[];
  selectedTab: string;
  onTabPress: (tab: string) => void;
  children?: ReactNode;
}

export default function TabBar({ tabs, selectedTab, onTabPress, children }: TabBarProps) {
  return (
    <View>
      <View style={styles.tabBar}>
        {tabs.map((tab: string) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, selectedTab === tab && styles.activeTab]}
            onPress={() => onTabPress(tab)}
          >
            <Text style={[styles.tabText, selectedTab === tab && styles.activeTabText]}>{tab}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <View style={styles.tabContent}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#e3eaf6',
    justifyContent: 'space-around',
    alignItems: 'center',
    height: 48,
    borderBottomWidth: 1,
    borderBottomColor: '#c5d0e6',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
  },
  activeTab: {
    borderBottomWidth: 3,
    borderBottomColor: '#23509c',
    backgroundColor: '#f5f8fd',
  },
  tabText: {
    fontSize: 16,
    color: '#23509c',
    fontWeight: '500',
  },
  activeTabText: {
    fontWeight: 'bold',
    color: '#23509c',
  },
  tabContent: {
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
}); 