import React, { useState, useEffect, useContext } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../config/firebaseConfig';
import Colors from '../assets/Colors';
import { UserDetailContext } from '../context/userDetailContext';
import { Ionicons } from '@expo/vector-icons';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';

const Tab = createMaterialTopTabNavigator();

const AllEventsTab = ({ events, loading }) => {
  const router = useRouter();

  const formatLocation = (location) => {
    if (!location) return 'Location not specified';
    
    if (typeof location === 'string') {
      return location;
    }
    
    if (location.address) {
      return location.address;
    }
    
    if (location.coordinates) {
      return `${location.coordinates.latitude?.toFixed(4)}, ${location.coordinates.longitude?.toFixed(4)}`;
    }
    
    return 'Location not specified';
  };

  const renderEventItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.eventCard}
      onPress={() => router.push(`/events/${item.id}`)}
    >
      <View style={styles.eventHeader}>
        <Text style={styles.eventTitle}>{item.eventName}</Text>
        <Text style={[
          styles.eventBrand,
          new Date(item.date) < new Date() && styles.pastEvent
        ]}>
          {item.vehicleBrand}
          {new Date(item.date) < new Date() && ' (Past Event)'}
        </Text>
      </View>
      
      <View style={styles.eventDetails}>
        <View style={styles.detailRow}>
          <Ionicons name="location-outline" size={18} color={Colors.RED} />
          <Text style={styles.detailText}>
            {formatLocation(item.location)}
          </Text>
        </View>
        
        <View style={styles.detailRow}>
          <Ionicons name="calendar-outline" size={18} color={Colors.RED} />
          <Text style={styles.detailText}>
            {new Date(item.date).toLocaleDateString()} at {item.time}
          </Text>
        </View>
      </View>
      
      {item.description && (
        <Text style={styles.eventDescription} numberOfLines={2}>
          {item.description}
        </Text>
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.tabContainer}>
      <FlatList
        data={events}
        renderItem={renderEventItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              {loading ? 'Loading events...' : 'No events found'}
            </Text>
          </View>
        }
      />
    </View>
  );
};

const RecommendedEventsTab = ({ events, loading, userVehicles }) => {
  const router = useRouter();

  const formatLocation = (location) => {
    if (!location) return 'Location not specified';
    
    if (typeof location === 'string') {
      return location;
    }
    
    if (location.address) {
      return location.address;
    }
    
    if (location.coordinates) {
      return `${location.coordinates.latitude?.toFixed(4)}, ${location.coordinates.longitude?.toFixed(4)}`;
    }
    
    return 'Location not specified';
  };

  const renderEventItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.eventCard}
      onPress={() => router.push(`/events/${item.id}`)}
    >
      <View style={styles.eventHeader}>
        <Text style={styles.eventTitle}>{item.eventName}</Text>
        <Text style={[
          styles.eventBrand,
          new Date(item.date) < new Date() && styles.pastEvent
        ]}>
          {item.vehicleBrand}
          {new Date(item.date) < new Date() && ' (Past Event)'}
        </Text>
      </View>
      
      <View style={styles.eventDetails}>
        <View style={styles.detailRow}>
          <Ionicons name="location-outline" size={18} color={Colors.RED} />
          <Text style={styles.detailText}>
            {formatLocation(item.location)}
          </Text>
        </View>
        
        <View style={styles.detailRow}>
          <Ionicons name="calendar-outline" size={18} color={Colors.RED} />
          <Text style={styles.detailText}>
            {new Date(item.date).toLocaleDateString()} at {item.time}
          </Text>
        </View>
      </View>
      
      {item.description && (
        <Text style={styles.eventDescription} numberOfLines={2}>
          {item.description}
        </Text>
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.tabContainer}>
      {userVehicles.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>
            Add vehicles to your profile to see recommended events
          </Text>
        </View>
      ) : (
        <FlatList
          data={events}
          renderItem={renderEventItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                {loading ? 'Loading events...' : 'No recommended events found for your vehicle types'}
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
};

const EventsScreen = () => {
  const router = useRouter();
  const [allEvents, setAllEvents] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const { userDetail } = useContext(UserDetailContext);
  const [userVehicles, setUserVehicles] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch events
        const eventsRef = collection(db, 'events');
        const querySnapshot = await getDocs(eventsRef);
        
        const allEventsData = [];
        querySnapshot.forEach((doc) => {
          allEventsData.push({ id: doc.id, ...doc.data() });
        });
        
        // Sort all events by date (newest first)
        const sortedEvents = allEventsData.sort((a, b) => 
          new Date(b.date) - new Date(a.date)
        );
        setAllEvents(sortedEvents);

        // Fetch user's vehicles if logged in
        if (userDetail?.uid) {
          const vehiclesRef = collection(db, `users/${userDetail.uid}/vehicles`);
          const vehiclesSnapshot = await getDocs(vehiclesRef);
          
          const vehiclesData = [];
          vehiclesSnapshot.forEach((doc) => {
            vehiclesData.push({ id: doc.id, ...doc.data() });
          });
          
          setUserVehicles(vehiclesData);
          
          // Get all possible brand fields from vehicles
          const brands = vehiclesData.map(v => {
            // Try different possible field names for brand
            const brand = v.brand || v.vehicleBrand || v.classificationResult || v.make;
            return brand ? brand.toString().toLowerCase().trim() : '';
          }).filter(brand => brand); // Remove empty strings
          
          console.log('User vehicle brands:', brands);
          
          // Filter events where vehicleBrand matches any of the user's vehicle brands
          const filtered = sortedEvents.filter(event => {
            const eventBrand = event.vehicleBrand ? event.vehicleBrand.toString().toLowerCase().trim() : '';
            console.log(`Checking event: ${event.eventName} with brand: ${eventBrand}`);
            return brands.includes(eventBrand);
          });
          
          console.log('Filtered events count:', filtered.length);
          setFilteredEvents(filtered);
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
          <Text style={styles.title}>Events</Text>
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
        <Tab.Screen name="All Events">
          {() => <AllEventsTab events={allEvents} loading={loading} />}
        </Tab.Screen>
        <Tab.Screen name="Recommended">
          {() => (
            <RecommendedEventsTab 
              events={filteredEvents} 
              loading={loading} 
              userVehicles={userVehicles} 
            />
          )}
        </Tab.Screen>
      </Tab.Navigator>
      
      {userDetail && (
        <TouchableOpacity 
          style={styles.createButton}
          onPress={() => router.push('/createEvent')}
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
    width: 24,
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
  eventCard: {
    backgroundColor: Colors.WHITE,
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    shadowColor: Colors.BLACK,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  eventHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  eventTitle: {
    fontSize: 18,
    fontFamily: 'outfit-bold',
    color: Colors.BLACK,
  },
  eventBrand: {
    fontSize: 16,
    fontFamily: 'outfit-regular',
    color: Colors.RED,
  },
  pastEvent: {
    color: Colors.GRAY,
    fontStyle: 'italic',
  },
  eventDetails: {
    marginVertical: 8,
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
    flexShrink: 1,
  },
  eventDescription: {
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

export default EventsScreen;