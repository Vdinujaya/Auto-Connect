import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import React, { useState, useContext, useEffect } from 'react';
import Colors from '../assets/Colors';
import { useRouter } from 'expo-router';
import { db } from '../config/firebaseConfig';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { UserDetailContext } from '../context/userDetailContext';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';

const CreateEvent = () => {
  const router = useRouter();
  const { userDetail } = useContext(UserDetailContext);

  const [eventName, setEventName] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState({
    coordinates: null,
    address: ''
  });
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [vehicleBrand, setVehicleBrand] = useState('');
  const [maxParticipants, setMaxParticipants] = useState('');
  const [mapRegion, setMapRegion] = useState(null);
  const [marker, setMarker] = useState(null);

  const getAddressFromCoords = async (latitude, longitude) => {
    try {
      const address = await Location.reverseGeocodeAsync({ latitude, longitude });
      if (address.length > 0) {
        const addr = `${address[0].name || ''} ${address[0].street || ''}, ${address[0].city || ''}`;
        return addr;
      }
      return `${latitude},${longitude}`;
    } catch (error) {
      console.error('Error getting address:', error);
      return `${latitude},${longitude}`;
    }
  };

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        alert('Permission to access location was denied');
        return;
      }

      let currentLocation = await Location.getCurrentPositionAsync({});
      const region = {
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      };
      setMapRegion(region);
      setMarker({
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
      });
      
      const address = await getAddressFromCoords(
        currentLocation.coords.latitude, 
        currentLocation.coords.longitude
      );
      
      setLocation({
        coordinates: {
          latitude: currentLocation.coords.latitude,
          longitude: currentLocation.coords.longitude,
        },
        address: address
      });
    })();
  }, []);

  const handleCreateEvent = async () => {
    if (!eventName || !vehicleBrand || !date || !time || !marker) {
      alert('Please fill all required fields!');
      return;
    }

    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(date)) {
      alert('Please enter the date in YYYY-MM-DD format.');
      return;
    }

    try {
      await addDoc(collection(db, 'events'), {
        eventName,
        description,
        location: {
          coordinates: {
            latitude: marker.latitude,
            longitude: marker.longitude,
          },
          address: location.address
        },
        date,
        time,
        vehicleBrand,
        maxParticipants: maxParticipants || 0,
        createdBy: userDetail?.uid,
        createdAt: serverTimestamp(),
        participants: [],
      });

      alert('Event created successfully!');
      router.push('/home');
    } catch (error) {
      console.error('Error creating event:', error);
      alert('Failed to create event. Please try again.');
    }
  };

  const handleMapPress = async (e) => {
    const coords = e.nativeEvent.coordinate;
    setMarker(coords);
    const address = await getAddressFromCoords(coords.latitude, coords.longitude);
    setLocation({
      coordinates: coords,
      address: address
    });
  };

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1 }} style={{ backgroundColor: '#FFFCEF' }}>
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerText}>Create Vehicle</Text>
          <Text style={[styles.headerText, { color: Colors.RED }]}>Meetup</Text>
        </View>

        <View style={styles.formContainer}>
          <Text style={styles.title}>Event Details</Text>

          <TextInput
            placeholder="Event Name *"
            onChangeText={setEventName}
            style={styles.input}
            placeholderTextColor="#888"
          />

          <TextInput
            placeholder="Vehicle Brand * (e.g., Ford, Toyota, BMW)"
            onChangeText={setVehicleBrand}
            style={styles.input}
            placeholderTextColor="#888"
          />

          <TextInput
            placeholder="Date * (YYYY-MM-DD)"
            onChangeText={setDate}
            style={styles.input}
            placeholderTextColor="#888"
          />

          <TextInput
            placeholder="Time * (e.g., 14:00)"
            onChangeText={setTime}
            style={styles.input}
            placeholderTextColor="#888"
          />

          <TextInput
            placeholder="Description"
            onChangeText={setDescription}
            style={[styles.input, { height: 100 }]}
            placeholderTextColor="#888"
            multiline
          />

          <TextInput
            placeholder="Max Participants (leave empty for no limit)"
            onChangeText={setMaxParticipants}
            style={styles.input}
            placeholderTextColor="#888"
            keyboardType="numeric"
          />

          <Text style={{ fontSize: 16, fontFamily: 'outfit-bold', marginBottom: 10 }}>
            Select Location on Map *
          </Text>

          {mapRegion && (
            <MapView
              style={styles.map}
              region={mapRegion}
              onPress={handleMapPress}
            >
              {marker && <Marker coordinate={marker} />}
            </MapView>
          )}

          {location.address !== '' && (
            <Text style={{ marginVertical: 10, fontFamily: 'outfit-regular' }}>
              Selected: {location.address}
            </Text>
          )}

          <TouchableOpacity onPress={handleCreateEvent} style={styles.button}>
            <Text style={styles.buttonText}>Create Meetup</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.push('/home')}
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
  map: {
    width: '100%',
    height: 300,
    borderRadius: 10,
    marginBottom: 10,
  },
});

export default CreateEvent;