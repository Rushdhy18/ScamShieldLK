const en = {
  warnings: {},
  advice: {
    verify: "Verify the request through an official app, website or phone number you obtain independently.",
    secrets: "Keep passwords, PINs and one-time codes private.",
    payment: "Wait until you verify the recipient and request before sending money or personal details.",
    bank: "If you already sent money or shared banking details, contact your financial institution promptly through its official channels.",
    link: "Leave the submitted link unopened. Find the organisation's official website or app independently.",
    pause: "Pause before acting and check the request with a trusted person or organisation.",
    unknown: "There is too little information to assess the risk. Verify the request through an official app, website or phone number you obtain independently.",
    low: "Few warning indicators were found. Verify unexpected requests independently.",
  },
  summary: {
    unknown: "There was too little information for the rules to estimate risk.",
    clear: "The rules found no warning signs in the submitted message.",
    signs: (mode, count, level) => (mode === "hybrid" ? "Local checks and AI-assisted analysis" : "Local checks") +
      " identified " + count + (count === 1 ? " warning sign" : " warning signs") +
      ". The heuristic risk level is " + level + ". Verify the request independently.",
    disclaimer: "The score is a heuristic risk indicator. It cannot establish safety, measure the probability of fraud or confirm fraud.",
    url: " Only the address was analysed. The website was never visited or verified.",
    screenshot: " The screenshot was read by AI. Visible senders, organisations and websites were not independently verified.",
  },
};

const si = {
  warnings: {
    urgency: ["ඉක්මන් කිරීමට බලපෑම්", "පණිවිඩය ඉක්මනින් ක්‍රියා කරන ලෙස කාල සීමාවක් හෝ තර්ජනයක් දක්වයි."],
    otp_request: ["එක් වරක් භාවිත කරන කේතයක් ඉල්ලීම", "පණිවිඩය OTP කේතයක් හෙළි කරන ලෙස ඉල්ලයි."],
    password_request: ["මුරපදයක් ඉල්ලීම", "පණිවිඩය මුරපදයක්, PIN අංකයක් හෝ පිවිසුම් විස්තර ඉල්ලයි."],
    sensitive_information_request: ["පෞද්ගලික තොරතුරු ඉල්ලීම", "පණිවිඩය බැංකු, කාඩ්පත් හෝ හැඳුනුම්පත් විස්තර ඉල්ලයි."],
    unrealistic_reward: ["අසාමාන්‍ය ත්‍යාග පොරොන්දුව", "ත්‍යාගයක් හෝ ඉතා වාසිදායක දීමනාවක් සමඟ තවත් කොන්දේසියක් ඇත."],
    advance_payment: ["කලින් මුදල් ගෙවීමට ඉල්ලීම", "පොරොන්දු වූ වාසියක් ලබා ගැනීමට පෙර මුදල් ගෙවීමට ඉල්ලයි."],
    impersonation: ["වෙනත් ආයතනයක් ලෙස පෙනී සිටීම", "සැක සහිත ඉල්ලීමක් සමඟ විශ්වාසදායක ආයතනයක නම සඳහන් කරයි."],
    suspicious_domain: ["අසාමාන්‍ය වෙබ් ලිපිනය", "ගිණුම් හෝ ගෙවීම් පිටුවක් ලෙස පෙනෙන ලිපිනයේ අසාමාන්‍ය ලක්ෂණ ඇත."],
    shortened_url: ["කෙටි කළ වෙබ් ලිපිනය", "මෙම කෙටි ලිපිනයෙන් අවසානයේ විවෘත වන අඩවිය පැහැදිලි නැත."],
    ip_address_url: ["අඩවි නාමයක් වෙනුවට IP අංකයක්", "අඩවි නාමයක් වෙනුවට IP අංකයක් භාවිත කර ඇත."],
    misleading_subdomain: ["ව්‍යාකූල විය හැකි අඩවි නාමය", "ලිපිනයේ මැද කොටස වෙනත් අඩවියක් ලෙස පෙනිය හැක."],
    encoded_url: ["අසාමාන්‍ය ලෙස සංකේත කළ ලිපිනය", "ලිපිනයේ අක්ෂර අසාමාන්‍ය ආකාරයකින් සඟවා හෝ සංකේත කර ඇත."],
    insecure_protocol: ["ආරක්ෂිත සම්බන්ධතාවක් නැත", "ලිපිනය HTTP භාවිත කරයි. එයට HTTPS ආරක්ෂාව නැත."],
    suspicious_link: ["සැක සහිත සබැඳිය", "සබැඳිය ස්වාධීනව තහවුරු කර බැලිය යුතු ලක්ෂණ දක්වයි."],
    social_engineering: ["ආරක්ෂක පියවර මඟ හැරීමට බලපෑම්", "පණිවිඩය සාමාන්‍ය ආරක්ෂක පරීක්ෂාවන් මඟ හරින ලෙස ඉල්ලයි."],
  },
  advice: {
    verify: "නිල යෙදුමක්, ඔබම සොයාගත් නිල වෙබ් අඩවියක් හෝ දුරකථන අංකයක් හරහා ඉල්ලීම තහවුරු කරන්න.",
    secrets: "මුරපද, PIN අංක සහ OTP කේත කිසිවෙකුට නොදෙන්න.",
    payment: "මුදල් හෝ පෞද්ගලික තොරතුරු යැවීමට පෙර ලබන්නා සහ ඉල්ලීම තහවුරු කරන්න.",
    bank: "ඔබ දැනටමත් මුදල් හෝ බැංකු විස්තර ලබා දී ඇත්නම්, නිල මාර්ගයෙන් ඔබේ බැංකුව අමතන්න.",
    link: "මෙම සබැඳිය විවෘත නොකරන්න. ආයතනයේ නිල වෙබ් අඩවිය හෝ යෙදුම ඔබම සොයා ගන්න.",
    pause: "ක්‍රියා කිරීමට පෙර නවතින්න. විශ්වාසදායක පුද්ගලයෙකු හෝ ආයතනයක් සමඟ ඉල්ලීම තහවුරු කරන්න.",
    unknown: "අවදානම තක්සේරු කිරීමට තොරතුරු ප්‍රමාණවත් නැත. ඉල්ලීම ස්වාධීනව තහවුරු කරන්න.",
    low: "අනතුරු ඇඟවීමේ ලක්ෂණ කිහිපයක් පමණක් හමු විය. අනපේක්ෂිත ඉල්ලීම් තහවුරු කරන්න.",
  },
  summary: {
    unknown: "අවදානම තක්සේරු කිරීමට ප්‍රමාණවත් තොරතුරු නැත.",
    clear: "මෙම පණිවිඩයේ නීති මගින් අනතුරු ඇඟවීමේ ලක්ෂණ හමු නොවීය.",
    signs: (mode, count, level) => (mode === "hybrid" ? "දේශීය පරීක්ෂණ සහ AI විශ්ලේෂණය" : "දේශීය පරීක්ෂණ") +
      " අනතුරු ඇඟවීමේ ලක්ෂණ " + count + "ක් හඳුනා ගත්තේය. තක්සේරු කළ අවදානම " +
      ({ low: "අඩු", caution: "සැලකිලිමත් විය යුතු", elevated: "වැඩි", high: "ඉහළ" }[level]) +
      " මට්ටමේය. ඉල්ලීම ස්වාධීනව තහවුරු කරන්න.",
    disclaimer: "මෙම අගය සරල අවදානම් දර්ශකයකි. එයින් ආරක්ෂාව තහවුරු කිරීමට හෝ වංචාවක් නිශ්චිතව හඳුනා ගැනීමට නොහැක.",
    url: " වෙබ් ලිපිනය පමණක් පරීක්ෂා කළෙමු. අඩවිය විවෘත හෝ තහවුරු කළේ නැත.",
    screenshot: " තිර රුව AI මගින් කියවන ලදී. එහි පෙනෙන යවන්නන්, ආයතන හෝ වෙබ් අඩවි ස්වාධීනව තහවුරු කර නැත.",
  },
};

const ta = {
  warnings: {
    urgency: ["அவசரமாகச் செயல்பட வற்புறுத்தல்", "உடனே செயல்படுமாறு காலக்கெடு அல்லது அச்சுறுத்தல் கூறப்படுகிறது."],
    otp_request: ["ஒருமுறை பயன்படுத்தும் குறியீடு கோரல்", "OTP குறியீட்டைப் பகிருமாறு செய்தி கேட்கிறது."],
    password_request: ["கடவுச்சொல் கோரல்", "கடவுச்சொல், PIN அல்லது உள்நுழைவு விவரங்களைச் செய்தி கேட்கிறது."],
    sensitive_information_request: ["தனிப்பட்ட விவரங்கள் கோரல்", "வங்கி, அட்டை அல்லது அடையாள விவரங்களைச் செய்தி கேட்கிறது."],
    unrealistic_reward: ["சந்தேகத்துக்குரிய பரிசு வாக்குறுதி", "பரிசு அல்லது மிகையான சலுகையுடன் ஒரு நிபந்தனை சேர்க்கப்பட்டுள்ளது."],
    advance_payment: ["முன்பணம் கோரல்", "வாக்குறுதியளிக்கப்பட்ட பலனைப் பெற முதலில் பணம் செலுத்தக் கேட்கிறது."],
    impersonation: ["அமைப்பின் பெயரைப் பயன்படுத்துதல்", "சந்தேகமான கோரிக்கையுடன் நம்பகமான அமைப்பின் பெயர் குறிப்பிடப்படுகிறது."],
    suspicious_domain: ["வழக்கத்திற்கு மாறான இணைய முகவரி", "கணக்கு அல்லது கட்டணப் பக்கத்தைப் போல் தோன்றும் முகவரியில் வித்தியாசமான அம்சங்கள் உள்ளன."],
    shortened_url: ["சுருக்கப்பட்ட இணைய முகவரி", "இந்தச் சுருக்கமான முகவரி செல்லும் இடம் தெளிவாகத் தெரியவில்லை."],
    ip_address_url: ["தளப் பெயருக்குப் பதில் IP முகவரி", "இணையதளப் பெயருக்குப் பதில் IP முகவரி பயன்படுத்தப்பட்டுள்ளது."],
    misleading_subdomain: ["குழப்பக்கூடிய தளப் பெயர்", "முகவரியின் நடுப்பகுதி வேறு இணையதளமாகத் தோன்றலாம்."],
    encoded_url: ["வழக்கத்திற்கு மாறாகக் குறியாக்கப்பட்ட முகவரி", "முகவரியின் எழுத்துகள் வழக்கத்திற்கு மாறாக மறைக்கப்பட்டுள்ளன."],
    insecure_protocol: ["பாதுகாப்பற்ற இணைப்பு", "இந்த முகவரி HTTP பயன்படுத்துகிறது. இதில் HTTPS பாதுகாப்பு இல்லை."],
    suspicious_link: ["சந்தேகத்துக்குரிய இணைப்பு", "இந்த இணைப்பைத் தனியாகச் சரிபார்க்க வேண்டிய அம்சங்கள் உள்ளன."],
    social_engineering: ["பாதுகாப்புச் சோதனைகளைத் தவிர்க்க அழுத்தம்", "வழக்கமான பாதுகாப்புச் சோதனைகளைத் தவிர்க்குமாறு செய்தி கேட்கிறது."],
  },
  advice: {
    verify: "நீங்களே கண்டறிந்த அதிகாரப்பூர்வ செயலி, இணையதளம் அல்லது தொலைபேசி எண் மூலம் கோரிக்கையைச் சரிபார்க்கவும்.",
    secrets: "கடவுச்சொல், PIN மற்றும் OTP குறியீடுகளை யாரிடமும் பகிர வேண்டாம்.",
    payment: "பணம் அல்லது தனிப்பட்ட விவரங்களை அனுப்பும் முன் பெறுநரையும் கோரிக்கையையும் சரிபார்க்கவும்.",
    bank: "ஏற்கெனவே பணம் அல்லது வங்கி விவரங்களைப் பகிர்ந்திருந்தால், அதிகாரப்பூர்வ வழியில் உங்கள் வங்கியைத் தொடர்பு கொள்ளவும்.",
    link: "இந்த இணைப்பைத் திறக்க வேண்டாம். அமைப்பின் அதிகாரப்பூர்வ தளம் அல்லது செயலியை நீங்களே கண்டறியவும்.",
    pause: "செயல்படும் முன் நிதானியுங்கள். நம்பகமான ஒருவரிடம் அல்லது அமைப்பிடம் கோரிக்கையைச் சரிபார்க்கவும்.",
    unknown: "ஆபத்தை மதிப்பிடத் தகவல் போதவில்லை. கோரிக்கையைத் தனியாகச் சரிபார்க்கவும்.",
    low: "சில எச்சரிக்கை அறிகுறிகள் மட்டுமே கண்டறியப்பட்டன. எதிர்பாராத கோரிக்கைகளைச் சரிபார்க்கவும்.",
  },
  summary: {
    unknown: "ஆபத்தை மதிப்பிடப் போதுமான தகவல் இல்லை.",
    clear: "இந்தச் செய்தியில் விதிகள் எச்சரிக்கை அறிகுறிகளைக் கண்டறியவில்லை.",
    signs: (mode, count, level) => (mode === "hybrid" ? "உள்ளூர் சோதனைகளும் AI ஆய்வும்" : "உள்ளூர் சோதனைகள்") +
      " " + count + " எச்சரிக்கை அறிகுறிகளைக் கண்டறிந்தன. மதிப்பிடப்பட்ட ஆபத்து " +
      ({ low: "குறைவு", caution: "கவனம் தேவை", elevated: "அதிகரித்தது", high: "உயர்ந்தது" }[level]) +
      ". கோரிக்கையைத் தனியாகச் சரிபார்க்கவும்.",
    disclaimer: "இந்த மதிப்பெண் ஓர் எளிய ஆபத்துக் குறியீடு. இது பாதுகாப்பையோ மோசடியையோ உறுதிப்படுத்தாது.",
    url: " இணைய முகவரி மட்டுமே ஆய்வு செய்யப்பட்டது. இணையதளம் திறக்கப்படவோ சரிபார்க்கப்படவோ இல்லை.",
    screenshot: " திரைப்பிடிப்பு AI மூலம் வாசிக்கப்பட்டது. அதில் தெரியும் அனுப்புநர்கள், நிறுவனங்கள் அல்லது தளங்கள் தனியாகச் சரிபார்க்கப்படவில்லை.",
  },
};

export const reports = { en, si, ta };
export function reportLocale(language) { return reports[language] ?? en; }
