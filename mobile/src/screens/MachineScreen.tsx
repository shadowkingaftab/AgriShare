import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, Pressable, Alert, ActivityIndicator } from "react-native";
import { api, formatRupees, categoryLabel } from "../lib/api";
import type { Machine } from "../lib/api";
import { colors } from "../theme";
import { useAuth } from "../lib/auth";

export default function MachineScreen({ route, navigation }: any) {
  const { id } = route.params;
  const { user } = useAuth();
  const [m,setM]=useState<Machine|null>(null); const [loading,setLoading]=useState(true); const [error,setError]=useState(""); const [busy,setBusy]=useState(false);
  useEffect(()=>{ api.machine(Number(id)).then(setM).catch(e=>setError(e.message||"Failed")).finally(()=>setLoading(false)); },[id]);

  const book = async () => {
    if(!m) return;
    setBusy(true);
    try {
      const start = new Date(Date.now()+3600000); const end = new Date(Date.now()+3*3600000);
      const b = await api.createBooking({ machineId: m.id, startTime: start.toISOString(), endTime: end.toISOString() });
      Alert.alert("Booking requested", `Booking #${b.id} created (${b.status}). Owner approval is required.`);
      navigation.navigate("Bookings");
    } catch(e:any){ Alert.alert("Booking failed", e?.message || "Could not create booking."); }
    finally { setBusy(false); }
  };

  if (loading) return <View style={s.center}><ActivityIndicator color={colors.green} /></View>;
  if (error || !m) return <View style={s.center}><Text style={s.err}>{error||"Not found"}</Text></View>;
  return (
    <ScrollView contentContainerStyle={s.wrap}>
      <Text style={s.eyebrow}>{categoryLabel(m.category)}</Text>
      <Text style={s.title}>{m.name}</Text>
      <Text style={s.muted}>Listed by {m.ownerName || "owner"} · ★ {m.ownerTrustScore.toFixed(1)}</Text>
      <View style={s.card}>
        <Row label="Price" value={`${formatRupees(m.dailyRate)} / hour`} />
        <Row label="Status" value={m.status==="ACTIVE"?"Available":"Unavailable"} />
        <Row label="Distance" value={typeof m.distanceKm==="number"?`${m.distanceKm.toFixed(1)} km`:"See map"} />
      </View>
      <View style={s.card}>
        <Text style={s.cardT}>About</Text>
        <Text style={s.muted}>{m.description || "No description provided yet. Confirm condition and details before booking."}</Text>
      </View>
      <View style={s.notice}><Text style={s.noticeT}>Booking is requested first. Owner approval and payment/wallet rules apply. No fake payment is marked successful.</Text></View>
      <Pressable style={[s.btn, (busy||m.status!=="ACTIVE")&&{opacity:0.6}]} disabled={busy||m.status!=="ACTIVE"} onPress={book}>
        <Text style={s.btnT}>{busy?"Submitting...":"Request booking (next 2 hours)"}</Text>
      </Pressable>
      <Text style={s.mutedSmall}>Signed in as {user?.name || user?.email}. Date/time picker and full terms flow are next to wire to the booking API.</Text>
    </ScrollView>
  );
}
function Row({label,value}:{label:string;value:string}){ return <View style={s.row}><Text style={s.label}>{label}</Text><Text style={s.value}>{value}</Text></View>; }
const s=StyleSheet.create({
  wrap:{padding:20,gap:14,backgroundColor:colors.bg}, center:{flex:1,alignItems:"center",justifyContent:"center",padding:24,backgroundColor:colors.bg},
  eyebrow:{fontSize:12,fontWeight:"700",letterSpacing:2,color:"#6b7c67"}, title:{fontSize:32,fontWeight:"700",color:colors.ink},
  muted:{fontSize:15,color:colors.muted,lineHeight:22}, mutedSmall:{fontSize:13,color:colors.muted,lineHeight:20},
  card:{backgroundColor:"#fff",borderColor:colors.line,borderWidth:1,borderRadius:14,padding:16,gap:10}, cardT:{fontSize:17,fontWeight:"700",color:colors.ink},
  row:{flexDirection:"row",justifyContent:"space-between",gap:12}, label:{fontSize:14,color:colors.muted}, value:{fontSize:15,fontWeight:"600",color:colors.ink},
  notice:{backgroundColor:"#f6f1e8",borderColor:"#eadfca",borderWidth:1,padding:12,borderRadius:10}, noticeT:{color:"#7a5a33",fontSize:14,lineHeight:20},
  btn:{minHeight:50,backgroundColor:colors.green,borderRadius:10,alignItems:"center",justifyContent:"center"}, btnT:{color:"#fff",fontSize:16,fontWeight:"700"},
  err:{color:colors.danger},
});
