import { StatusBar } from 'expo-status-bar';
import { Pressable, StyleSheet, Text, View, Image, ScrollView, ActivityIndicator } from 'react-native';
import React, { useState, useEffect } from 'react';

export default function App() {
  const [result, setResult] = useState({})
  const [loading, setLoading] = useState(false)
  
  async function apiCall() {
    setLoading(true)
    const apiArray = [spaceflightApi, guardianApi]
    const randomNumber = Math.floor(Math.random() * apiArray.length)
    console.log(randomNumber)

    try {
      const res = await apiArray[randomNumber]()
      setResult(res)
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  async function spaceflightApi() {
    const res = await fetch('https://api.spaceflightnewsapi.net/v4/articles/?limit=1')
    
    if (!res.ok) {
      throw new Error("api kald fejlede med status " + res.status)
    }
    
    const msg = await res.json()
    return {
      title: msg.results[0].title,
      source: msg.results[0].news_site,
      image: msg.results[0].image_url,
      body: msg.results[0].summary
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
      body: msg.response.results[0].fields.bodyText
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Pressable onPress={apiCall} disabled={loading}><Text>News Button</Text></Pressable>

      {loading === true && (
        <ActivityIndicator size="large" color="#448844"></ActivityIndicator>
      )}
      
      {result !== null && (
        <View style={styles.scrollContent}>
          <Text>{result.title}</Text>
          <Text>{result.source}</Text>
          <Text>{result.body}</Text>
          <Image source={{uri: result.image}}
            style={{width: 200, height: 200}} />
        </View>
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
  scrollContent: {
    alignItems: 'center',
    marginTop: 20
  },
});
