import React, { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet, ScrollView, Alert } from "react-native";
import { useAuth } from "../lib/auth";
import { colors } from "../theme";

export default function LoginScreen() {
  const { requestOtp, verifyOtp } = useAuth();
  const [step, setStep] = useState<"phone"|"otp">("phone");
  const [purpose, setPurpose] = useState<"LOGIN"|"REGISTER">("LOGIN");
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<"FARMER"|"OWNER">("FARMER");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string>("");

  const sendOtp = async () => {
    setBusy(true);
    try {
      const r = await requestOtp(phone, purpose);
      setNotice(`${r.delivery}${r.devMode ? " (DEV mode - not real SMS)" : ""}`);
      setStep("otp");
    } catch (e:any) {
      Alert.alert("OTP not sent", e?.message || "Could not send OTP.");
    } finally { setBusy(false); }
  };

  const confirm = async () => {
    setBusy(true);
    try {
      await verifyOtp({ phone, code, purpose, name: purpose==="REGISTER"?name:undefined, role: purpose==="REGISTER"?role:undefined });
    } catch (e:any) {
      Alert.alert("Verification failed", e?.message || "Please check the OTP and try again.");
    } finally { setBusy(false); }
  };

  return (
    <ScrollView contentContainerStyle={s.wrap} keyboardShouldPersistTaps="handled">
      <Text style={s.eyebrow}>AGRISHARE</Text>
      <Text style={s.title}>Farm equipment,{`\n`}when you need it.</Text>
      <Text style={s.muted}>Sign in with your Indian mobile number. We verify with an SMS OTP (real SMS when configured).</Text>
      <View style={s.notice}><Text style={s.noticeText}>{notice || "OTP status: real SMS requires provider configuration on the server (SMS_PROVIDER=twilio + credentials). No fake OTP acceptance."}</Text></View>
      <View style={s.card}>
        <View style={s.row}>
          <Pressable onPress={()=>{setPurpose("LOGIN"); setStep("phone");}} style={[s.seg, purpose==="LOGIN"&&s.segOn]}><Text style={[s.segT, purpose==="LOGIN"&&s.segTOn]}>Sign in</Text></Pressable>
          <Pressable onPress={()=>{setPurpose("REGISTER"); setStep("phone");}} style={[s.seg, purpose==="REGISTER"&&s.segOn]}><Text style={[s.segT, purpose==="REGISTER"&&s.segTOn]}>New account</Text></Pressable>
        </View>

        <TextInput style={s.input} placeholder="Mobile number (+91...)" keyboardType="phone-pad" value={phone} onChangeText={setPhone} />
        {purpose==="REGISTER" && <TextInput style={s.input} placeholder="Full name" value={name} onChangeText={setName} />}
        {purpose==="REGISTER" && <View style={s.row}>
          <Pressable onPress={()=>setRole("FARMER")} style={[s.seg, role==="FARMER"&&s.segOn]}><Text style={[s.segT, role==="FARMER"&&s.segTOn]}>Farmer</Text></Pressable>
          <Pressable onPress={()=>setRole("OWNER")} style={[s.seg, role==="OWNER"&&s.segOn]}><Text style={[s.segT, role==="OWNER"&&s.segTOn]}>Owner</Text></Pressable>
        </View>}

        {step==="otp" && <TextInput style={s.input} placeholder="6-digit OTP" keyboardType="number-pad" value={code} onChangeText={setCode} maxLength={6} />}

        {step==="phone" ? (
          <Pressable onPress={sendOtp} disabled={busy} style={[s.btn, busy&&{opacity:0.6}]}><Text style={s.btnT}>{busy?"Sending OTP...":"Send OTP"}</Text></Pressable>
        ) : (
          <>
            <Pressable onPress={confirm} disabled={busy} style={[s.btn, busy&&{opacity:0.6}]}><Text style={s.btnT}>{busy?"Verifying...":"Verify & continue"}</Text></Pressable>
            <Pressable onPress={sendOtp} disabled={busy} style={[s.btn2]}><Text style={s.btn2T}>Resend OTP</Text></Pressable>
            <Pressable onPress={()=>{setStep("phone"); setCode("");}} style={[s.btn2]}><Text style={s.btn2T}>Change number</Text></Pressable>
          </>
        )}
      </View>
      <Text style={s.foot}>By continuing you agree to AgriShare terms. Real SMS is sent only when the server SMS provider is configured.</Text>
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
  btn2:{minHeight:44,borderRadius:10,alignItems:"center",justifyContent:"center"},
  btn2T:{color:colors.green,fontSize:15,fontWeight:"600"},
  foot:{marginTop:16,color:colors.muted,fontSize:13,lineHeight:18}
});
