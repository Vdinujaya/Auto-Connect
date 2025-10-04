import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, SafeAreaView, Image, ActivityIndicator } from 'react-native';
import React, { useState, useContext } from 'react';
import Colors from '../assets/Colors';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { db, storage } from '../config/firebaseConfig';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { UserDetailContext } from '../context/userDetailContext';
import * as ImagePicker from 'expo-image-picker';

const FLASK_SERVER_URL = 'http://192.168.1.18:5000/predict'; // Replace with your Flask server IP

const CreateVehicleListing = () => {
  const router = useRouter();
  const { userDetail } = useContext(UserDetailContext);
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [location, setLocation] = useState('');
  const [vehicleBrand, setVehicleBrand] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState('');
  const [mileage, setMileage] = useState('');
  const [image, setImage] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [classifying, setClassifying] = useState(false);

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
      classifyVehicle(result.assets[0].uri);
    }
  };

  const classifyVehicle = async (imageUri) => {
    setClassifying(true);
    let localUri = imageUri;
    let filename = localUri.split('/').pop();
    let match = /\.(\w+)$/.exec(filename);
    let type = match ? `image/${match[1]}` : `image`;

    let formData = new FormData();
    formData.append('file', { uri: localUri, name: filename, type });

    try {
      const response = await fetch(FLASK_SERVER_URL, {
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const result = await response.text();
      setVehicleBrand(result); // Auto-fill the vehicle brand with classification result
      alert(`Vehicle classified as: ${result}`);
    } catch (error) {
      console.error('Error classifying image:', error);
      alert('Error classifying vehicle. You can manually enter the brand.');
    } finally {
      setClassifying(false);
    }
  };

  const uploadImage = async () => {
    if (!image) return null;

    setUploading(true);
    try {
      const response = await fetch(image);
      const blob = await response.blob();

      const imageRef = ref(storage, `vehicle-listings/${userDetail?.uid}_${Date.now()}.jpg`);
      await uploadBytes(imageRef, blob);
      const downloadURL = await getDownloadURL(imageRef);
      return downloadURL;
    } catch (error) {
      console.error('Error uploading image:', error);
      alert('Image upload failed. Try again.');
      return null;
    } finally {
      setUploading(false);
    }
  };

  const handleCreateListing = async () => {
    if (!title || !price || !location || !vehicleBrand || !model || !year || !image) {
      alert('Please fill all required fields and add an image!');
      return;
    }

    const imageUrl = await uploadImage();
    if (!imageUrl) return;

    try {
      await addDoc(collection(db, 'vehicleListings'), {
        title,
        description,
        price: parseFloat(price),
        location,
        vehicleBrand,
        model,
        year: parseInt(year),
        mileage: mileage ? parseInt(mileage) : null,
        imageUrl,
        createdBy: userDetail?.uid,
        createdAt: serverTimestamp(),
        status: 'available',
      });
      
      alert('Vehicle listing created successfully!');
      router.push('/vehicleMarketplace');
    } catch (error) {
      console.error('Error creating listing:', error);
      alert('Failed to create listing. Please try again.');
    }
  };

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1 }} style={{ backgroundColor: '#FFFCEF' }}>
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerText}>Create Vehicle</Text>
          <Text style={[styles.headerText, { color: Colors.RED }]}>Listing</Text>
        </View>

        <View style={styles.formContainer}>
          <Text style={styles.title}>Vehicle Details</Text>

          {image && (
            <Image source={{ uri: image }} style={styles.imagePreview} />
          )}
          
          <TouchableOpacity onPress={pickImage} style={styles.imageButton}>
            {classifying ? (
              <ActivityIndicator size="small" color={Colors.WHITE} />
            ) : (
              <Text style={styles.buttonText}>
                {image ? 'Change Image' : 'Add Vehicle Image'}
              </Text>
            )}
          </TouchableOpacity>

          <TextInput
            placeholder="Title * (e.g., '2018 Toyota Camry XSE')"
            onChangeText={setTitle}
            value={title}
            style={styles.input}
            placeholderTextColor="#888"
          />
          
          <TextInput
            placeholder="Vehicle Brand * (e.g., Ford, Toyota, BMW)"
            onChangeText={setVehicleBrand}
            value={vehicleBrand}
            style={styles.input}
            placeholderTextColor="#888"
          />
          
          <TextInput
            placeholder="Model *"
            onChangeText={setModel}
            value={model}
            style={styles.input}
            placeholderTextColor="#888"
          />
          
          <TextInput
            placeholder="Year *"
            onChangeText={setYear}
            value={year}
            style={styles.input}
            placeholderTextColor="#888"
            keyboardType="numeric"
          />
          
          <TextInput
            placeholder="Price * (in USD)"
            onChangeText={setPrice}
            value={price}
            style={styles.input}
            placeholderTextColor="#888"
            keyboardType="numeric"
          />
          
          <TextInput
            placeholder="Mileage (optional)"
            onChangeText={setMileage}
            value={mileage}
            style={styles.input}
            placeholderTextColor="#888"
            keyboardType="numeric"
          />
          
          <TextInput
            placeholder="Location * (City, State)"
            onChangeText={setLocation}
            value={location}
            style={styles.input}
            placeholderTextColor="#888"
          />
          
          <TextInput
            placeholder="Description"
            onChangeText={setDescription}
            value={description}
            style={[styles.input, { height: 100 }]}
            placeholderTextColor="#888"
            multiline
          />

          <TouchableOpacity 
            onPress={handleCreateListing} 
            style={styles.button}
            disabled={uploading || classifying}
          >
            {uploading ? (
              <ActivityIndicator size="small" color={Colors.WHITE} />
            ) : (
              <Text style={styles.buttonText}>Create Listing</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity 
            onPress={() => router.push('/vehicleMarketplace')} 
            style={[styles.button, { backgroundColor: Colors.LIGHT_GRAY, marginTop: 10 }]}
          >
            <Text style={[styles.buttonText, { color: Colors.BLACK }]}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </ScrollView>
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
  formContainer: {
    alignItems: 'center',
  },
  title: {
    fontSize: 30,
    fontFamily: 'rubik-dirt-regular',
    color: Colors.RED,
    marginBottom: 30,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    width: '100%',
    padding: 15,
    fontSize: 16,
    marginBottom: 20,
    borderRadius: 10,
    fontFamily: 'outfit-bold',
    backgroundColor: '#FFFFFF',
  },
  imagePreview: {
    width: '100%',
    height: 200,
    borderRadius: 10,
    marginBottom: 15,
    resizeMode: 'cover',
  },
  imageButton: {
    padding: 15,
    backgroundColor: Colors.BLACK,
    width: '100%',
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 20,
  },
  button: {
    padding: 15,
    backgroundColor: Colors.RED,
    width: '100%',
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    fontFamily: 'outfit-bold',
    fontSize: 18,
    color: Colors.WHITE,
  },
});

export default CreateVehicleListing;