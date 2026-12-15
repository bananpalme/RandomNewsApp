import { StyleSheet, Text, View, Image, Pressable } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { useState} from 'react';

export default function NewsCard({ result}) {
    const [newslink, setNewslink] = useState(null);

    const _handlePressButtonAsync = async () => {
        let newslink = await WebBrowser.openBrowserAsync(`${result.url}`);
        setNewslink(newslink);
    };

    return (     
        result !== null && (
        <View style={styles.scrollContent}>
            <Text style={styles.text}>{result.title}</Text>
            <Text style={styles.text}>{result.api}</Text>
            <Text style={styles.text}>{result.source}</Text>
            {!!result.image && (
            <Image source={{uri: result.image}} style={styles.image} />
            )}
            <Pressable onPress={_handlePressButtonAsync} ><Text style={styles.button}>{result.url}</Text></Pressable>
            <Text style={styles.text}>{result.body}</Text>
            <Text style={[styles.text, styles.tilbageTekst]}>Kom Tilbage I morgen!</Text>
        </View>
        )
        
            
    )
}

const styles = StyleSheet.create({
  scrollContent: {
    alignItems: 'center',
    marginTop: 20
  },
  image: {
    width: 300,
    height: 300
  },
  text: {
    fontFamily: "Roboto",
    fontSize: 17,
    lineHeight: 30,
    textAlign: 'left',
  },
  button: {
    textDecorationLine: 'underline',
    color: 'blue'
  },
  tilbageTekst: {
    margin: 25,

  }
});