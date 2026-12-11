import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView, TextInput, Pressable, Alert, Image } from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { api } from "../lib/api";
import { colors } from "../theme";

const CATS = ["TRACTOR","HARVESTER","SPRAYER","PLOUGH","SEEDER","ROTAVATOR","PUMP","THRESHER","OTHER"];

export default function AddMachineScreen({ navigation }: any) {
  const [name,setName]=useState(""); const [category,setCategory]=useState("TRACTOR"); const [description,setDescription]=useState(""); const [price,setPrice]=useState("800");
  const [lat,setLat]=useState(""); const [lng,setLng]=useState(""); const [imageUri,setImageUri]=useState<string|null>(null); const [busy,setBusy]=useState(false);
  const [msg,setMsg]=useState("");

  const pickImage = async (useCamera:boolean) => {
    const perm = useCamera ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (perm.status !== "granted") { Alert.alert("Permission needed", useCamera ? "Camera permission is required to take a photo." : "Photo library permission is required."); return; }
    const result = useCamera
      ? await ImagePicker.launchCameraAsync({ mediaTypes: ["images"], quality: 0.6 })
      : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.6 });
    if (!result.canceled && result.assets[0]) { setImageUri(result.assets[0].uri); setMsg("Photo selected. AI recognition is not configured; please confirm details manually."); }
  };

  const useLocation = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") { Alert.alert("Location permission denied", "You can enter coordinates manually."); return; }
    const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    setLat(String(pos.coords.latitude)); setLng(String(pos.coords.longitude));
  };

  const save = async () => {
    setBusy(true); setMsg("");
    try {
      const body:any = { name, category, description: description || null, dailyRate: Math.round(Number(price)*100), isAvailable: true };
      if (lat && lng) { body.latitude = Number(lat); body.longitude = Number(lng); }
      await api.createMachine(body);
      Alert.alert("Listing created", "Your machine was listed. (Photo upload/AI recognition requires configured storage/vision backend.)");
      navigation.goBack();
    } catch(e:any){ Alert.alert("Could not save", e.message||"Failed"); }
    finally { setBusy(false); }
  };

  return (
    <ScrollView contentContainerStyle={s.wrap}>
      <Text style={s.title}>Add equipment</Text>
      <Text style={s.muted}>Create a real listing on the backend. Photo capture is native; AI recognition/storage are not configured in this environment, so details are entered manually.</Text>
      <View style={s.row}>
        <Pressable style={s.btn2} onPress={()=>pickImage(true)}><Text style={s.btn2T}>Take photo</Text></Pressable>
        <Pressable style={s.btn2} onPress={()=>pickImage(false)}><Text style={s.btn2T}>Choose photo</Text></Pressable>
      </View>
      {imageUri ? <Image source={{uri:imageUri}} style={s.preview} /> : null}
      {msg ? <Text style={s.notice}>{msg}</Text> : null}
      <TextInput style={s.input} placeholder="Machine name (e.g. Mahindra 575 DI)" value={name} onChangeText={setName} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8}}>
        {CATS.map(c => <Pressable key={c} onPress={()=>setCategory(c)} style={[s.chip, category===c&&s.chipOn]}><Text style={[s.chipT, category===c&&s.chipTOn]}>{c}</Text></Pressable>)}
      </ScrollView>
      <TextInput style={[s.input,{minHeight:90}]} placeholder="Description / condition" value={description} onChangeText={setDescription} multiline />
      <TextInput style={s.input} placeholder="Hourly rate (₹)" value={price} onChangeText={setPrice} keyboardType="numeric" />
      <View style={s.row}>
        <TextInput style={[s.input,{flex:1}]} placeholder="Latitude (optional)" value={lat} onChangeText={setLat} keyboardType="numeric" />
        <TextInput style={[s.input,{flex:1}]} placeholder="Longitude (optional)" value={lng} onChangeText={setLng} keyboardType="numeric" />
      </View>
      <Pressable style={s.btn2} onPress={useLocation}><Text style={s.btn2T}>Use current GPS location</Text></Pressable>
      <Pressable style={[s.btn, busy&&{opacity:0.6}]} disabled={busy || !name} onPress={save}><Text style={s.btnT}>{busy?"Saving...":"Publish listing"}</Text></Pressable>
    </ScrollView>
  );
}
const s=StyleSheet.create({
  wrap:{padding:20,gap:12,backgroundColor:colors.bg},
  title:{fontSize:30,fontWeight:"700",color:colors.ink}, muted:{fontSize:15,color:colors.muted,lineHeight:22},
  row:{flexDirection:"row",gap:8,flexWrap:"wrap"},
  input:{minHeight:48,borderWidth:1,borderColor:"#d7dfd2",borderRadius:10,paddingHorizontal:14,backgroundColor:"#fff",fontSize:16},
  btn:{minHeight:50,backgroundColor:colors.green,borderRadius:10,alignItems:"center",justifyContent:"center",marginTop:4}, btnT:{color:"#fff",fontWeight:"700",fontSize:16},
  btn2:{minHeight:44,paddingHorizontal:14,backgroundColor:"#fff",borderWidth:1,borderColor:"#cfd8c8",borderRadius:10,alignItems:"center",justifyContent:"center"}, btn2T:{color:colors.ink,fontWeight:"700"},
  chip:{paddingHorizontal:12,minHeight:38,borderRadius:20,borderWidth:1,borderColor:colors.line,backgroundColor:"#fff",justifyContent:"center"}, chipOn:{backgroundColor:colors.greenSoft,borderColor:"#9bb39a"},
  chipT:{fontSize:12,fontWeight:"700",color:colors.muted}, chipTOn:{color:colors.green},
  preview:{width:"100%",height:220,borderRadius:12,backgroundColor:"#eee"}, notice:{fontSize:14,color:"#7a5a33",lineHeight:20},
});
