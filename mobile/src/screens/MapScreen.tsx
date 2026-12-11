import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ActivityIndicator, Pressable, Platform } from "react-native";
import MapView, { Marker, Callout, PROVIDER_DEFAULT } from "react-native-maps";
import * as Location from "expo-location";
import { api, formatRupees, categoryLabel } from "../lib/api";
import type { Machine } from "../lib/api";
import { colors } from "../theme";

const markerColor: Record<string,string> = { TRACTOR:"#8b4a2f", HARVESTER:"#567a3a", SPRAYER:"#7a6a2f", ROTAVATOR:"#5a6f3a", PLOUGH:"#6b4f2f", SEEDER:"#3f6a4a", PUMP:"#3a6a7a", THRESHER:"#7a5a3a" };

export default function MapScreen({ navigation }: any) {
  const [machines,setMachines]=useState<Machine[]>([]);
  const [region,setRegion]=useState({ latitude:20.5937, longitude:78.9629, latitudeDelta:18, longitudeDelta:18 });
  const [loading,setLoading]=useState(true);
  const [locMsg,setLocMsg]=useState("");
  const [error,setError]=useState("");

  const load = async (lat?:number,lng?:number) => {
    setLoading(true); setError("");
    try {
      const r = await api.search(lat && lng ? { latitude:lat, longitude:lng, radiusKm:100, sort:"nearest" } : { sort:"best" });
      setMachines(r.machines);
      const withLoc = r.machines.filter(m=>m.location);
      if (withLoc.length===1 && withLoc[0].location) {
        setRegion({ latitude: withLoc[0].location.latitude, longitude: withLoc[0].location.longitude, latitudeDelta:0.4, longitudeDelta:0.4 });
      }
    } catch(e:any){ setError(e.message||"Failed to load machines"); }
    finally { setLoading(false); }
  };

  useEffect(()=>{ void load(); },[]);

  const useMyLocation = async () => {
    setLocMsg("Requesting location permission...");
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") { setLocMsg("Location permission denied. You can still browse the map manually."); return; }
    try {
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const { latitude, longitude } = pos.coords;
      setRegion({ latitude, longitude, latitudeDelta:0.5, longitudeDelta:0.5 });
      setLocMsg(`Using your location (${latitude.toFixed(3)}, ${longitude.toFixed(3)})`);
      await load(latitude, longitude);
    } catch { setLocMsg("Could not get current location. Please try again or move to an open area."); }
  };

  const visible = machines.filter(m=>m.location);
  return (
    <View style={s.wrap}>
      <View style={s.top}>
        <Text style={s.title}>Equipment map</Text>
        <Text style={s.muted}>Native map showing real listings from the backend. Tap a marker for details.</Text>
        <View style={s.row}>
          <Pressable style={s.btn} onPress={useMyLocation}><Text style={s.btnT}>Use my location</Text></Pressable>
          <Pressable style={s.btn2} onPress={()=>load()}><Text style={s.btn2T}>Show all</Text></Pressable>
        </View>
        {locMsg ? <Text style={s.mutedSmall}>{locMsg}</Text> : null}
        {error ? <Text style={s.err}>{error}</Text> : null}
        {loading ? <View style={s.row}><ActivityIndicator color={colors.green} /><Text style={s.mutedSmall}>Loading machines...</Text></View> : <Text style={s.mutedSmall}>{visible.length} machine(s) with map location.</Text>}
      </View>
      <MapView style={s.map} region={region} onRegionChangeComplete={setRegion} provider={PROVIDER_DEFAULT} showsUserLocation showsMyLocationButton={false}>
        {visible.map(m => (
          <Marker key={m.id} coordinate={{ latitude: m.location!.latitude, longitude: m.location!.longitude }} pinColor={markerColor[m.category] || colors.green}>
            <Callout onPress={() => navigation.navigate("Machine", { id: m.id })}>
              <View style={{ maxWidth: 220 }}>
                <Text style={{ fontWeight: "700", color: colors.ink }}>{m.name}</Text>
                <Text style={{ color: colors.muted }}>{categoryLabel(m.category)}</Text>
                <Text style={{ color: colors.ink }}>{formatRupees(m.dailyRate)}/hr · ★ {m.ownerTrustScore.toFixed(1)}</Text>
                <Text style={{ color: colors.green, marginTop: 4 }}>Tap to open</Text>
              </View>
            </Callout>
          </Marker>
        ))}
      </MapView>
      <View style={s.note}><Text style={s.noteT}>Map data © OpenStreetMap contributors. Listing locations are owner-provided/approximate, not live GPS tracking.</Text></View>
    </View>
  );
}
const s = StyleSheet.create({
  wrap:{flex:1,backgroundColor:colors.bg},
  top:{padding:16,gap:8},
  title:{fontSize:28,fontWeight:"700",color:colors.ink},
  muted:{fontSize:14,color:colors.muted,lineHeight:20},
  mutedSmall:{fontSize:13,color:colors.muted},
  row:{flexDirection:"row",gap:8,alignItems:"center",flexWrap:"wrap"},
  btn:{backgroundColor:colors.green,paddingHorizontal:14,minHeight:42,borderRadius:10,justifyContent:"center"},
  btnT:{color:"#fff",fontWeight:"700"},
  btn2:{backgroundColor:"#fff",borderWidth:1,borderColor:"#cfd8c8",paddingHorizontal:14,minHeight:42,borderRadius:10,justifyContent:"center"},
  btn2T:{color:colors.ink,fontWeight:"700"},
  err:{color:colors.danger,fontSize:13},
  map:{flex:1,minHeight:320},
  note:{padding:10,backgroundColor:"#fff",borderTopWidth:1,borderTopColor:colors.line},
  noteT:{fontSize:11,color:colors.muted,textAlign:"center"},
});
