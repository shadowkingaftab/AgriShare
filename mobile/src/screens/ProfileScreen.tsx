import React from "react";
import { View, Text, StyleSheet, ScrollView, Pressable } from "react-native";
import { useAuth } from "../lib/auth";
import { colors } from "../theme";

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  return (
    <ScrollView contentContainerStyle={s.wrap}>
      <Text style={s.title}>Profile</Text>
      <View style={s.card}>
        <Row label="Name" value={user?.name || "—"} />
        <Row label="Email" value={user?.email || "—"} />
        <Row label="Role" value={user?.role || "—"} />
        <Row label="Trust score" value={String(user?.trustScore ?? "—")} />
      </View>
      <View style={s.notice}><Text style={s.noticeT}>This native Expo app uses the same AgriShare backend as the web app. Phone OTP, real payments, invoices/PDF, push notifications, and AI image recognition require configured backend providers and are not faked.</Text></View>
      <Pressable style={s.btn} onPress={logout}><Text style={s.btnT}>Sign out</Text></Pressable>
    </ScrollView>
  );
}
function Row({label,value}:{label:string;value:string}){ return <View style={s.row}><Text style={s.label}>{label}</Text><Text style={s.value}>{value}</Text></View>; }
const s=StyleSheet.create({ wrap:{padding:20,gap:14,backgroundColor:colors.bg}, title:{fontSize:30,fontWeight:"700",color:colors.ink}, card:{backgroundColor:"#fff",borderColor:colors.line,borderWidth:1,borderRadius:14,padding:16,gap:10}, row:{flexDirection:"row",justifyContent:"space-between",gap:12}, label:{fontSize:14,color:colors.muted}, value:{fontSize:15,fontWeight:"600",color:colors.ink}, notice:{backgroundColor:"#f6f1e8",borderColor:"#eadfca",borderWidth:1,padding:12,borderRadius:10}, noticeT:{color:"#7a5a33",fontSize:14,lineHeight:20}, btn:{minHeight:50,backgroundColor:"#fff",borderWidth:1,borderColor:"#d7a7a2",borderRadius:10,alignItems:"center",justifyContent:"center"}, btnT:{color:colors.danger,fontWeight:"700",fontSize:16} });
