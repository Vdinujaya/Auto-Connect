import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, SafeAreaView, Pressable } from 'react-native';
import React, { useContext, useState } from 'react';
import Colors from './../assets/Colors';
import { useRouter } from 'expo-router';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth, db } from './../config/firebaseConfig';
import { setDoc, doc } from 'firebase/firestore';
import { UserDetailContext } from './../context/userDetailContext';

const Signup = () => {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const { setUserDetail } = useContext(UserDetailContext);

  const createNewAccount = async () => {
    if (!fullName || !email || !mobile || !password) {
      alert('Please fill all fields!');
      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Immediately set the basic user details in context
      setUserDetail({
        uid: user.uid,
        email: user.email,
        name: fullName,
        mobile: mobile,
        member: false
      });

      // Save to Firestore
      await SaveUser(user);
      
      // Redirect to profile picture page
      router.push('/userProfile');
    } catch (error) {
      console.error('Error during signup:', error);
      alert(error.message);
    }
  };

  const SaveUser = async (user) => {
    try {
      const data = {
        name: fullName,
        email: email,
        mobile: mobile,
        member: false,
        uid: user?.uid,
      };

      await setDoc(doc(db, 'users', email), data);
    } catch (error) {
      console.error('Error saving user data:', error);
      throw error;
    }
  };

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1 }} style={{ backgroundColor: '#FFFCEF' }}>
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerText}>Auto</Text>
          <Text style={[styles.headerText, { color: Colors.RED }]}>Connect</Text>
        </View>

        <View style={styles.formContainer}>
          <Text style={styles.title}>Register</Text>

          <TextInput
            placeholder="Full Name"
            onChangeText={setFullName}
            style={styles.input}
            placeholderTextColor="#888"
          />
          <TextInput
            placeholder="Email"
            onChangeText={setEmail}
            style={styles.input}
            placeholderTextColor="#888"
            keyboardType="email-address"
          />
          <TextInput
            placeholder="Mobile"
            onChangeText={setMobile}
            style={styles.input}
            placeholderTextColor="#888"
            keyboardType="phone-pad"
          />
          <TextInput
            placeholder="Password"
            onChangeText={setPassword}
            style={styles.input}
            placeholderTextColor="#888"
            secureTextEntry
          />

          <TouchableOpacity onPress={createNewAccount} style={styles.button}>
            <Text style={styles.buttonText}>Create Account</Text>
          </TouchableOpacity>

          <View style={styles.signInContainer}>
            <Text style={styles.signInText}>Already have an account?</Text>
            <Pressable onPress={() => router.push('signin')}>
              <Text style={styles.signInLink}>Sign In Here</Text>
            </Pressable>
          </View>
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
    color: Colors.BLACK,
  },
  signInContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  signInText: {
    fontFamily: 'outfit-bold',
    fontSize: 16,
    color: Colors.BLACK,
  },
  signInLink: {
    fontFamily: 'outfit-bold',
    fontSize: 16,
    color: Colors.RED,
    marginLeft: 5,
  },
});

export default Signup;