import { View, Text, Image, StyleSheet, ScrollView, FlatList } from 'react-native';
import React, { useEffect, useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import Colors from '../assets/Colors';
import { db } from '../config/firebaseConfig';
import { collection, query, getDocs, doc, getDoc } from 'firebase/firestore';
import Header from '../components/Home/HeaderBack';

const PersonDetails = () => {
  const { user } = useLocalSearchParams();
  const [vehicles, setVehicles] = useState([]);
  const [userDetails, setUserDetails] = useState(JSON.parse(user));

  // Fetch profile picture from Firestore if not included in the user object
  useEffect(() => {
    const fetchProfilePicture = async () => {
      try {
        if (!userDetails.profilePicture && userDetails.email) {
          const userDocRef = doc(db, 'users', userDetails.email);
          const userDoc = await getDoc(userDocRef);
          if (userDoc.exists()) {
            const userData = userDoc.data();
            setUserDetails((prev) => ({ ...prev, profilePicture: userData.profilePicture }));
          }
        }
      } catch (error) {
        console.error('Error fetching profile picture:', error);
      }
    };

    fetchProfilePicture();
  }, [userDetails.email]);

  // Fetch vehicles associated with the user
  useEffect(() => {
    const fetchVehicles = async () => {
      try {
        const vehiclesRef = collection(db, `users/${userDetails.uid}/vehicles`);
        const q = query(vehiclesRef);
        const querySnapshot = await getDocs(q);
        const vehiclesData = querySnapshot.docs.map((doc) => doc.data());
        setVehicles(vehiclesData);
      } catch (error) {
        console.error('Error fetching vehicles:', error);
      }
    };

    fetchVehicles();
  }, [userDetails.uid]);

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1 }} style={{ backgroundColor: '#FFFCEF' }}>
      <View style={styles.container}>
        <Header />

        <View style={styles.content}>
          {userDetails.profilePicture ? (
            <Image source={{ uri: userDetails.profilePicture }} style={styles.profileImage} />
          ) : (
            <View style={styles.profileImagePlaceholder}>
              <Text style={styles.profileImagePlaceholderText}>No Image</Text>
            </View>
          )}

          <Text style={styles.userName}>{userDetails.name}</Text>

          <Text style={styles.detailText}>Email: {userDetails.email}</Text>

          <Text style={styles.detailText}>Mobile: {userDetails.mobile}</Text>

          <Text style={styles.detailText}>Member: {userDetails.member ? 'Yes' : 'No'}</Text>

          <Text style={styles.sectionTitle}>Vehicles</Text>
          {vehicles.length > 0 ? (
            <FlatList
              data={vehicles}
              horizontal
              keyExtractor={(item, index) => index.toString()}
              renderItem={({ item }) => (
                <View style={styles.vehicleImageContainer}>
                  <Image source={{ uri: item.imageUrl }} style={styles.vehicleImage} />
                  <Text style={styles.vehicleText}>
                    {item.model} ({item.year})
                  </Text>
                </View>
              )}
            />
          ) : (
            <Text style={styles.noVehiclesText}>No vehicles registered.</Text>
          )}
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFCEF',
    paddingHorizontal: 20,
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
  profileImage: {
    width: 150,
    height: 150,
    borderRadius: 75,
    marginBottom: 20,
    borderWidth: 3,
    borderColor: Colors.RED,
  },
  profileImagePlaceholder: {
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
  profileImagePlaceholderText: {
    fontFamily: 'outfit-regular',
    fontSize: 16,
    color: Colors.BLACK,
  },
  userName: {
    fontFamily: 'outfit-bold',
    fontSize: 24,
    color: Colors.BLACK,
    marginBottom: 10,
  },
  detailText: {
    fontFamily: 'outfit-regular',
    fontSize: 18,
    color: Colors.BLACK,
    marginBottom: 10,
  },
  sectionTitle: {
    fontFamily: 'outfit-bold',
    fontSize: 20,
    color: Colors.BLACK,
    marginTop: 20,
    marginBottom: 10,
  },
  vehicleImageContainer: {
    marginRight: 15,
    alignItems: 'center',
  },
  vehicleImage: {
    width: 100,
    height: 100,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Colors.RED,
  },
  vehicleText: {
    fontFamily: 'outfit-regular',
    fontSize: 14,
    color: Colors.BLACK,
    marginTop: 5,
  },
  noVehiclesText: {
    fontFamily: 'outfit-regular',
    fontSize: 16,
    color: Colors.BLACK,
    marginTop: 10,
  },
});

export default PersonDetails;