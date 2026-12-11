import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, Pressable, ActivityIndicator } from "react-native";
import { api, formatRupees, categoryLabel } from "../lib/api";
import type { Machine } from "../lib/api";
import { colors } from "../theme";
import { useAuth } from "../lib/auth";

export default function HomeScreen({ navigation }: any) {
  const { user } = useAuth();
  const [machines,setMachines]=useState<Machine[]>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  useEffect(()=>{ api.search({}).then(r=>setMachines(r.machines.slice(0,5))).catch(e=>setError(e.message||"Failed to load")).finally(()=>setLoading(false)); },[]);
  return (
    <ScrollView contentContainerStyle={s.wrap}>
      <Text style={s.eyebrow}>WELCOME</Text>
      <Text style={s.title}>Hello{user?.name?`, ${user.name}`:""}</Text>
      <Text style={s.muted}>Find nearby farm equipment and book with confidence. Real data comes from the AgriShare backend.</Text>
      <View style={s.row}>
        <Pressable style={s.primary} onPress={()=>navigation.navigate("Browse")}><Text style={s.primaryT}>Browse equipment</Text></Pressable>
        <Pressable style={s.secondary} onPress={()=>navigation.navigate("Map")}><Text style={s.secondaryT}>Open map</Text></Pressable>
      </View>
      <Text style={s.h2}>Available machines</Text>
      {loading && <ActivityIndicator color={colors.green} />}
      {error ? <Text style={s.err}>{error}</Text> : null}
      {machines.map(m => (
        <Pressable key={m.id} style={s.card} onPress={()=>navigation.navigate("Machine",{id:m.id})}>
          <View style={{flex:1}}>
            <Text style={s.cardT}>{m.name}</Text>
            <Text style={s.mutedSmall}>{categoryLabel(m.category)} · {m.ownerName || "Owner"} · ★ {m.ownerTrustScore.toFixed(1)}</Text>
            <Text style={s.price}>{formatRupees(m.dailyRate)} <Text style={s.mutedSmall}>/ hour</Text></Text>
          </View>
        </Pressable>
      ))}
      {!loading && !error && machines.length===0 && <Text style={s.muted}>No machines found. Make sure the backend is running and has listings.</Text>}
    </ScrollView>
  );
}
const s = StyleSheet.create({
  wrap:{padding:20,gap:12,backgroundColor:colors.bg},
  eyebrow:{fontSize:12,fontWeight:"700",letterSpacing:2,color:"#6b7c67",marginTop:4},
  title:{fontSize:32,fontWeight:"700",color:colors.ink},
  h2:{fontSize:22,fontWeight:"700",color:colors.ink,marginTop:10},
  muted:{fontSize:16,lineHeight:24,color:colors.muted},
  mutedSmall:{fontSize:14,color:colors.muted,marginTop:4},
  row:{flexDirection:"row",gap:10,marginTop:4,flexWrap:"wrap"},
  primary:{backgroundColor:colors.green,paddingHorizontal:18,minHeight:48,borderRadius:10,alignItems:"center",justifyContent:"center"},
  primaryT:{color:"#fff",fontWeight:"700",fontSize:15},
  secondary:{backgroundColor:"#fff",borderWidth:1,borderColor:"#cfd8c8",paddingHorizontal:18,minHeight:48,borderRadius:10,alignItems:"center",justifyContent:"center"},
  secondaryT:{color:colors.ink,fontWeight:"700",fontSize:15},
  card:{backgroundColor:"#fff",borderColor:colors.line,borderWidth:1,borderRadius:14,padding:16},
  cardT:{fontSize:18,fontWeight:"700",color:colors.ink},
  price:{fontSize:20,fontWeight:"700",color:colors.ink,marginTop:10},
  err:{color:colors.danger},
});
