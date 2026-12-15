import { StatusBar } from 'expo-status-bar';
import { Pressable, StyleSheet, Text, ScrollView, ActivityIndicator } from 'react-native';
import { useState, useEffect } from 'react';
import { auth, db } from './firebase';
import { doc, getDoc, serverTimestamp, setDoc} from 'firebase/firestore';
import { onAuthStateChanged, signInAnonymously } from 'firebase/auth';
import NewsCard from './NewsCard';


export default function App() {
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [uid, setUid] = useState(null)
  const [dbload, setDbload] = useState(true)
  const [fail, setFail] = useState(false)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUid(user.uid)
      } else {
        signInAnonymously(auth).catch((error) => {
          console.error(error)
        })
      }
    })
    
    return () => unsubscribe();
  }, [])

  useEffect(() => {
    if (!uid) return

    async function loadToday() {
      try {
        const snap = await getDoc(newsRef(uid))
        if (snap.exists()) {
          setResult(snap.data())
        }
      } catch (error) {
        console.error(error)
      } finally {
        setDbload(false)
      }
    }
    
    loadToday()
  }, [uid])    

  function localDate() {
    const d = new Date()
    const year = d.getFullYear()
    const month = (d.getMonth() + 1).toString().padStart(2, "0")
    const day = d.getDate().toString().padStart(2, "0")
    return year + "-" +  month + "-" + day
  }

  function newsRef(uid) {
    return doc(db, "users", uid, "dailyNews", localDate())
  }
  
  async function apiCall() {
    setLoading(true)
    const apiArray = [spaceflightApi, guardianApi]
    const randomNumber = Math.floor(Math.random() * apiArray.length)

    try {
      const res = await apiArray[randomNumber]()
      await setDoc(newsRef(uid), { ...res, createdAt: serverTimestamp() })
      setResult(res)
    } catch (error) {
      console.error(error)
      setFail(true)
    } finally {
      setLoading(false)
    }
  }

  async function spaceflightApi() {

    const res = await fetch(`https://api.spaceflightnewsapi.net/v4/articles/?limit=1&offset=${Math.floor(Math.random() * 10)}`)
    
    if (!res.ok) {
      throw new Error("api kald fejlede med status " + res.status)
    }
    
    const msg = await res.json()
    return {
      title: msg.results[0].title,
      source: msg.results[0].news_site,
      image: msg.results[0].image_url,
      body: msg.results[0].summary,
      api: "Spaceflight",
      url: msg.results[0].url
    }
  }

  async function guardianApi() {
    const res = await fetch(`https://content.guardianapis.com/search?page-size=1&show-fields=thumbnail,bodyText&api-key=${process.env.EXPO_PUBLIC_GUARDIAN_KEY}`)

    if (!res.ok) {
      throw new Error("api kald fejlede med status " + res.status)
    }

    const msg = await res.json()
    return {
      title: msg.response.results[0].webTitle,
      source: msg.response.results[0].sectionName,
      image: msg.response.results[0].fields.thumbnail,
      body: msg.response.results[0].fields.bodyText,
      api: "The Guardian",
      url: msg.response.results[0].webUrl
    }
  }
  
  
  return (
    <ScrollView contentContainerStyle={styles.container}>
      {!fail && (
        <>
          {!dbload && result === null && (
            <Pressable style={styles.button} onPress={apiCall} disabled={loading || uid === null}><Text>News Button</Text></Pressable>
          )}
          
          {(dbload || loading) && (
            <ActivityIndicator size="large" color="#448844"></ActivityIndicator>
          )}
          
          {result !== null && (
            <NewsCard result={result}></NewsCard>
          )}
        </>
      )}

      {fail && (
        <>
          <Text style={styles.text}>Prøv igen, api kald mislykkede</Text>
          <Pressable style={styles.button} onPress={apiCall} disabled={loading || uid === null}><Text style={styles.text}>News Button</Text></Pressable>
        </>
      )}
  
      <StatusBar style="auto" />
      
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
    marginTop: 20
  },
  text: {
    fontFamily: 'roboto',
    fontSize: 25
  },
  button: {
    borderWidth: 2,
    padding: 10,
    borderRadius: 10,
    backgroundColor: '#eeffee',
    marginTop: 15

  }
});
