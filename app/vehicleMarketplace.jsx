import React, { useState, useEffect, useContext } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { collection, getDocs, doc, getDoc } from 'firebase/firestore';
import { db } from '../config/firebaseConfig';
import Colors from '../assets/Colors';
import { UserDetailContext } from '../context/userDetailContext';
import { Ionicons } from '@expo/vector-icons';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';

const Tab = createMaterialTopTabNavigator();

const AllListingsTab = ({ listings, loading }) => {
  const router = useRouter();

  const renderListingItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.listingCard}
      onPress={() => router.push(`/vehicleDetails/${item.id}`)}
    >
      <Image source={{ uri: item.imageUrl }} style={styles.listingImage} />
      
      <View style={styles.listingDetails}>
        <Text style={styles.listingTitle}>{item.title}</Text>
        
        <View style={styles.priceContainer}>
          <Text style={styles.price}>${item.price.toLocaleString()}</Text>
          {item.mileage && (
            <Text style={styles.mileage}>{item.mileage.toLocaleString()} miles</Text>
          )}
        </View>
        
        <View style={styles.detailRow}>
          <Ionicons name="location-outline" size={16} color={Colors.RED} />
          <Text style={styles.detailText}>{item.location}</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Ionicons name="car-outline" size={16} color={Colors.RED} />
          <Text style={styles.detailText}>{item.year} {item.vehicleBrand} {item.model}</Text>
        </View>
        
        {item.description && (
          <Text style={styles.listingDescription} numberOfLines={2}>
            {item.description}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.tabContainer}>
      <FlatList
        data={listings}
        renderItem={renderListingItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              {loading ? 'Loading listings...' : 'No vehicle listings found'}
            </Text>
          </View>
        }
      />
    </View>
  );
};

const RecommendedListingsTab = ({ listings, loading, userVehicles }) => {
  const router = useRouter();

  const renderListingItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.listingCard}
      onPress={() => router.push(`/vehicleDetails/${item.id}`)}
    >
      <Image source={{ uri: item.imageUrl }} style={styles.listingImage} />
      
      <View style={styles.listingDetails}>
        <Text style={styles.listingTitle}>{item.title}</Text>
        
        <View style={styles.priceContainer}>
          <Text style={styles.price}>${item.price.toLocaleString()}</Text>
          {item.mileage && (
            <Text style={styles.mileage}>{item.mileage.toLocaleString()} miles</Text>
          )}
        </View>
        
        <View style={styles.detailRow}>
          <Ionicons name="location-outline" size={16} color={Colors.RED} />
          <Text style={styles.detailText}>{item.location}</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Ionicons name="car-outline" size={16} color={Colors.RED} />
          <Text style={styles.detailText}>{item.year} {item.vehicleBrand} {item.model}</Text>
        </View>
        
        {item.description && (
          <Text style={styles.listingDescription} numberOfLines={2}>
            {item.description}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.tabContainer}>
      {userVehicles.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>
            Add vehicles to your profile to see recommended listings
          </Text>
        </View>
      ) : (
        <FlatList
          data={listings}
          renderItem={renderListingItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                {loading ? 'Loading listings...' : 'No recommended listings for your vehicle types'}
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
};

const VehicleMarketplace = () => {
  const router = useRouter();
  const [allListings, setAllListings] = useState([]);
  const [filteredListings, setFilteredListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const { userDetail } = useContext(UserDetailContext);
  const [userVehicles, setUserVehicles] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch all vehicle listings
        const listingsRef = collection(db, 'vehicleListings');
        const querySnapshot = await getDocs(listingsRef);
        
        const allListingsData = [];
        querySnapshot.forEach((doc) => {
          allListingsData.push({ id: doc.id, ...doc.data() });
        });
        
        // Sort listings by creation date (newest first)
        const sortedListings = allListingsData.sort((a, b) => 
          b.createdAt?.seconds - a.createdAt?.seconds
        );
        setAllListings(sortedListings);

        // Fetch user's vehicles if logged in
        if (userDetail?.uid) {
          const vehiclesRef = collection(db, `users/${userDetail.uid}/vehicles`);
          const vehiclesSnapshot = await getDocs(vehiclesRef);
          
          const vehiclesData = [];
          vehiclesSnapshot.forEach((doc) => {
            vehiclesData.push({ id: doc.id, ...doc.data() });
          });
          
          setUserVehicles(vehiclesData);
          
          // Filter listings based on vehicle brands the user owns
          const brands = vehiclesData.map(v => v.classificationResult || v.vehicleBrand);
          const filtered = sortedListings.filter(listing => 
            brands.includes(listing.vehicleBrand)
          );
          setFilteredListings(filtered);
        }

        setLoading(false);
      } catch (error) {
        console.error('Error fetching data:', error);
        setLoading(false);
      }
    };

    fetchData();
  }, [userDetail?.uid]);

  return (
    <View style={styles.container}>
      {/* Header with back button and title */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.push('/home')}
        >
          <Ionicons name="arrow-back" size={24} color={Colors.RED} />
        </TouchableOpacity>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>Marketplace</Text>
        </View>
        <View style={styles.headerSpacer} />
      </View>
      
      <Tab.Navigator
        screenOptions={{
          tabBarActiveTintColor: Colors.RED,
          tabBarInactiveTintColor: Colors.GRAY,
          tabBarIndicatorStyle: { backgroundColor: Colors.RED },
          tabBarLabelStyle: { fontFamily: 'outfit-bold', fontSize: 14 },
          tabBarStyle: { backgroundColor: Colors.WHITE },
        }}
      >
        <Tab.Screen name="All Listings">
          {() => <AllListingsTab listings={allListings} loading={loading} />}
        </Tab.Screen>
        <Tab.Screen name="Recommended">
          {() => (
            <RecommendedListingsTab 
              listings={filteredListings} 
              loading={loading} 
              userVehicles={userVehicles} 
            />
          )}
        </Tab.Screen>
      </Tab.Navigator>
      
      {userDetail && (
        <TouchableOpacity 
          style={styles.createButton}
          onPress={() => router.push('/createVehicleListing')}
        >
          <Ionicons name="add-outline" size={30} color={Colors.WHITE} />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFCEF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingTop: 20,
    paddingBottom: 10,
  },
  titleContainer: {
    flex: 1,
    alignItems: 'center',
  },
  backButton: {
    padding: 5,
  },
  headerSpacer: {
    width: 24, // Same as back button for symmetrical spacing
  },
  title: {
    fontSize: 24,
    fontFamily: 'rubik-dirt-regular',
    color: Colors.RED,
    textAlign: 'center',
  },
  tabContainer: {
    flex: 1,
    paddingTop: 10,
  },
  listContainer: {
    paddingHorizontal: 15,
    paddingBottom: 20,
  },
  listingCard: {
    backgroundColor: Colors.WHITE,
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: Colors.BLACK,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: 'hidden',
  },
  listingImage: {
    width: '100%',
    height: 200,
    resizeMode: 'cover',
  },
  listingDetails: {
    padding: 15,
  },
  listingTitle: {
    fontSize: 18,
    fontFamily: 'outfit-bold',
    color: Colors.BLACK,
    marginBottom: 8,
  },
  priceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  price: {
    fontSize: 20,
    fontFamily: 'outfit-bold',
    color: Colors.RED,
  },
  mileage: {
    fontSize: 16,
    fontFamily: 'outfit-regular',
    color: Colors.GRAY,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  detailText: {
    fontSize: 14,
    fontFamily: 'outfit-regular',
    color: Colors.BLACK,
    marginLeft: 8,
  },
  listingDescription: {
    fontSize: 14,
    fontFamily: 'outfit-regular',
    color: Colors.GRAY,
    marginTop: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 50,
    paddingHorizontal: 20,
  },
  emptyText: {
    fontSize: 16,
    fontFamily: 'outfit-regular',
    color: Colors.GRAY,
    textAlign: 'center',
  },
  createButton: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    backgroundColor: Colors.RED,
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.BLACK,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },
});

export default VehicleMarketplace;