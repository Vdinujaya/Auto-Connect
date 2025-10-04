import { View, Text, TouchableOpacity, Modal, StyleSheet } from 'react-native';
import React, { useState } from 'react';
import { Tabs, useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import Colors from '../../assets/Colors';

const _layout = () => {
  const [modalVisible, setModalVisible] = useState(false);
  const router = useRouter(); 

  return (
    <>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarStyle: styles.tabBar,
        }}
      >
        <Tabs.Screen
          name="home"
          options={{
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="home-outline" size={30} color={Colors.BLACK} />
            ),
            tabBarShowLabel: false,
          }}
        />

        <Tabs.Screen
          name="create"
          options={{
            tabBarIcon: ({ color, size }) => (
              <TouchableOpacity
                onPress={() => setModalVisible(true)}
                style={styles.createButton}
              >
                <Ionicons name="add-outline" size={35} color={Colors.WHITE} />
              </TouchableOpacity>
            ),
            tabBarShowLabel: false,
          }}
        />

        <Tabs.Screen
          name="userProfile"
          options={{
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="person-circle-outline" size={30} color={Colors.BLACK} />
            ),
            tabBarShowLabel: false,
          }}
        />
      </Tabs>

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.overlay}
          activeOpacity={1}
          onPress={() => setModalVisible(false)}
        />
        <View style={styles.modalContainer}>
          <Text style={styles.title}>Create</Text>

          <TouchableOpacity
            style={styles.optionButton}
            onPress={() => {
              setModalVisible(false);
              console.log('Create Post Clicked');
            }}
          >
            <Ionicons name="document-text-outline" size={24} color={Colors.BLACK} />
            <Text style={styles.optionText}>Create a Post</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.optionButton}
            onPress={() => {
              setModalVisible(false);
              router.push('/createEvent'); // This should match your folder structure
            }}
          >
            <Ionicons name="calendar-outline" size={24} color={Colors.BLACK} />
            <Text style={styles.optionText}>Create an Event</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.optionButton}
            onPress={() => {
              setModalVisible(false);
              router.push('/createVehicleListing'); // This should match your folder structure
            }}
          >
            <Ionicons name="calendar-outline" size={24} color={Colors.BLACK} />
            <Text style={styles.optionText}>Create a Vehicle Listing</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </>
  );
};

export default _layout;

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: Colors.WHITE,
    borderTopWidth: 1,
    borderTopColor: Colors.LIGHT_GRAY,
    height: 60,
  },
  createButton: {
    backgroundColor: Colors.RED,
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: Colors.BLACK,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
    borderWidth: 2,
    borderColor: Colors.BLACK,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContainer: {
    backgroundColor: Colors.WHITE,
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    position: 'absolute',
    bottom: 0,
    width: '100%',
    alignItems: 'flex-start',
  },
  title: {
    fontSize: 24,
    fontFamily: 'rubik-dirt-regular',
    color: Colors.RED,
    marginBottom: 20,
    alignSelf: 'center',
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderColor: Colors.LIGHT_GRAY,
  },
  optionText: {
    fontSize: 18,
    fontFamily: 'outfit-regular',
    color: Colors.BLACK,
    marginLeft: 10,
  },
});