import { View, Text, Image, ActivityIndicator } from 'react-native'
import React, { useEffect, useState, useContext } from 'react'
import { doc, getDoc } from 'firebase/firestore';
import { db } from './../../config/firebaseConfig';
import { UserDetailContext } from './../../context/userDetailContext'
import Button from './../Shared/Button'
import { useRouter } from 'expo-router'

const NoCourse = () => {
  const { userDetail, setUserDetail } = useContext(UserDetailContext);
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfilePicture = async () => {
      try {
        const userDocRef = doc(db, 'users', userDetail.email);
        const userDoc = await getDoc(userDocRef);

        if (userDoc.exists()) {
          const userData = userDoc.data();
          setUserDetail({ ...userDetail, profilePicture: userData.profilePicture });
        }
      } catch (error) {
        console.error("Error fetching profile picture:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfilePicture();
  }, []);

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ fontSize: 22, fontWeight: 'bold', marginBottom: 20 }}>Profile</Text>

      {loading ? (
        <ActivityIndicator size="large" color="blue" />
      ) : (
        <>
          {userDetail.profilePicture ? (
            <Image source={{ uri: userDetail.profilePicture }} style={{ width: 150, height: 150, borderRadius: 75 }} />
          ) : (
            <Text>No Profile Picture</Text>
          )}
        </>
      )}
      <View style={{
        marginTop: 40,
        display: 'flex',
        alignItems: 'center'
      }}>
        <Text style={{
          fontFamily: 'outfit-bold',
          fontSize: 25,
          textAlign: 'center'
        }}>You don't Have Any Course</Text>

        <Button text={"+ Create New Course"} onPress={() => router.push('/addCourse')} />
        <Button text={"Explore Existing Courses"} type='outline' />
      </View>
    </View>
  )
}

export default NoCourse