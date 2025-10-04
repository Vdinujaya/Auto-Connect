import { View, Text, Image, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import React, { useState, useContext } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { storage, db } from './../config/firebaseConfig';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { doc, updateDoc } from 'firebase/firestore';
import { UserDetailContext } from './../context/userDetailContext';
import { useRouter } from 'expo-router';
import Colors from './../assets/Colors';

const ProfilePictureUpload = () => {
  const [image, setImage] = useState(null);
  const [uploading, setUploading] = useState(false);
  const { userDetail, setUserDetail } = useContext(UserDetailContext);
  const router = useRouter();

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled && result.assets?.length > 0) {
      setImage(result.assets[0].uri);
    }
  };

  const uploadImage = async () => {
    if (!image) {
      alert('Please select an image first!');
      return;
    }

    if (!userDetail?.uid) {
      alert('User not authenticated! Please try signing in again.');
      router.push('/signin');
      return;
    }

    setUploading(true);
    try {
      const response = await fetch(image);
      const blob = await response.blob();

      const imageRef = ref(storage, `profilePictures/${userDetail.uid}.jpg`);
      await uploadBytes(imageRef, blob);
      const downloadURL = await getDownloadURL(imageRef);

      // Update Firestore
      await updateDoc(doc(db, 'users', userDetail.email), {
        profilePicture: downloadURL
      });

      // Update local context
      setUserDetail(prev => ({
        ...prev,
        profilePicture: downloadURL
      }));

      // Redirect to vehicle registration
      router.push('/userProfile');
    } catch (error) {
      console.error('Error uploading image: ', error);
      alert('Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerText}>Auto</Text>
        <Text style={[styles.headerText, { color: Colors.RED }]}>Connect</Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>Upload Profile Picture</Text>
        <Text style={styles.subtitle}>Add a profile picture to personalize your account.</Text>

        {image ? (
          <Image source={{ uri: image }} style={styles.image} />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Text style={styles.imagePlaceholderText}>No Image Selected</Text>
          </View>
        )}

        <TouchableOpacity onPress={pickImage} style={styles.button}>
          <Text style={styles.buttonText}>Choose Image</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={uploadImage}
          style={[styles.button, styles.uploadButton]}
          disabled={uploading}
        >
          {uploading ? (
            <ActivityIndicator size="large" color={Colors.WHITE} />
          ) : (
            <Text style={styles.buttonText}>Upload</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFCEF',
    paddingHorizontal: 20,
    paddingTop: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerText: {
    fontFamily: 'rubik-dirt-regular',
    fontSize: 24,
    textAlign: 'center',
  },
  content: {
    alignItems: 'center',
  },
  title: {
    fontSize: 30,
    fontFamily: 'rubik-dirt-regular',
    color: Colors.RED,
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    fontFamily: 'outfit-regular',
    color: Colors.BLACK,
    marginBottom: 30,
    textAlign: 'center',
  },
  image: {
    width: 150,
    height: 150,
    borderRadius: 75,
    marginBottom: 20,
    borderWidth: 3,
    borderColor: Colors.RED,
  },
  imagePlaceholder: {
    width: 150,
    height: 150,
    borderRadius: 75,
    marginBottom: 20,
    borderWidth: 3,
    borderColor: Colors.RED,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.LIGHT_GRAY,
  },
  imagePlaceholderText: {
    fontFamily: 'outfit-regular',
    fontSize: 16,
    color: Colors.BLACK,
    textAlign: 'center',
  },
  button: {
    padding: 15,
    backgroundColor: Colors.RED,
    width: '100%',
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 10,
    shadowColor: Colors.BLACK,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },
  uploadButton: {
    backgroundColor: Colors.BLACK,
  },
  buttonText: {
    fontFamily: 'outfit-bold',
    fontSize: 18,
    color: Colors.WHITE,
  },
});

export default ProfilePictureUpload;