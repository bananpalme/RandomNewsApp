import { StatusBar } from 'expo-status-bar';
import { Pressable, StyleSheet, Text, ScrollView, ActivityIndicator } from 'react-native';
import { useState, useEffect, useRef } from 'react';
import { auth, db } from './firebase';
import { doc, getDoc, serverTimestamp, setDoc} from 'firebase/firestore';
import { onAuthStateChanged, signInAnonymously } from 'firebase/auth';
import NewsCard from './NewsCard';
import { Accelerometer } from 'expo-sensors';


export default function App() {
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [uid, setUid] = useState(null)
  const [dbload, setDbload] = useState(true)
  const [fail, setFail] = useState(false)
  const [{ x, y, z }, setData] = useState({
    x: 0,
    y: 0,
    z: 0,
  });
  const [subscription, setSubscription] = useState(null);
  

  const accelerometerValue = useRef(null)
  
  const _subscribe = () => {
    setSubscription(Accelerometer.addListener(setData));
  };

  const _unsubscribe = () => {
    subscription?.remove();
    setSubscription(null);
  };

  const isPhoneShaking = () => {
    
    if (accelerometerValue.current === null) {
      accelerometerValue.current = {x: x, y: y, z: z}
      
      return
    }
    
    const shake_x = Math.abs(accelerometerValue.current.x - x)
    const shake_y = Math.abs(accelerometerValue.current.y - y)
    const shake_z = Math.abs(accelerometerValue.current.z - z)

    if (accelerometerValue.current.x === 0 && accelerometerValue.current.y === 0 && accelerometerValue.current.z === 0) {
      accelerometerValue.current = {x: x, y: y, z: z}

      return
    }
    
    accelerometerValue.current = {x: x, y: y, z: z}
    
    if (shake_x + shake_y + shake_z > 1) {
      _unsubscribe()
      apiCall()
    }
  }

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

  useEffect(() => {
    if (!dbload && result === null) {
      _subscribe();
    }
    Accelerometer.setUpdateInterval(100)

    return () => _unsubscribe();
  }, []);

  useEffect(() => {
    isPhoneShaking()
    
  }, [x, y, z])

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

  const sources = [
    { fetch: spaceflightApi, topics: ["mars", "nasa", "moon", "pluto", "uranus", "mercury", "venus", "earth", "jupiter", "saturn", "neptune", "milkyway", "andromeda", "blackhole", "anti" ] },
    { fetch: guardianApi,    topics: ["climate", "music", "pork sausages", "sonic", "mario", "hack", "fish", "business", "education", "control"] },
    { fetch: newsApi,        topics: ["bitcoin", "climate", "music", "pork sausages", "sonic", "mario", "goofy", "ai", "cups", "ladder", "fireplace", "banana", "palm", "trees", "cans", "candy"] },
  ]

  const randomNumber = (length) => {
    return Math.floor(Math.random() * length)
  } 
  
  async function apiCall() {
    setFail(false)
    setLoading(true)

    const src = sources[randomNumber(sources.length)]

    const topic = src.topics[randomNumber(src.topics.length)]

    try {
      const res = await src.fetch(topic)
      await setDoc(newsRef(uid), { ...res, createdAt: serverTimestamp() })
      setResult(res)
    } catch (error) {
      console.error(error)
      setFail(true)
    } finally {
      setLoading(false)
    }
  }

  async function spaceflightApi(topic) {

    const res = await fetch(`https://api.spaceflightnewsapi.net/v4/articles/?search=${encodeURIComponent(topic)}&limit=1&offset=${Math.floor(Math.random() * 10)}`)
    
    if (!res.ok) {
      throw new Error("api kald fejlede med status " + res.status)
    }
    
    const msg = await res.json()
    return {
      title: msg.results[0].title,
      source: msg.results[0].news_site,
      image: msg.results[0].image_url,
      body: msg.results[0].summary,
      api: "Spaceflight API",
      url: msg.results[0].url,
      topic: topic
    }
  }

  async function guardianApi(topic) {
    const res = await fetch(`https://content.guardianapis.com/search?page-size=1&q=${encodeURIComponent(topic)}&show-fields=thumbnail,bodyText&api-key=${process.env.EXPO_PUBLIC_GUARDIAN_KEY}`)

    if (!res.ok) {
      throw new Error("api kald fejlede med status " + res.status)
    }

    const msg = await res.json()
    return {
      title: msg.response.results[0].webTitle,
      source: msg.response.results[0].sectionName,
      image: msg.response.results[0].fields.thumbnail,
      body: msg.response.results[0].fields.bodyText,
      api: "The Guardian API",
      url: msg.response.results[0].webUrl,
      topic: topic
    }
  }

  async function newsApi(topic) {
    const res = await fetch(`https://newsapi.org/v2/everything?q=${encodeURIComponent(topic)}&pageSize=2&apiKey=${process.env.EXPO_PUBLIC_NEWSAPI_KEY}`)

    if (!res.ok) {
      throw new Error("api kald fejlede med status " + res.status)
    }

    const msg = await res.json()
    return {
      title: msg.articles[0].title,
      source: msg.articles[0].source.name,
      image: msg.articles[0].urlToImage,
      body: msg.articles[0].content,
      api: "News API",
      url: msg.articles[0].url,
      topic: topic
    }
  }
  
  
  return (
    <ScrollView contentContainerStyle={styles.container}>
      {!fail && (
        <>
          {!dbload && result === null && (
            <>
              <Text style={styles.text}>Shake your phone to get your daily slop, yay!!</Text>
              <Pressable style={styles.button} onPress={subscription ? _unsubscribe : _subscribe}><Text style={styles.text}>{subscription ? 'Turn off accelerometer' : 'Turn on accelerometer'}</Text></Pressable>
            </>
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
