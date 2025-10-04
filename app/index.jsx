import { router, useRouter } from "expo-router";
import Colors from "../assets/Colors";
import { Text, View, Image, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { onAuthStateChanged } from 'firebase/auth';
import { auth, db } from './../config/firebaseConfig';
import { getDoc, doc } from "firebase/firestore";
import { UserDetailContext } from "@/context/userDetailContext";
import React, { useContext } from "react";

export default function Index() {
  const router = useRouter();
  const { userDetail, setUserDetail } = useContext(UserDetailContext);

  onAuthStateChanged(auth, async (user) => {
    if (user) {
      console.log(user);
      const result = await getDoc(doc(db, "users", user?.email));
      setUserDetail(result.data());
      router.replace('/userProfile');
    }
  });

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
    >
      <View style={styles.content}>
        <Image
          source={require('./../assets/images/landing.png')}
          style={styles.image}
        />

        <Text style={styles.welcomeText}>Hey, Welcome to AutoConnect!</Text>

        <Text style={styles.descriptionText}>
          Connect, share, and engage with fellow vehicle enthusiasts. Create profiles, join events,
          explore the marketplace, and discover vehicles with ease. Let’s fuel your passion together!
        </Text>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.button, styles.primaryButton]}
            onPress={() => router.push('/signup')}
          >
            <Text style={styles.buttonText}>Get Started</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.primaryButton]}
            onPress={() => router.push('/signin')}
          >
            <Text style={[styles.buttonText,]}>Already have an Account?</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFCEF',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 40,
  },
  image: {
    width: '100%',
    height: 250,
    resizeMode: 'contain',
    marginBottom: 30,
  },
  welcomeText: {
    fontSize: 30,
    textAlign: 'center',
    color: Colors.RED,
    fontFamily: 'rubik-dirt-regular',
    marginBottom: 20,
  },
  descriptionText: {
    fontFamily: 'outfit-bold',
    fontSize: 18,
    textAlign: 'center',
    color: Colors.BLACK,
    marginBottom: 30,
    lineHeight: 24,
  },
  buttonContainer: {
    width: '100%',
    alignItems: 'center',
  },
  button: {
    width: '80%',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
  },
  primaryButton: {
    backgroundColor: Colors.RED,
  },
  secondaryButton: {
    backgroundColor: Colors.BLACK,
    borderWidth: 1,
    borderColor: Colors.WHITE,
  },
  buttonText: {
    fontFamily: 'outfit-bold',
    fontSize: 18,
    color: Colors.BLACK,
  },
});