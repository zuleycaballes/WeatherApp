import { Text, View, Image, StyleSheet, ActivityIndicator, FlatList, TextInput} from 'react-native';
import {useState, useEffect} from 'react';
import React from 'react';
import {SafeAreaProvider, SafeAreaView} from 'react-native-safe-area-context'

const API_KEY = 'c99ab2ccfbab60cf70e1b0c3cb366eea';
const weekday = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];

const Cell = (props) => {
  const d = new Date((props.dt + props.offset) * 1000);
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const mm = String(d.getUTCMinutes()).padStart(2, '0');
  const hora = `${hh}:${mm}`;
  let day = weekday[d.getUTCDay()];

  return (
    <View style={styles.cell}>
      <Text style={styles.weekday}> {day} </Text>
      <Image 
      style={styles.icon}
      source = {{uri : props.icon}} />
      <View style={styles.weathour}>
        <Text style={styles.text}> {props.desc} </Text>
        <Text style={styles.text}> {hora} </Text>
      </View>
      <Text style={styles.temp}> {props.temp}ºC </Text>
    </View>
  );
};

export default App = () => {
  const[isLoading, setLoading] = useState(true);
  const [data, setData] = useState([]);
  const [ciudad, setCiudad] = React.useState('Hermosillo');
  const [cityOffset, setCityOffset] = useState(0);

  const hasResults = Array.isArray(data) && data.length > 0;
  const first = data?.[0];
  const firstTemp = first?.main?.temp;                 
  const firstDesc = first?.weather?.[0]?.description;

  const getData = async() => {
    const start = Date.now();
    try {
      const response = await fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${ciudad}&units=metric&appid=${API_KEY}`);
      const json = await response.json();
      setCityOffset(json?.city?.timezone ?? 0);
      setData(json.list)
    } catch (error) {
      console.log(error);
    } finally {
      const elapsed = Date.now() - start;
      const remaining = Math.max(1000 - elapsed, 0);
      setTimeout(() => setLoading(false), remaining);
    }
  }

  useEffect( ()=> {
    if (!ciudad) {
    setData([]);        
    setLoading(false);  
    return}

    setLoading(true);

    const t = setTimeout(() => {
      getData();          
    }, 1000);

    return () => clearTimeout(t);
  }, [ciudad]);

  return (
    <SafeAreaProvider>
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f3accc'}}>
    <View style={{flex: 1}}> 
      <TextInput
        style={styles.input}
        onChangeText={setCiudad}
        value={ciudad}
        placeholder = 'Enter a city!'
        placeholderTextColor="#f1d8e6"
      />

      {!ciudad && !isLoading && (
        <Text style = {styles.subtitle}>
          Look for a city to view the weather!
        </Text>
      )}

      {ciudad && !isLoading && !hasResults && (
        <Text style = {styles.subtitle}>
          No results. Try another city.
        </Text>
      )}

      {isLoading ? (
        <ActivityIndicator color = '#e774a8' size = 'large' />
      ) : (
        <>
          {hasResults && (
            <View style={styles.resume}>
            <Text style = {styles.tempRes}>{firstTemp.toFixed(0)}ºC</Text>
            <Text style = {styles.descRes}>{firstDesc}</Text>
            </View>
          )}

          <FlatList
            data={data}
            renderItem={({ item }) => (
            <Cell 
            temp = {item.main.temp.toFixed(0)}
            desc = {item.weather[0].description}
            icon = {`https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png`}
            dt={item.dt}
            offset={cityOffset}
            />
          )}
        />
      </>
    )}
  </View>
  </SafeAreaView>
  </SafeAreaProvider>
)};

const styles = StyleSheet.create({
  cell: {
    flexDirection: 'row',
    padding: 10,
    margin: 10,
    alignItems: 'center',
    shadowColor: 'black',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    backgroundColor: '#f5b9d3',
    borderRadius: 10,
  },
  icon: {
    width: 40,
    height:40
  },
  weekday: {
    color: '#fff3f8',
    fontWeight: 600,
    fontSize: 20,
    width: 116
  },
  weathour: {
    flexDirection: 'column',
    marginHorizontal: 3,
    marginVertical: 6,
    width: 135
  },
  text: {
    color: '#fff3f8',
    fontWeight: 600,
    fontSize: 15
  },
  temp: {
    color: '#fff3f8',
    textAlign: 'right',
    fontWeight: 600,
    fontSize: 20
  },
  input: {
    height: 48,
    margin: 12,
    borderWidth: 1.5,
    borderRadius: 10,
    padding: 10,
    paddingStart: 13,
    backgroundColor: '#f5b9d3',
    borderColor: '#f1d8e6',
    color: '#fff3f8',
    fontWeight: 600,
    fontSize: 20
    },
  subtitle: {
    textAlign: 'center',
    color: '#fff3f8',
    fontSize: 20,
    fontWeight: 500,
    marginTop: 11  
    },
  resume: {
    shadowColor: 'black',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2
  },
  tempRes: {
    textAlign: 'center',
    color: '#fff3f8',
    fontSize: 70,
    fontWeight: 400
  },
  descRes: {
    textAlign: 'center',
    color: '#fff3f8',
    fontSize: 21,
    fontWeight: 400,
    marginBottom: 7
  }
});