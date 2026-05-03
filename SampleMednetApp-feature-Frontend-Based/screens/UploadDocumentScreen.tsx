import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView, Platform, Alert, Dimensions } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import TopBar from '../utilities/TopBar';

const { width: screenWidth } = Dimensions.get('window');

export default function UploadDocumentScreen({ navigation }: { navigation: any }) {
  const [selectedFiles, setSelectedFiles] = useState<any[]>([]);

  // Placeholder for file picking
  const handlePickDocument = async () => {
    // In a real app, use a file picker here
    // For demo, just add a mock file
    const mockFile = {
      uri: 'file:///mock/path/document.pdf',
      name: `Document_${selectedFiles.length + 1}.pdf`,
    };
    setSelectedFiles(prev => [...prev, mockFile]);
  };

  const handleRemoveFile = (uri: string) => {
    setSelectedFiles(prev => prev.filter(file => file.uri !== uri));
  };

  const handleUpload = () => {
    // No backend logic, just UI
    Alert.alert('Upload', 'Upload functionality is not implemented. This is a frontend demo.');
  };

  return (
    <SafeAreaView style={styles.container}>
      <TopBar
        title="Upload Documents"
        showMenu={false}
        showBack={true}
        onBack={() => navigation.goBack()}
        onMenuPress={() => {}}
        currentProfile={undefined}
        subtitle={undefined}
        onLogout={() => {}}
        style={undefined}
        titleStyle={undefined}
        subtitleStyle={undefined}
      />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <TouchableOpacity style={styles.pickButton} onPress={handlePickDocument}>
          <MaterialIcons name="attach-file" size={22} color="#fff" />
          <Text style={styles.pickButtonText}>Pick Document</Text>
        </TouchableOpacity>
        {selectedFiles.length > 0 && (
          <View style={styles.fileList}>
            {selectedFiles.map((file, idx) => (
              <View key={file.uri || idx} style={styles.fileItem}>
                <MaterialIcons name="insert-drive-file" size={20} color="#23509c" />
                <Text style={styles.fileName} numberOfLines={1} ellipsizeMode="middle">{file.name || file.uri}</Text>
                <TouchableOpacity onPress={() => handleRemoveFile(file.uri)}>
                  <MaterialIcons name="close" size={20} color="#e74c3c" />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}
        <TouchableOpacity style={[styles.uploadButton, selectedFiles.length === 0 && styles.uploadButtonDisabled]} onPress={handleUpload} disabled={selectedFiles.length === 0}>
          <Text style={styles.uploadButtonText}>Upload</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 32,
    paddingBottom: 32,
    minHeight: 400,
    flexGrow: 1,
    justifyContent: 'flex-start',
  },
  pickButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#23509c',
    paddingVertical: 16,
    borderRadius: 8,
    marginBottom: 28,
    width: '100%',
    justifyContent: 'center',
  },
  pickButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  fileList: {
    marginBottom: 28,
    width: '100%',
  },
  fileItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    width: '100%',
  },
  fileName: {
    flex: 1,
    marginLeft: 10,
    color: '#333',
    fontSize: 15,
  },
  uploadButton: {
    backgroundColor: '#23509c',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
    width: '100%',
    marginTop: 8,
  },
  uploadButtonDisabled: {
    backgroundColor: '#b0b8c1',
  },
  uploadButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
}); 