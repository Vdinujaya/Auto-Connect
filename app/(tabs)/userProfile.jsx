import { View, Text, Image, ActivityIndicator, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import React, { useEffect, useState, useContext } from 'react';
import { doc, getDoc, collection, getDocs } from 'firebase/firestore';
import { db } from '../../config/firebaseConfig';
import { UserDetailContext } from '../../context/userDetailContext';
import { useRouter } from 'expo-router';
import { signOut } from 'firebase/auth';
import { auth } from '../../config/firebaseConfig';
import Ionicons from '@expo/vector-icons/Ionicons';
import Colors from '../../assets/Colors';
import Header from '../../components/Home/Header'

const UserProfile = () => {
  const { userDetail, setUserDetail } = useContext(UserDetailContext);
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [vehicles, setVehicles] = useState([]);

  const logout = async () => {
    try {
      await signOut(auth);
      setUserDetail(null);
      router.replace('/signin'); 
    } catch (error) {
      console.log('Logout Error:', error);
    }
  };

  useEffect(() => {
    let isMounted = true;

    const fetchUserData = async () => {
      if (!userDetail?.email) {
        setLoading(false);
        return;
      }

      try {
        const userDocRef = doc(db, 'users', userDetail.email);
        const userDoc = await getDoc(userDocRef);

        if (userDoc.exists() && isMounted) {
          const userData = userDoc.data();
          setUserDetail((prev) => ({ ...prev, profilePicture: userData.profilePicture || null }));
        }

        const vehicleCollectionRef = collection(db, `users/${userDetail.uid}/vehicles`);
        const vehicleSnapshot = await getDocs(vehicleCollectionRef);

        if (!vehicleSnapshot.empty && isMounted) {
          const vehicleList = vehicleSnapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data()
          }));
          setVehicles(vehicleList);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchUserData();

    return () => {
      isMounted = false;
    };
  }, [userDetail?.email, setUserDetail]);

  return (
    
    <ScrollView contentContainerStyle={{ flexGrow: 1 }} style={{ backgroundColor: '#FFFCEF' }}>
      <Header/>
      <View style={styles.container}>

        <View style={styles.profileSection}>
          <Text style={styles.title}>Profile</Text>

          {loading ? (
            <ActivityIndicator size="large" color={Colors.RED} />
          ) : (
            <>
              {userDetail?.profilePicture ? (
                <Image source={{ uri: userDetail.profilePicture }} style={styles.profileImage} />
              ) : (
                <View style={styles.profileImageContainer}>
                  <View style={styles.profileImagePlaceholder}>
                    <Ionicons name="person" size={60} color={Colors.RED} />
                  </View>
                  <TouchableOpacity 
                    onPress={() => router.push('/profilePic')}
                    style={styles.uploadButton}
                  >
                    <Text style={styles.uploadButtonText}>Upload Profile Picture</Text>
                  </TouchableOpacity>
                </View>
              )}

              <Text style={styles.userName}>{userDetail?.name}</Text>
            </>
          )}
        </View>

        <View style={styles.vehiclesSection}>
          <Text style={styles.sectionTitle}>Your Vehicles</Text>

          {vehicles.length > 0 ? (
  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.vehicleImagesContainer}>
    {vehicles.map((vehicle) => (
      <View key={vehicle.id} style={styles.vehicleCard}>
        <Image source={{ uri: vehicle.imageUrl }} style={styles.vehicleImage} />
        <Text style={styles.vehicleInfo}>{vehicle.model} ({vehicle.year})</Text>
        <Text style={styles.vehicleInfo}>Color: {vehicle.color}</Text>
        <Text style={styles.classificationText}>
          Type: {vehicle.classificationResult || 'Not classified'}
        </Text>
      </View>
    ))}
  </ScrollView>
) : (
  <Text style={styles.noVehiclesText}>No Vehicles Registered</Text>
)}
        </View>

        <TouchableOpacity onPress={logout} style={styles.logoutButton}>
          <Ionicons name="log-out-outline" size={24} color={Colors.RED} />
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => router.push('/vehicleRegistration')}
          style={styles.addVehicleButton}
        >
          <Text style={styles.addVehicleButtonText}>+ Add Vehicle</Text>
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
  profileSection: {
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 30,
    fontFamily: 'rubik-dirt-regular',
    color: Colors.RED,
    marginBottom: 20,
  },
  profileImageContainer: {
    alignItems: 'center',
  },
  profileImage: {
    width: 150,
    height: 150,
    borderRadius: 75,
    marginBottom: 10,
    borderWidth: 3,
    borderColor: Colors.RED,
  },
  profileImagePlaceholder: {
    width: 150,
    height: 150,
    borderRadius: 75,
    marginBottom: 10,
    borderWidth: 3,
    borderColor: Colors.RED,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.LIGHT_GRAY,
  },
  uploadButton: {
    padding: 10,
    backgroundColor: Colors.RED,
    borderRadius: 10,
    marginTop: 10,
    width: '100%',
    alignItems: 'center',
  },
  uploadButtonText: {
    fontFamily: 'outfit-bold',
    fontSize: 16,
    color: Colors.WHITE,
  },
  userName: {
    fontSize: 22,
    fontFamily: 'outfit-bold',
    color: Colors.BLACK,
    marginTop: 10,
  },
  vehiclesSection: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 24,
    fontFamily: 'rubik-dirt-regular',
    color: Colors.RED,
    marginBottom: 10,
    textAlign:'center'
  },
  vehicleCard: {
    marginHorizontal: 10,
    alignItems: 'center',
  },
  vehicleImage: {
    width: 200,
    height: 150,
    borderRadius: 10,
  },
  vehicleInfo: {
    fontFamily: 'outfit-bold',
    fontSize: 16,
    color: Colors.BLACK,
    marginTop: 5,
    textAlign: 'center',
  },
  classificationText: {
    fontFamily: 'outfit-bold',
    fontSize: 14,
    color: Colors.RED,
    marginTop: 5,
    textAlign: 'center',
  },
  noVehiclesText: {
    fontFamily: 'outfit-regular',
    fontSize: 16,
    color: Colors.BLACK,
    textAlign: 'center',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  logoutButtonText: {
    fontFamily: 'outfit-bold',
    fontSize: 18,
    color: Colors.RED,
    marginLeft: 10,
  },
  addVehicleButton: {
    padding: 15,
    backgroundColor: Colors.RED,
    width: '100%',
    borderRadius: 10,
    alignItems: 'center',
    shadowColor: Colors.BLACK,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },
  addVehicleButtonText: {
    fontFamily: 'outfit-bold',
    fontSize: 18,
    color: Colors.WHITE,
  },
});

export default UserProfile;