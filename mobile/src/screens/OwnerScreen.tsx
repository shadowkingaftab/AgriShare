import React, { useCallback, useState } from "react";
import { View, Text, StyleSheet, ScrollView, Pressable, Alert, RefreshControl } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { api, formatRupees, categoryLabel } from "../lib/api";
import type { Machine } from "../lib/api";
import { colors } from "../theme";

export default function OwnerScreen({ navigation }: any) {
  const [machines,setMachines]=useState<Machine[]>([]);
  const [requests,setRequests]=useState<any[]>([]);
  const [error,setError]=useState(""); const [loading,setLoading]=useState(true);
  const load = async () => { setLoading(true); setError(""); try { const [m,r]=await Promise.all([api.myMachines(), api.bookingRequests()]); setMachines(m); setRequests(r);} catch(e:any){ setError(e.message||"Failed"); } finally{ setLoading(false);} };
  useFocusEffect(useCallback(()=>{ void load(); },[]));
  const act = async (id:number, fn:(id:number)=>Promise<any>, msg:string) => { try { await fn(id); Alert.alert("Updated", msg); await load(); } catch(e:any){ Alert.alert("Action failed", e.message||"Failed"); } };
  return (
    <ScrollView contentContainerStyle={s.wrap} refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}>
      <Text style={s.title}>Owner dashboard</Text>
      <Text style={s.muted}>Manage real listings and booking requests.</Text>
      {error ? <Text style={s.err}>{error}</Text> : null}
      <Pressable style={s.btn} onPress={()=>navigation.navigate("AddMachine")}><Text style={s.btnT}>Add equipment</Text></Pressable>
      <Text style={s.h2}>Booking requests</Text>
      {requests.length===0 && <Text style={s.muted}>No pending requests.</Text>}
      {requests.map(r => (
        <View key={r.id} style={s.card}>
          <Text style={s.cardT}>#{r.id} · {r.machineName}</Text>
          <Text style={s.mutedSmall}>{r.BookerName} · {formatRupees(r.totalPaid||0)}</Text>
          <View style={s.row}>
            <Pressable style={s.smallBtn} onPress={()=>act(r.id, api.acceptBooking, "Booking accepted.")}><Text style={s.btnT}>Accept</Text></Pressable>
            <Pressable style={s.smallBtn2} onPress={()=>act(r.id, api.rejectBooking, "Booking rejected.")}><Text style={s.smallBtn2T}>Reject</Text></Pressable>
          </View>
        </View>
      ))}
      <Text style={s.h2}>My listings</Text>
      {machines.length===0 && <Text style={s.muted}>No machines listed yet.</Text>}
      {machines.map(m => (
        <View key={m.id} style={s.card}>
          <Text style={s.cardT}>{m.name}</Text>
          <Text style={s.mutedSmall}>{categoryLabel(m.category)} · {formatRupees(m.dailyRate)}/hr · {m.status}</Text>
        </View>
      ))}
    </ScrollView>
  );
}
const s=StyleSheet.create({ wrap:{padding:20,gap:12,backgroundColor:colors.bg}, title:{fontSize:30,fontWeight:"700",color:colors.ink}, h2:{fontSize:22,fontWeight:"700",color:colors.ink,marginTop:8}, muted:{fontSize:15,color:colors.muted}, mutedSmall:{fontSize:14,color:colors.muted,marginTop:4}, card:{backgroundColor:"#fff",borderColor:colors.line,borderWidth:1,borderRadius:14,padding:16}, cardT:{fontSize:17,fontWeight:"700",color:colors.ink}, row:{flexDirection:"row",gap:8,marginTop:10}, btn:{minHeight:48,backgroundColor:colors.green,borderRadius:10,alignItems:"center",justifyContent:"center"}, btnT:{color:"#fff",fontWeight:"700"}, smallBtn:{minHeight:40,paddingHorizontal:14,backgroundColor:colors.green,borderRadius:10,alignItems:"center",justifyContent:"center"}, smallBtn2:{minHeight:40,paddingHorizontal:14,backgroundColor:"#fff",borderWidth:1,borderColor:"#cfd8c8",borderRadius:10,alignItems:"center",justifyContent:"center"}, smallBtn2T:{color:colors.ink,fontWeight:"700"}, err:{color:colors.danger} });
