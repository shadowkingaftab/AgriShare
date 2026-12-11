import React, { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet, ScrollView, Alert } from "react-native";
import { useAuth } from "../lib/auth";
import { colors } from "../theme";

export default function LoginScreen() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<"login"|"register">("login");
  const [name,setName]=useState(""); const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [role,setRole]=useState<"FARMER"|"OWNER">("FARMER");
  const [busy,setBusy]=useState(false);
  const submit = async () => {
    setBusy(true);
    try { if(mode==="register") await register({name,email,password,role}); else await login(email,password); }
    catch(e:any){ Alert.alert("Sign in failed", e?.message || "Please check details and try again."); }
    finally { setBusy(false); }
  };
  return (
    <ScrollView contentContainerStyle={s.wrap}>
      <Text style={s.eyebrow}>AGRISHARE</Text>
      <Text style={s.title}>Farm equipment,{`\n`}when you need it.</Text>
      <Text style={s.muted}>Phone OTP is the production target. SMS is not configured in this environment, so this build uses real email/password auth against the same backend.</Text>
      <View style={s.notice}><Text style={s.noticeText}>Phone OTP status: not configured. No fake OTP is accepted.</Text></View>
      <View style={s.card}>
        <View style={s.row}>
          <Pressable onPress={()=>setMode("login")} style={[s.seg, mode==="login"&&s.segOn]}><Text style={[s.segT, mode==="login"&&s.segTOn]}>Sign in</Text></Pressable>
          <Pressable onPress={()=>setMode("register")} style={[s.seg, mode==="register"&&s.segOn]}><Text style={[s.segT, mode==="register"&&s.segTOn]}>Create account</Text></Pressable>
        </View>
        {mode==="register" && <TextInput style={s.input} placeholder="Full name" value={name} onChangeText={setName} />}
        {mode==="register" && <View style={s.row}>
          <Pressable onPress={()=>setRole("FARMER")} style={[s.seg, role==="FARMER"&&s.segOn]}><Text style={[s.segT, role==="FARMER"&&s.segTOn]}>Farmer</Text></Pressable>
          <Pressable onPress={()=>setRole("OWNER")} style={[s.seg, role==="OWNER"&&s.segOn]}><Text style={[s.segT, role==="OWNER"&&s.segTOn]}>Owner</Text></Pressable>
        </View>}
        <TextInput style={s.input} placeholder="Email" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
        <TextInput style={s.input} placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} />
        <Pressable onPress={submit} disabled={busy} style={[s.btn, busy&&{opacity:0.6}]}><Text style={s.btnT}>{busy?"Please wait...":(mode==="login"?"Sign in":"Create account")}</Text></Pressable>
      </View>
    </ScrollView>
  );
}
const s = StyleSheet.create({
  wrap:{padding:24,paddingTop:56,backgroundColor:colors.bg,flexGrow:1},
  eyebrow:{fontSize:12,fontWeight:"700",letterSpacing:2,color:"#6b7c67",marginBottom:12},
  title:{fontSize:38,lineHeight:42,fontWeight:"700",color:colors.ink,marginBottom:12},
  muted:{fontSize:16,lineHeight:24,color:colors.muted,marginBottom:16},
  notice:{backgroundColor:"#f6f1e8",borderColor:"#eadfca",borderWidth:1,padding:12,borderRadius:10,marginBottom:16},
  noticeText:{color:"#7a5a33",fontSize:14,lineHeight:20},
  card:{backgroundColor:"#fff",borderColor:colors.line,borderWidth:1,borderRadius:16,padding:16,gap:12},
  row:{flexDirection:"row",gap:8},
  seg:{flex:1,minHeight:44,borderRadius:10,borderWidth:1,borderColor:colors.line,alignItems:"center",justifyContent:"center",backgroundColor:"#fff"},
  segOn:{backgroundColor:colors.greenSoft,borderColor:"#9bb39a"},
  segT:{color:colors.muted,fontWeight:"600"},
  segTOn:{color:colors.green},
  input:{minHeight:50,borderWidth:1,borderColor:"#d7dfd2",borderRadius:10,paddingHorizontal:14,fontSize:16,backgroundColor:"#fff",color:colors.ink},
  btn:{minHeight:50,backgroundColor:colors.green,borderRadius:10,alignItems:"center",justifyContent:"center",marginTop:4},
  btnT:{color:"#f7f8f2",fontSize:16,fontWeight:"700"},
});
