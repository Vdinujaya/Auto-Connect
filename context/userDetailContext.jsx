import { createContext, useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "../config/firebaseConfig";
import { doc, getDoc } from "firebase/firestore";

export const UserDetailContext = createContext();

export const UserDetailProvider = ({ children }) => {
  const [userDetail, setUserDetail] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          // Fetch additional user data from Firestore
          const userDoc = await getDoc(doc(db, 'users', user.email));
          if (userDoc.exists()) {
            setUserDetail({
              uid: user.uid,
              email: user.email,
              ...userDoc.data()
            });
          } else {
            // Set basic info if Firestore doc doesn't exist yet
            setUserDetail({
              uid: user.uid,
              email: user.email,
              name: '',
              mobile: '',
              member: false,
              profilePicture: null
            });
          }
        } catch (error) {
          console.error("Error fetching user data:", error);
          setUserDetail(null);
        }
      } else {
        setUserDetail(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  return (
    <UserDetailContext.Provider value={{ userDetail, setUserDetail, loading }}>
      {children}
    </UserDetailContext.Provider>
  );
};

// Custom hook for easier consumption
export const useUserDetail = () => {
  const context = useContext(UserDetailContext);
  if (!context) {
    throw new Error('useUserDetail must be used within a UserDetailProvider');
  }
  return context;
};