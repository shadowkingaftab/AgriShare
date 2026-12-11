import React, { useCallback, useState } from "react";
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, RefreshControl } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { api, formatRupees } from "../lib/api";
import { colors } from "../theme";

export default function BookingsScreen() {
  const [items,setItems]=useState<any[]>([]); const [loading,setLoading]=useState(true); const [error,setError]=useState("");
  const load = async () => { setLoading(true); setError(""); try { setItems(await api.myBookings()); } catch(e:any){ setError(e.message||"Failed"); } finally { setLoading(false); } };
  useFocusEffect(useCallback(()=>{ void load(); },[]));
  return (
    <ScrollView contentContainerStyle={s.wrap} refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}>
      <Text style={s.title}>My bookings</Text>
      <Text style={s.muted}>Real booking status from the backend.</Text>
      {error ? <Text style={s.err}>{error}</Text> : null}
      {!loading && items.length===0 && <Text style={s.muted}>No bookings yet.</Text>}
      {items.map(b => (
        <View key={b.id} style={s.card}>
          <Text style={s.cardT}>#{b.id} · {b.machineName}</Text>
          <Text style={s.mutedSmall}>Status: {b.status}</Text>
          <Text style={s.mutedSmall}>Owner: {b.machineOwnerName || "—"}</Text>
          <Text style={s.mutedSmall}>Total: {formatRupees(b.totalPaid || 0)}</Text>
          <Text style={s.mutedSmall}>{new Date(b.startTime).toLocaleString()} → {new Date(b.endTime).toLocaleString()}</Text>
        </View>
      ))}
    </ScrollView>
  );
}
const s=StyleSheet.create({ wrap:{padding:20,gap:12,backgroundColor:colors.bg}, title:{fontSize:30,fontWeight:"700",color:colors.ink}, muted:{fontSize:15,color:colors.muted}, mutedSmall:{fontSize:14,color:colors.muted,marginTop:4}, card:{backgroundColor:"#fff",borderColor:colors.line,borderWidth:1,borderRadius:14,padding:16}, cardT:{fontSize:17,fontWeight:"700",color:colors.ink}, err:{color:colors.danger} });
