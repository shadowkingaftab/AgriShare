import i18n from "i18next";
import { initReactI18next } from "react-i18next";

export const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी" },
  { code: "kn", label: "ಕನ್ನಡ" },
  { code: "ta", label: "தமிழ்" },
  { code: "te", label: "తెలుగు" },
  { code: "mr", label: "मराठी" },
] as const;

const resources = {
  en: { translation: {
    brand: "AgriShare",
    tagline: "Rent the right farm machine, right when you need it.",
    nav: { home: "Home", browse: "Browse equipment", how: "How it works", about: "About", contact: "Contact", login: "Sign in", dashboard: "Dashboard" },
    hero: { eyebrow: "GROW MORE, OWN LESS", titleA: "The right machine.", titleB: "Right when you need it.", body: "Find trusted farm equipment from nearby owners. Clear hourly pricing, real availability, and booking you can track.", cta: "Find equipment", secondary: "List your machine" },
    search: { placeholder: "What do you need? e.g. tractor, rotavator", button: "Search machines", location: "Use my location", locating: "Getting location...", locationDenied: "Location permission was not granted. You can still search manually.", radius: "Radius" },
    sections: { nearby: "Nearby equipment", how: "How it works", owners: "For machine owners", trust: "Built for real farm work" },
    how: { s1t: "Find what you need", s1b: "Search by machine name, category, price, and distance.", s2t: "Book with confidence", s2b: "See clear rates, owner details, and availability before you request.", s3t: "Get back to growing", s3b: "Use the right equipment for the job and track the booking." },
    listing: { perHour: "/ hour", topRated: "Top rated", available: "Available", unavailable: "Unavailable", rent: "Rent", view: "View details", noResults: "No machines match your search yet.", loading: "Loading available machines..." },
    booking: { title: "Request this machine", start: "Rental starts", end: "Rental ends", review: "Review bill", confirm: "Confirm booking request", signIn: "Sign in to continue", createAccount: "Create a farmer account", name: "Name", email: "Email", password: "Password", total: "Total due", held: "Amount held in wallet", success: "Booking request sent", done: "Done", demoCredit: "Add ₹5,000 demo credit (dev only)", wallet: "Wallet balance" },
    footer: { line: "Rooted in community. Growing together.", rights: "© 2026 AgriShare" },
    common: { loading: "Loading...", error: "Something went wrong", retry: "Try again", km: "km" },
  } },
  hi: { translation: {
    brand: "एग्रीशेयर",
    tagline: "सही कृषि मशीन, जब ज़रूरत हो तब किराए पर।",
    nav: { home: "होम", browse: "उपकरण देखें", how: "कैसे काम करता है", about: "हमारे बारे में", contact: "संपर्क", login: "साइन इन", dashboard: "डैशबोर्ड" },
    hero: { eyebrow: "कम खरीदें, ज्यादा उगाएं", titleA: "सही मशीन।", titleB: "सही समय पर।", body: "पास के मालिकों से भरोसेमंद कृषि उपकरण खोजें। साफ प्रति-घंटा दाम, असली उपलब्धता और ट्रैक होने वाली बुकिंग।", cta: "उपकरण खोजें", secondary: "अपनी मशीन सूचीबद्ध करें" },
    search: { placeholder: "क्या चाहिए? जैसे ट्रैक्टर, रोटावेटर", button: "मशीन खोजें", location: "मेरी लोकेशन उपयोग करें", locating: "लोकेशन मिल रही है...", locationDenied: "लोकेशन अनुमति नहीं मिली। आप फिर भी खोज सकते हैं।", radius: "दूरी" },
    sections: { nearby: "पास के उपकरण", how: "कैसे काम करता है", owners: "मशीन मालिकों के लिए", trust: "असली खेती के काम के लिए" },
    how: { s1t: "ज़रूरत खोजें", s1b: "मशीन नाम, श्रेणी, कीमत और दूरी से खोजें।", s2t: "भरोसे से बुक करें", s2b: "अनुरोध से पहले दाम, मालिक विवरण और उपलब्धता देखें।", s3t: "खेती पर वापस लौटें", s3b: "सही उपकरण उपयोग करें और बुकिंग ट्रैक करें।" },
    listing: { perHour: "/ घंटा", topRated: "टॉप रेटेड", available: "उपलब्ध", unavailable: "उपलब्ध नहीं", rent: "किराए पर लें", view: "विवरण देखें", noResults: "आपकी खोज से कोई मशीन नहीं मिली।", loading: "उपलब्ध मशीनें लोड हो रही हैं..." },
    booking: { title: "इस मशीन का अनुरोध करें", start: "किराया शुरू", end: "किराया समाप्त", review: "बिल देखें", confirm: "बुकिंग अनुरोध भेजें", signIn: "जारी रखने के लिए साइन इन करें", createAccount: "किसान खाता बनाएं", name: "नाम", email: "ईमेल", password: "पासवर्ड", total: "कुल देय", held: "वॉलेट में रोकी गई राशि", success: "बुकिंग अनुरोध भेजा गया", done: "हो गया", demoCredit: "₹5,000 डेमो क्रेडिट जोड़ें (डेव)", wallet: "वॉलेट बैलेंस" },
    footer: { line: "समुदाय से जुड़ा। साथ मिलकर बढ़ता।", rights: "© 2026 एग्रीशेयर" },
    common: { loading: "लोड हो रहा है...", error: "कुछ गलत हुआ", retry: "फिर कोशिश करें", km: "किमी" },
  } },
  kn: { translation: {
    brand: "ಅಗ್ರಿಶೇರ್", tagline: "ನಿಮಗೆ ಬೇಕಾದ ಕೃಷಿ ಯಂತ್ರ, ಬೇಕಾದಾಗ ಬಾಡಿಗೆಗೆ.",
    nav: { home: "ಮುಖಪುಟ", browse: "ಯಂತ್ರಗಳು", how: "ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ", about: "ನಮ್ಮ ಬಗ್ಗೆ", contact: "ಸಂಪರ್ಕ", login: "ಸೈನ್ ಇನ್", dashboard: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್" },
    hero: { eyebrow: "ಕಡಿಮೆ ಖರೀದಿ, ಹೆಚ್ಚು ಬೆಳೆಯಿರಿ", titleA: "ಸರಿಯಾದ ಯಂತ್ರ.", titleB: "ಸರಿಯಾದ ಸಮಯದಲ್ಲಿ.", body: "ಹತ್ತಿರದ ಮಾಲೀಕರಿಂದ ವಿಶ್ವಾಸಾರ್ಹ ಕೃಷಿ ಉಪಕರಣಗಳನ್ನು ಹುಡುಕಿ. ಸ್ಪಷ್ಟ ಗಂಟೆ ದರ, ನಿಜ ಲಭ್ಯತೆ.", cta: "ಉಪಕರಣ ಹುಡುಕಿ", secondary: "ನಿಮ್ಮ ಯಂತ್ರ ಪಟ್ಟಿಮಾಡಿ" },
    search: { placeholder: "ಏನು ಬೇಕು? ಉದಾ: ಟ್ರ್ಯಾಕ್ಟರ್, ರೋಟವೇಟರ್", button: "ಯಂತ್ರ ಹುಡುಕಿ", location: "ನನ್ನ ಸ್ಥಳ ಬಳಸಿ", locating: "ಸ್ಥಳ ಪಡೆಯುತ್ತಿದೆ...", locationDenied: "ಸ್ಥಳ ಅನುಮತಿ ಸಿಗಲಿಲ್ಲ. ನೀವು ಹಸ್ತಚಾಲಿತವಾಗಿ ಹುಡುಕಬಹುದು.", radius: "ದೂರ" },
    sections: { nearby: "ಹತ್ತಿರದ ಉಪಕರಣಗಳು", how: "ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ", owners: "ಯಂತ್ರ ಮಾಲೀಕರಿಗೆ", trust: "ನಿಜ ಕೃಷಿ ಕೆಲಸಕ್ಕೆ" },
    how: { s1t: "ಬೇಕಾದ್ದನ್ನು ಹುಡುಕಿ", s1b: "ಹೆಸರು, ವರ್ಗ, ಬೆಲೆ, ದೂರದಿಂದ ಹುಡುಕಿ.", s2t: "ವಿಶ್ವಾಸದಿಂದ ಬುಕ್ ಮಾಡಿ", s2b: "ವಿನಂತಿಸುವ ಮೊದಲು ದರ ಮತ್ತು ಲಭ್ಯತೆ ನೋಡಿ.", s3t: "ಬೆಳೆಯಲು ಹಿಂತಿರುಗಿ", s3b: "ಸರಿಯಾದ ಉಪಕರಣ ಬಳಸಿ ಮತ್ತು ಬುಕ್ಕಿಂಗ್ ಟ್ರ್ಯಾಕ್ ಮಾಡಿ." },
    listing: { perHour: "/ ಗಂಟೆ", topRated: "ಉತ್ತಮ ರೇಟಿಂಗ್", available: "ಲಭ್ಯ", unavailable: "ಲಭ್ಯವಿಲ್ಲ", rent: "ಬಾಡಿಗೆ", view: "ವಿವರ ನೋಡಿ", noResults: "ನಿಮ್ಮ ಹುಡುಕಾಟಕ್ಕೆ ಯಂತ್ರಗಳು ಸಿಗಲಿಲ್ಲ.", loading: "ಲಭ್ಯ ಯಂತ್ರಗಳನ್ನು ಲೋಡ್ ಮಾಡುತ್ತಿದೆ..." },
    booking: { title: "ಈ ಯಂತ್ರ ವಿನಂತಿಸಿ", start: "ಬಾಡಿಗೆ ಆರಂಭ", end: "ಬಾಡಿಗೆ ಮುಕ್ತಾಯ", review: "ಬಿಲ್ ನೋಡಿ", confirm: "ಬುಕಿಂಗ್ ವಿನಂತಿ ಕಳುಹಿಸಿ", signIn: "ಮುಂದುವರಿಸಲು ಸೈನ್ ಇನ್", createAccount: "ರೈತ ಖಾತೆ ರಚಿಸಿ", name: "ಹೆಸರು", email: "ಇಮೇಲ್", password: "ಪಾಸ್‌ವರ್ಡ್", total: "ಒಟ್ಟು ಮೊತ್ತ", held: "ವಾಲೆಟ್‌ನಲ್ಲಿ ಹಿಡಿದ ಮೊತ್ತ", success: "ಬುಕಿಂಗ್ ವಿನಂತಿ ಕಳುಹಿಸಲಾಗಿದೆ", done: "ಆಯಿತು", demoCredit: "₹5,000 ಡೆಮೋ ಕ್ರೆಡಿಟ್ ಸೇರಿಸಿ (dev)", wallet: "ವಾಲೆಟ್ ಬ್ಯಾಲೆನ್ಸ್" },
    footer: { line: "ಸಮುದಾಯದಲ್ಲಿ ಬೇರು. ಒಟ್ಟಿಗೆ ಬೆಳೆಯುವುದು.", rights: "© 2026 ಅಗ್ರಿಶೇರ್" },
    common: { loading: "ಲೋಡ್ ಆಗುತ್ತಿದೆ...", error: "ಏನೋ ತಪ್ಪಾಗಿದೆ", retry: "ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ", km: "ಕಿಮೀ" },
  } },
  ta: { translation: {
    brand: "அக்ரிஷேர்", tagline: "தேவையான வேளாண் இயந்திரம், தேவையான போது வாடகைக்கு.",
    nav: { home: "முகப்பு", browse: "இயந்திரங்கள்", how: "எப்படி வேலை செய்கிறது", about: "எங்களை பற்றி", contact: "தொடர்பு", login: "உள்நுழை", dashboard: "டாஷ்போர்டு" },
    hero: { eyebrow: "குறைவாக வாங்குங்கள், அதிகமாக வளருங்கள்", titleA: "சரியான இயந்திரம்.", titleB: "சரியான நேரத்தில்.", body: "அருகிலுள்ள உரிமையாளர்களிடமிருந்து நம்பகமான வேளாண் உபகரணங்களை கண்டறியுங்கள்.", cta: "உபகரணம் தேடு", secondary: "உங்கள் இயந்திரத்தை பட்டியலிடுங்கள்" },
    search: { placeholder: "என்ன வேண்டும்? உதா: டிராக்டர், ரோட்டவேட்டர்", button: "இயந்திரம் தேடு", location: "என் இருப்பிடத்தை பயன்படுத்து", locating: "இருப்பிடம் பெறுகிறது...", locationDenied: "இருப்பிட அனுமதி இல்லை. கைமுறையாக தேடலாம்.", radius: "தூரம்" },
    sections: { nearby: "அருகிலுள்ள உபகரணங்கள்", how: "எப்படி வேலை செய்கிறது", owners: "இயந்திர உரிமையாளர்களுக்கு", trust: "உண்மையான விவசாய வேலைக்கு" },
    how: { s1t: "தேவையானதை கண்டறி", s1b: "பெயர், வகை, விலை, தூரம் மூலம் தேடுங்கள்.", s2t: "நம்பிக்கையுடன் முன்பதிவு", s2b: "கோரிக்கைக்கு முன் விலை மற்றும் கிடைப்பதை பார்க்கவும்.", s3t: "விவசாயத்திற்கு திரும்புங்கள்", s3b: "சரியான உபகரணத்தை பயன்படுத்தி முன்பதிவை கண்காணிக்கவும்." },
    listing: { perHour: "/ மணி", topRated: "சிறந்த மதிப்பீடு", available: "கிடைக்கும்", unavailable: "கிடைக்கவில்லை", rent: "வாடகை", view: "விவரம் காண", noResults: "உங்கள் தேடலுக்கு இயந்திரங்கள் இல்லை.", loading: "இயந்திரங்கள் ஏற்றப்படுகிறது..." },
    booking: { title: "இந்த இயந்திரத்தை கோருங்கள்", start: "வாடகை தொடக்கம்", end: "வாடகை முடிவு", review: "பில் பார்க்க", confirm: "முன்பதிவு கோரிக்கை அனுப்பு", signIn: "தொடர உள்நுழையவும்", createAccount: "விவசாயி கணக்கு உருவாக்கு", name: "பெயர்", email: "மின்னஞ்சல்", password: "கடவுச்சொல்", total: "மொத்தம்", held: "வாலட்டில் நிறுத்தப்பட்ட தொகை", success: "முன்பதிவு கோரிக்கை அனுப்பப்பட்டது", done: "முடிந்தது", demoCredit: "₹5,000 டெமோ கிரெடிட் சேர் (dev)", wallet: "வாலட் இருப்பு" },
    footer: { line: "சமூகத்தில் வேரூன்றி. ஒன்றாக வளர்கிறோம்.", rights: "© 2026 அக்ரிஷேர்" },
    common: { loading: "ஏற்றுகிறது...", error: "ஏதோ தவறு", retry: "மீண்டும் முயற்சி", km: "கிமீ" },
  } },
  te: { translation: {
    brand: "అగ్రిషేర్", tagline: "మీకు అవసరమైన వ్యవసాయ యంత్రం, అవసరమైనప్పుడు అద్దెకు.",
    nav: { home: "హోమ్", browse: "యంత్రాలు", how: "ఎలా పనిచేస్తుంది", about: "మా గురించి", contact: "సంప్రదించండి", login: "సైన్ ఇన్", dashboard: "డాష్‌బోర్డ్" },
    hero: { eyebrow: "తక్కువ కొనండి, ఎక్కువ పండించండి", titleA: "సరైన యంత్రం.", titleB: "సరైన సమయంలో.", body: "దగ్గర్లోని యజమానుల నుండి నమ్మకమైన వ్యవసాయ పరికరాలు కనుగొనండి.", cta: "పరికరం కనుగొనండి", secondary: "మీ యంత్రాన్ని జాబితా చేయండి" },
    search: { placeholder: "ఏమి కావాలి? ఉదా: ట్రాక్టర్, రోటవేటర్", button: "యంత్రం వెతకండి", location: "నా స్థానం ఉపయోగించు", locating: "స్థానం పొందుతోంది...", locationDenied: "స్థాన అనుమతి లేదు. మీరు మాన్యువల్‌గా వెతకవచ్చు.", radius: "దూరం" },
    sections: { nearby: "దగ్గర్లోని పరికరాలు", how: "ఎలా పనిచేస్తుంది", owners: "యంత్ర యజమానులకు", trust: "నిజమైన వ్యవసాయ పనికి" },
    how: { s1t: "అవసరమైనది కనుగొనండి", s1b: "పేరు, వర్గం, ధర, దూరం ద్వారా వెతకండి.", s2t: "నమ్మకంగా బుక్ చేయండి", s2b: "అభ్యర్థించే ముందు ధర మరియు లభ్యత చూడండి.", s3t: "సాగుకు తిరిగి వెళ్లండి", s3b: "సరైన పరికరం వాడి బుకింగ్ ట్రాక్ చేయండి." },
    listing: { perHour: "/ గంట", topRated: "టాప్ రేటెడ్", available: "అందుబాటులో", unavailable: "అందుబాటులో లేదు", rent: "అద్దె", view: "వివరాలు చూడండి", noResults: "మీ వెతుకులాటకు యంత్రాలు లేవు.", loading: "యంత్రాలు లోడ్ అవుతున్నాయి..." },
    booking: { title: "ఈ యంత్రాన్ని అభ్యర్థించండి", start: "అద్దె ప్రారంభం", end: "అద్దె ముగింపు", review: "బిల్ చూడండి", confirm: "బుకింగ్ అభ్యర్థన పంపండి", signIn: "కొనసాగడానికి సైన్ ఇన్", createAccount: "రైతు ఖాతా సృష్టించండి", name: "పేరు", email: "ఇమెయిల్", password: "పాస్‌వర్డ్", total: "మొత్తం", held: "వాలెట్‌లో నిలిపిన మొత్తం", success: "బుకింగ్ అభ్యర్థన పంపబడింది", done: "పూర్తి", demoCredit: "₹5,000 డెమో క్రెడిట్ జోడించు (dev)", wallet: "వాలెట్ బ్యాలెన్స్" },
    footer: { line: "సముదాయంలో పాతుకుపోయింది. కలిసి ఎదుగుదాం.", rights: "© 2026 అగ్రిషేర్" },
    common: { loading: "లోడ్ అవుతోంది...", error: "ఏదో తప్పు జరిగింది", retry: "మళ్లీ ప్రయత్నించండి", km: "కి.మీ" },
  } },
  mr: { translation: {
    brand: "अ‍ॅग्रीशेअर", tagline: "योग्य शेती मशीन, गरजेच्या वेळी भाड्याने.",
    nav: { home: "मुख्यपृष्ठ", browse: "उपकरणे", how: "कसे काम करते", about: "आमच्याबद्दल", contact: "संपर्क", login: "साइन इन", dashboard: "डॅशबोर्ड" },
    hero: { eyebrow: "कमी खरेदी, जास्त पीक", titleA: "योग्य मशीन.", titleB: "योग्य वेळी.", body: "जवळच्या मालकांकडून विश्वासार्ह शेती उपकरणे शोधा. स्पष्ट तास दर, खरी उपलब्धता.", cta: "उपकरण शोधा", secondary: "तुमचे मशीन सूचीबद्ध करा" },
    search: { placeholder: "काय हवे? उदा. ट्रॅक्टर, रोटाव्हेटर", button: "मशीन शोधा", location: "माझे स्थान वापरा", locating: "स्थान मिळवत आहे...", locationDenied: "स्थान परवानगी मिळाली नाही. तुम्ही हाताने शोधू शकता.", radius: "त्रिज्या" },
    sections: { nearby: "जवळची उपकरणे", how: "कसे काम करते", owners: "मशीन मालकांसाठी", trust: "खऱ्या शेती कामासाठी" },
    how: { s1t: "गरज शोधा", s1b: "नाव, प्रकार, किंमत आणि अंतराने शोधा.", s2t: "विश्वासाने बुक करा", s2b: "विनंतीपूर्वी दर आणि उपलब्धता पहा.", s3t: "शेतीकडे परत जा", s3b: "योग्य उपकरण वापरा आणि बुकिंग ट्रॅक करा." },
    listing: { perHour: "/ तास", topRated: "टॉप रेटेड", available: "उपलब्ध", unavailable: "उपलब्ध नाही", rent: "भाड्याने घ्या", view: "तपशील पहा", noResults: "तुमच्या शोधासाठी मशीन सापडली नाही.", loading: "उपलब्ध मशीन लोड होत आहेत..." },
    booking: { title: "या मशीनची विनंती करा", start: "भाडे सुरू", end: "भाडे संपे", review: "बिल पहा", confirm: "बुकिंग विनंती पाठवा", signIn: "पुढे जाण्यास साइन इन करा", createAccount: "शेतकरी खाते तयार करा", name: "नाव", email: "ईमेल", password: "पासवर्ड", total: "एकूण देय", held: "वॉलेटमध्ये ठेवलेली रक्कम", success: "बुकिंग विनंती पाठवली", done: "झाले", demoCredit: "₹5,000 डेमो क्रेडिट जोडा (dev)", wallet: "वॉलेट शिल्लक" },
    footer: { line: "समुदायात रुजलेले. एकत्र वाढूया.", rights: "© 2026 अ‍ॅग्रीशेअर" },
    common: { loading: "लोड होत आहे...", error: "काहीतरी चूक झाली", retry: "पुन्हा प्रयत्न करा", km: "किमी" },
  } },
};

const saved = typeof localStorage !== "undefined" ? localStorage.getItem("agrishare_lang") : null;

void i18n.use(initReactI18next).init({
  resources,
  lng: saved || "en",
  fallbackLng: "en",
  interpolation: { escapeValue: false },
});

export default i18n;
