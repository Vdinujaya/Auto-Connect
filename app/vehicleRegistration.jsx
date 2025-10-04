import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, Image, StyleSheet, ScrollView } from 'react-native';
import React, { useState, useContext } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { storage, db } from './../config/firebaseConfig';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { doc, collection, addDoc } from 'firebase/firestore';
import { UserDetailContext } from './../context/userDetailContext';
import { useRouter } from 'expo-router';
import { Picker } from '@react-native-picker/picker';
import Colors from './../assets/Colors';

const FLASK_SERVER_URL = 'http://192.168.1.18:5000/predict'; // Replace with your Flask server IP

const VehicleRegistration = () => {
  const [vehicleType, setVehicleType] = useState('Car');
  const [model, setModel] = useState('');
  const [year, setYear] = useState('');
  const [color, setColor] = useState('');
  const [image, setImage] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [classificationResult, setClassificationResult] = useState('');
  const { userDetail } = useContext(UserDetailContext);
  const router = useRouter();

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
      classifyVehicle(result.assets[0].uri); // Send image to Flask server
    }
  };

  const classifyVehicle = async (imageUri) => {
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
      setClassificationResult(result); // Update classification result in state
      alert(`Vehicle Classification: ${result}`);
    } catch (error) {
      console.error('Error classifying image:', error);
      alert('Error classifying image. Try again.');
    }
  };

  const uploadVehicleImage = async () => {
    if (!image) return null;

    setUploading(true);
    try {
      const response = await fetch(image);
      const blob = await response.blob();

      const imageRef = ref(storage, `vehicles/${userDetail.uid}_${Date.now()}.jpg`);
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

  const registerVehicle = async () => {
    if (!model || !year || !color || !classificationResult) {
      alert('Please fill all fields and classify the vehicle');
      return;
    }

    const imageUrl = await uploadVehicleImage();
    if (!imageUrl) return;

    const vehicleData = {
      vehicleType,
      model,
      year,
      color,
      classificationResult, // Store classification result
      imageUrl,
      ownerId: userDetail.uid,
    };

    try {
      const vehicleRef = collection(db, `users/${userDetail.uid}/vehicles`);
      await addDoc(vehicleRef, vehicleData);
      alert('Vehicle added successfully!');
      router.push('/userProfile');
    } catch (error) {
      console.error('Error saving vehicle:', error);
      alert('Error saving vehicle. Try again.');
    }
  };

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1 }} style={{ backgroundColor: '#FFFCEF' }}>
      <View style={styles.container}>
        <Text style={styles.title}>Register Your Vehicle</Text>

        <Picker
          selectedValue={vehicleType}
          onValueChange={(itemValue) => setVehicleType(itemValue)}
          style={styles.picker}
        >
          <Picker.Item label="Car" value="Car" />
          <Picker.Item label="Motorcycle" value="Motorcycle" />
          <Picker.Item label="Truck" value="Truck" />
          <Picker.Item label="Other" value="Other" />
        </Picker>

        <TextInput placeholder="Model" onChangeText={setModel} style={styles.input} />
        <TextInput placeholder="Year" onChangeText={setYear} keyboardType="numeric" style={styles.input} />
        <TextInput placeholder="Color" onChangeText={setColor} style={styles.input} />

        {image && <Image source={{ uri: image }} style={styles.image} />}
        <TouchableOpacity onPress={pickImage} style={styles.button}>
          <Text style={styles.buttonText}>Choose Vehicle Image</Text>
        </TouchableOpacity>

        <Text style={styles.resultText}>Classification: {classificationResult}</Text>

        <TouchableOpacity onPress={registerVehicle} style={styles.button} disabled={uploading}>
          {uploading ? <ActivityIndicator size="large" color={Colors.WHITE} /> : <Text style={styles.buttonText}>Register Vehicle</Text>}
        </TouchableOpacity>
      </View>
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
  title: {
    fontSize: 30,
    fontFamily: 'rubik-dirt-regular',
    color: Colors.RED,
    marginBottom: 20,
    textAlign: 'center',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    marginBottom: 20,
    backgroundColor: '#FFFFFF',
  },
  picker: {
    width: '100%',
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    width: '100%',
    padding: 15,
    fontSize: 16,
    marginBottom: 20,
    borderRadius: 10,
    fontFamily: 'outfit-regular',
    backgroundColor: '#FFFFFF',
  },
  image: {
    width: '100%',
    height: 200,
    borderRadius: 10,
    marginBottom: 20,
    resizeMode: 'cover',
  },
  imagePlaceholder: {
    width: '100%',
    height: 200,
    borderRadius: 10,
    marginBottom: 20,
    borderWidth: 2,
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

export default VehicleRegistration;