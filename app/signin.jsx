import { View, Text, SafeAreaView, TextInput, StyleSheet, TouchableOpacity, Pressable, ToastAndroid, ActivityIndicator, ScrollView } from 'react-native';
import React, { useContext, useState } from 'react';
import Colors from './../assets/Colors';
import { useRouter } from 'expo-router';
import { auth } from './../config/firebaseConfig';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { db } from './../config/firebaseConfig';
import { UserDetailContext } from './../context/userDetailContext';

const Signin = () => {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { setUserDetail } = useContext(UserDetailContext);
  const [loading, setLoading] = useState(false);

  const onSignInClick = () => {
    setLoading(true);
    signInWithEmailAndPassword(auth, email, password)
      .then(async (resp) => {
        const user = resp.user;
        console.log(user);
        await getUserDetail();
        router.push('/userProfile');
      })
      .catch((e) => {
        console.log(e);
        setLoading(false);
        ToastAndroid.show('Incorrect Email & Password', ToastAndroid.BOTTOM);
      });
  };

  const getUserDetail = async () => {
    try {
      const result = await getDoc(doc(db, 'users', email));
      console.log(result.data());
      setUserDetail(result.data());
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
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
          <Text style={styles.title}>Sign In</Text>

          <TextInput
            placeholder="Email"
            onChangeText={(value) => setEmail(value)}
            style={styles.input}
            placeholderTextColor="#888"
            keyboardType="email-address"
          />
          <TextInput
            placeholder="Password"
            onChangeText={(value) => setPassword(value)}
            style={styles.input}
            placeholderTextColor="#888"
            secureTextEntry
          />

          <TouchableOpacity
            onPress={onSignInClick}
            style={styles.button}
            disabled={loading}
          >
            {!loading ? (
              <Text style={styles.buttonText}>Sign In</Text>
            ) : (
              <ActivityIndicator size="large" color={Colors.WHITE} />
            )}
          </TouchableOpacity>

          <View style={styles.signInContainer}>
            <Text style={styles.signInText}>Don't have an account?</Text>
            <Pressable onPress={() => router.push('/signup')}>
              <Text style={styles.signInLink}>Create New Here</Text>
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

export default Signin;