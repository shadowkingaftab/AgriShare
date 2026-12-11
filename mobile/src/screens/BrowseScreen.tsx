import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, TextInput, Pressable, ActivityIndicator } from "react-native";
import { api, formatRupees, categoryLabel } from "../lib/api";
import type { Machine } from "../lib/api";
import { colors } from "../theme";

export default function BrowseScreen({ navigation }: any) {
  const [q,setQ]=useState(""); const [machines,setMachines]=useState<Machine[]>([]); const [loading,setLoading]=useState(true); const [error,setError]=useState("");
  const load = async (query=q) => { setLoading(true); setError(""); try { const r = await api.search({ q: query || undefined, sort:"best" }); setMachines(r.machines); } catch(e:any){ setError(e.message||"Failed"); } finally { setLoading(false); } };
  useEffect(()=>{ void load(""); },[]);
  return (
    <ScrollView contentContainerStyle={s.wrap}>
      <Text style={s.title}>Browse equipment</Text>
      <Text style={s.muted}>Real listings from the AgriShare backend.</Text>
      <View style={s.row}>
        <TextInput style={s.input} placeholder="Search tractor, harvester..." value={q} onChangeText={setQ} />
        <Pressable style={s.btn} onPress={()=>load()}><Text style={s.btnT}>Search</Text></Pressable>
      </View>
      {loading && <ActivityIndicator color={colors.green} />}
      {error ? <Text style={s.err}>{error}</Text> : null}
      {machines.map(m => (
        <Pressable key={m.id} style={s.card} onPress={()=>navigation.navigate("Machine",{id:m.id})}>
          <Text style={s.cardT}>{m.name}</Text>
          <Text style={s.mutedSmall}>{categoryLabel(m.category)} · ★ {m.ownerTrustScore.toFixed(1)} {typeof m.distanceKm==="number"?`· ${m.distanceKm.toFixed(1)} km`:""}</Text>
          <Text style={s.price}>{formatRupees(m.dailyRate)} <Text style={s.mutedSmall}>/ hour · {m.status==="ACTIVE"?"Available":"Unavailable"}</Text></Text>
        </Pressable>
      ))}
      {!loading && !error && machines.length===0 && <Text style={s.muted}>No machines match your search.</Text>}
    </ScrollView>
  );
}
const s=StyleSheet.create({
  wrap:{padding:20,gap:12,backgroundColor:colors.bg},
  title:{fontSize:30,fontWeight:"700",color:colors.ink}, muted:{fontSize:15,color:colors.muted,lineHeight:22}, mutedSmall:{fontSize:14,color:colors.muted,marginTop:4},
  row:{flexDirection:"row",gap:8}, input:{flex:1,minHeight:48,borderWidth:1,borderColor:"#d7dfd2",borderRadius:10,paddingHorizontal:14,backgroundColor:"#fff"},
  btn:{minHeight:48,paddingHorizontal:16,backgroundColor:colors.green,borderRadius:10,alignItems:"center",justifyContent:"center"}, btnT:{color:"#fff",fontWeight:"700"},
  card:{backgroundColor:"#fff",borderColor:colors.line,borderWidth:1,borderRadius:14,padding:16}, cardT:{fontSize:18,fontWeight:"700",color:colors.ink},
  price:{fontSize:20,fontWeight:"700",color:colors.ink,marginTop:10}, err:{color:colors.danger},
});
