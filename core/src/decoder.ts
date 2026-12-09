// Status Decoder: turns the error or status a government portal shows into plain words
// and the exact next steps. Matching uses our own character n-gram TF-IDF model, so
// typos, OCR errors and different wordings still find the right entry.
export type Lang = "en" | "ta" | "hi";
type T = Record<Lang, string>;
export type Entry = { id: string; patterns: string[]; title: T; meaning: T; steps: T[]; where: string[]; tone: "problem" | "wait" | "info" };

export const ENTRIES: Entry[] = [
  {
    id: "not_seeded", tone: "problem", where: ["bank"],
    patterns: ["aadhaar not seeded", "aadhaar not seeded in npci", "not seeded with npci", "npci mapper", "aadhaar not mapped", "not enabled for dbt", "dbt not enabled", "inactive in npci mapper", "aadhaar seeding pending", "seeding status inactive", "aadhaar bank seeding no", "account not aadhaar seeded", "आधार सीडिंग नहीं", "npci seeding failed", "ஆதார் இணைக்கப்படவில்லை"],
    title: { en: "Aadhaar is not linked to a bank account for government payments", ta: "அரசு பணம் பெற ஆதார் எந்த வங்கிக் கணக்கிலும் இணைக்கப்படவில்லை", hi: "सरकारी भुगतान के लिए आधार किसी बैंक खाते से जुड़ा नहीं है" },
    meaning: {
      en: "Government payments (DBT) go to the one bank account that is 'seeded' with your Aadhaar in the NPCI mapper. No account is seeded right now, so the money cannot be sent.",
      ta: "அரசு நேரடிப் பணம் (DBT), NPCI-யில் உங்கள் ஆதாருடன் இணைக்கப்பட்ட ஒரே ஒரு வங்கிக் கணக்கிற்குத்தான் செல்லும். இப்போது எந்தக் கணக்கும் இணைக்கப்படவில்லை, அதனால் பணம் அனுப்ப முடியவில்லை.",
      hi: "सरकारी भुगतान (DBT) उसी एक बैंक खाते में जाता है जो NPCI मैपर में आपके आधार से 'सीड' है। अभी कोई खाता सीड नहीं है, इसलिए पैसा नहीं भेजा जा सकता।",
    },
    steps: [
      { en: "Check it yourself: open myaadhaar.uidai.gov.in → 'Bank Seeding Status' (OTP comes to your Aadhaar-linked mobile). NPCI's BASE website shows it too.", ta: "நீங்களே சரிபார்க்கலாம்: myaadhaar.uidai.gov.in → 'Bank Seeding Status' (ஆதாருடன் இணைந்த மொபைலுக்கு OTP வரும்). NPCI-யின் BASE இணையதளத்திலும் பார்க்கலாம்.", hi: "खुद जाँचें: myaadhaar.uidai.gov.in → 'Bank Seeding Status' (आधार से जुड़े मोबाइल पर OTP आएगा)। NPCI की BASE वेबसाइट पर भी देख सकते हैं।" },
      { en: "Go to your bank branch with Aadhaar and passbook. Ask for 'Aadhaar seeding in NPCI mapper for DBT' and sign the consent form.", ta: "ஆதார் மற்றும் பாஸ்புக்குடன் உங்கள் வங்கிக் கிளைக்குச் செல்லுங்கள். 'DBT-க்காக NPCI mapper-இல் ஆதார் seeding' செய்யச் சொல்லி, ஒப்புதல் படிவத்தில் கையெழுத்திடுங்கள்.", hi: "आधार और पासबुक लेकर अपनी बैंक शाखा जाएँ। 'DBT के लिए NPCI मैपर में आधार सीडिंग' माँगें और सहमति फ़ॉर्म पर हस्ताक्षर करें।" },
      { en: "Only one account can receive DBT at a time. If you seed a new bank, the old one stops receiving.", ta: "ஒரே நேரத்தில் ஒரு கணக்கு மட்டுமே DBT பணம் பெறும். புதிய வங்கியை இணைத்தால், பழைய கணக்கிற்குப் பணம் வராது.", hi: "एक समय में केवल एक खाते में DBT आता है। नया बैंक सीड करने पर पुराने खाते में पैसा आना बंद हो जाता है।" },
      { en: "Check the seeding status again after a few days.", ta: "சில நாட்கள் கழித்து மீண்டும் நிலையைச் சரிபாருங்கள்.", hi: "कुछ दिनों बाद स्थिति फिर से जाँचें।" },
    ],
  },
  {
    id: "other_account", tone: "problem", where: ["bank"],
    patterns: ["payment success but not received", "credited but not in passbook", "amount credited to another bank", "paid to different account", "payment done not received", "money not received in account", "success not credited", "पैसा खाते में नहीं आया", "பணம் கணக்கில் வரவில்லை"],
    title: { en: "Money was sent, but to a different account", ta: "பணம் அனுப்பப்பட்டது, ஆனால் வேறு கணக்கிற்கு", hi: "पैसा भेजा गया, पर किसी दूसरे खाते में" },
    meaning: { en: "DBT goes to whichever account is seeded with your Aadhaar in NPCI. That can be an old account or a different bank from the one you are checking.", ta: "NPCI-யில் உங்கள் ஆதாருடன் இணைக்கப்பட்ட கணக்கிற்குத்தான் DBT பணம் செல்லும். அது பழைய கணக்காகவோ, நீங்கள் பார்க்கும் வங்கியைத் தவிர வேறு வங்கியாகவோ இருக்கலாம்.", hi: "DBT उसी खाते में जाता है जो NPCI में आपके आधार से सीड है। यह कोई पुराना खाता या कोई दूसरा बैंक हो सकता है।" },
    steps: [
      { en: "Open myaadhaar.uidai.gov.in → 'Bank Seeding Status' to see which bank is seeded.", ta: "எந்த வங்கி இணைக்கப்பட்டுள்ளது என்று பார்க்க myaadhaar.uidai.gov.in → 'Bank Seeding Status' திறக்கவும்.", hi: "कौन-सा बैंक सीड है, देखने के लिए myaadhaar.uidai.gov.in → 'Bank Seeding Status' खोलें।" },
      { en: "Check that bank account's passbook or SMS for the credit.", ta: "அந்த வங்கிக் கணக்கின் பாஸ்புக் அல்லது SMS-இல் பணம் வந்ததா பாருங்கள்.", hi: "उस बैंक खाते की पासबुक या SMS में जमा राशि देखें।" },
      { en: "To receive in another account, give the NPCI seeding consent form at that bank.", ta: "வேறு கணக்கில் பெற வேண்டுமானால், அந்த வங்கியில் NPCI seeding ஒப்புதல் படிவம் கொடுங்கள்.", hi: "दूसरे खाते में पाने के लिए उस बैंक में NPCI सीडिंग सहमति फ़ॉर्म दें।" },
    ],
  },
  {
    id: "name_mismatch", tone: "problem", where: ["bank", "aadhaar_centre"],
    patterns: ["name mismatch", "name not matching", "beneficiary name mismatch", "name as per aadhaar does not match", "name in bank does not match aadhaar", "name mismatch with aadhaar", "name validation failed", "aadhaar name mismatch", "नाम मेल नहीं", "नाम बेमेल", "பெயர் பொருந்தவில்லை", "name match failed", "demographic mismatch"],
    title: { en: "Name mismatch", ta: "பெயர் பொருந்தவில்லை", hi: "नाम मेल नहीं खाता" },
    meaning: { en: "The name in the scheme or bank record is not the same as the name in Aadhaar. Even a small spelling or initial difference can stop the payment.", ta: "திட்டப் பதிவிலோ வங்கியிலோ உள்ள பெயர் ஆதாரில் உள்ள பெயரோடு ஒன்றாக இல்லை. ஒரு எழுத்து அல்லது இனிஷியல் வேறுபட்டாலும் பணம் நிற்கலாம்.", hi: "योजना या बैंक के रिकॉर्ड का नाम आधार के नाम से अलग है। एक अक्षर या इनिशियल का फ़र्क भी भुगतान रोक सकता है।" },
    steps: [
      { en: "Use the document check in KYCure to see exactly which words differ.", ta: "எந்த வார்த்தை வேறுபடுகிறது என்று KYCure ஆவணச் சரிபார்ப்பில் பாருங்கள்.", hi: "कौन-सा शब्द अलग है, KYCure की दस्तावेज़ जाँच में देखें।" },
      { en: "Usually the bank or scheme record is corrected to match Aadhaar: give a written request at the bank, or at the office where you registered for the scheme.", ta: "பொதுவாக வங்கி அல்லது திட்டப் பதிவைத்தான் ஆதாருக்கு ஏற்ப திருத்துவார்கள்: வங்கியிலோ, திட்டத்தில் பதிவு செய்த அலுவலகத்திலோ எழுத்து மூலம் கோரிக்கை கொடுங்கள்.", hi: "आमतौर पर बैंक या योजना के रिकॉर्ड को आधार के अनुसार सुधारा जाता है: बैंक या योजना में पंजीकरण वाले कार्यालय में लिखित अनुरोध दें।" },
      { en: "If Aadhaar itself is wrong, update it at an Aadhaar centre with a proof document. A name can be changed only twice in a lifetime, so check the spelling before you submit.", ta: "ஆதாரிலேயே தவறு இருந்தால், ஆதார் மையத்தில் ஆதார ஆவணத்துடன் திருத்துங்கள். பெயரை வாழ்நாளில் இரண்டு முறை மட்டுமே மாற்ற முடியும், எனவே சமர்ப்பிக்கும் முன் எழுத்துகளைச் சரிபாருங்கள்.", hi: "अगर आधार में ही ग़लती है तो प्रमाण दस्तावेज़ के साथ आधार केंद्र पर सुधार कराएँ। नाम जीवन में केवल दो बार बदला जा सकता है, इसलिए जमा करने से पहले वर्तनी जाँच लें।" },
      { en: "After the correction, ask the scheme office to verify your record again.", ta: "திருத்தம் முடிந்ததும், உங்கள் பதிவை மீண்டும் சரிபார்க்கத் திட்ட அலுவலகத்தைக் கேளுங்கள்.", hi: "सुधार के बाद योजना कार्यालय से रिकॉर्ड दोबारा सत्यापित करने को कहें।" },
    ],
  },
  {
    id: "ekyc_pending", tone: "problem", where: ["online", "csc"],
    patterns: ["ekyc not done", "ekyc pending", "e-kyc status no", "ekyc status no", "complete your ekyc", "ekyc not completed", "kyc pending", "e-kyc pending", "ई-केवाईसी नहीं", "ई केवाईसी लंबित", "ekyc required"],
    title: { en: "eKYC not completed", ta: "eKYC முடிக்கப்படவில்லை", hi: "ई-केवाईसी पूरा नहीं हुआ" },
    meaning: { en: "The scheme needs you to confirm your identity with Aadhaar (eKYC). Payments are held until it is done.", ta: "திட்டத்திற்கு ஆதார் மூலம் உங்கள் அடையாள உறுதிப்படுத்தல் (eKYC) தேவை. அது முடியும் வரை பணம் நிறுத்தி வைக்கப்படும்.", hi: "योजना को आधार से आपकी पहचान की पुष्टि (ई-केवाईसी) चाहिए। यह पूरा होने तक भुगतान रुका रहता है।" },
    steps: [
      { en: "PM-KISAN offers three ways: OTP on pmkisan.gov.in or the PM-KISAN app (needs a mobile linked to Aadhaar); face authentication in the PM-KISAN app; or fingerprint at a CSC / e-Sevai centre.", ta: "PM-KISAN-க்கு மூன்று வழிகள்: pmkisan.gov.in அல்லது PM-KISAN செயலியில் OTP (ஆதாருடன் இணைந்த மொபைல் தேவை); PM-KISAN செயலியில் முக அடையாளம்; அல்லது CSC / இ-சேவை மையத்தில் கைரேகை.", hi: "PM-KISAN में तीन तरीके हैं: pmkisan.gov.in या PM-KISAN ऐप पर OTP (आधार से जुड़ा मोबाइल चाहिए); PM-KISAN ऐप में चेहरा प्रमाणीकरण; या CSC पर फ़िंगरप्रिंट।" },
      { en: "For other schemes, do eKYC on that scheme's official portal or at a CSC.", ta: "மற்ற திட்டங்களுக்கு, அந்தத் திட்டத்தின் அதிகாரப்பூர்வ இணையதளத்திலோ CSC-யிலோ eKYC செய்யுங்கள்.", hi: "अन्य योजनाओं के लिए उस योजना के आधिकारिक पोर्टल या CSC पर ई-केवाईसी करें।" },
    ],
  },
  {
    id: "auth_failed", tone: "problem", where: ["aadhaar_centre", "csc"],
    patterns: ["authentication failed", "otp not received", "mobile not linked with aadhaar", "invalid otp", "demographic authentication failed", "biometric mismatch", "aadhaar authentication failed", "otp authentication failed", "मोबाइल आधार से लिंक नहीं", "ओटीपी नहीं आया", "otp வரவில்லை"],
    title: { en: "Aadhaar could not confirm you", ta: "ஆதார் உங்களை உறுதிப்படுத்த முடியவில்லை", hi: "आधार आपकी पुष्टि नहीं कर पाया" },
    meaning: { en: "Usually the mobile number is not linked to Aadhaar, or the name, date of birth or gender entered does not exactly match Aadhaar.", ta: "பெரும்பாலும் மொபைல் எண் ஆதாருடன் இணைக்கப்படவில்லை, அல்லது கொடுத்த பெயர், பிறந்த தேதி, பாலினம் ஆதாரில் உள்ளதுடன் சரியாகப் பொருந்தவில்லை.", hi: "अक्सर मोबाइल नंबर आधार से जुड़ा नहीं होता, या डाला गया नाम, जन्मतिथि या लिंग आधार से बिल्कुल मेल नहीं खाता।" },
    steps: [
      { en: "Link your mobile number at an Aadhaar centre (needed for OTP).", ta: "ஆதார் மையத்தில் மொபைல் எண்ணை இணையுங்கள் (OTP-க்குத் தேவை).", hi: "आधार केंद्र पर मोबाइल नंबर जुड़वाएँ (OTP के लिए ज़रूरी)।" },
      { en: "Meanwhile, use fingerprint authentication at a CSC instead of OTP.", ta: "அதுவரை OTP-க்குப் பதிலாக CSC-யில் கைரேகை மூலம் உறுதிப்படுத்துங்கள்.", hi: "तब तक OTP की जगह CSC पर फ़िंगरप्रिंट से प्रमाणीकरण कराएँ।" },
      { en: "Compare your details with Aadhaar using KYCure's document check.", ta: "KYCure ஆவணச் சரிபார்ப்பில் உங்கள் விவரங்களை ஆதாருடன் ஒப்பிடுங்கள்.", hi: "KYCure की दस्तावेज़ जाँच से अपने विवरण आधार से मिलाएँ।" },
    ],
  },
  {
    id: "account_problem", tone: "problem", where: ["bank"],
    patterns: ["account closed", "invalid account", "account does not exist", "account frozen", "account blocked", "account dormant", "inoperative account", "account inactive", "invalid ifsc", "bank account validation failed", "account number invalid", "rejected by bank", "खाता बंद", "खाता निष्क्रिय", "கணக்கு மூடப்பட்டது", "account freeze"],
    title: { en: "Problem with the bank account", ta: "வங்கிக் கணக்கில் சிக்கல்", hi: "बैंक खाते में समस्या" },
    meaning: { en: "The bank refused the payment: the account is closed, frozen, dormant (unused for a long time), or the account number or IFSC on record is wrong.", ta: "வங்கி பணத்தை ஏற்கவில்லை: கணக்கு மூடப்பட்டிருக்கலாம், முடக்கப்பட்டிருக்கலாம், நீண்ட நாள் பயன்படுத்தாமல் செயலற்றதாக இருக்கலாம், அல்லது பதிவில் உள்ள கணக்கு எண் / IFSC தவறாக இருக்கலாம்.", hi: "बैंक ने भुगतान नहीं लिया: खाता बंद, फ़्रीज़ या लंबे समय से निष्क्रिय है, या रिकॉर्ड में खाता संख्या या IFSC ग़लत है।" },
    steps: [
      { en: "Visit the bank and ask to reactivate the account; they may ask you to update KYC.", ta: "வங்கிக்குச் சென்று கணக்கை மீண்டும் செயல்படுத்தச் சொல்லுங்கள்; KYC புதுப்பிக்கக் கேட்கலாம்.", hi: "बैंक जाकर खाता दोबारा चालू कराएँ; वे केवाईसी अपडेट करने को कह सकते हैं।" },
      { en: "Check the account number and IFSC in your passbook. If your bank merged with another, the IFSC may have changed.", ta: "பாஸ்புக்கில் கணக்கு எண், IFSC-ஐச் சரிபாருங்கள். உங்கள் வங்கி வேறு வங்கியுடன் இணைந்திருந்தால், IFSC மாறியிருக்கலாம்.", hi: "पासबुक में खाता संख्या और IFSC जाँचें। बैंक का विलय हुआ हो तो IFSC बदल गया हो सकता है।" },
      { en: "Then update the account in the scheme (at the scheme office or CSC), or seed Aadhaar to a working account.", ta: "பிறகு திட்டத்தில் கணக்கு விவரத்தை (திட்ட அலுவலகம் அல்லது CSC-யில்) புதுப்பியுங்கள், அல்லது செயல்படும் கணக்கில் ஆதாரை இணையுங்கள்.", hi: "फिर योजना में खाता विवरण (योजना कार्यालय या CSC पर) अपडेट कराएँ, या किसी चालू खाते में आधार सीड कराएँ।" },
    ],
  },
  {
    id: "aadhaar_inactive", tone: "problem", where: ["aadhaar_centre"],
    patterns: ["inactive aadhaar", "aadhaar inactive", "aadhaar deactivated", "aadhaar suspended", "aadhaar cancelled", "aadhaar omitted", "आधार निष्क्रिय", "ஆதார் செயலிழப்பு"],
    title: { en: "Aadhaar is shown as inactive", ta: "ஆதார் செயலற்றதாகக் காட்டப்படுகிறது", hi: "आधार निष्क्रिय दिख रहा है" },
    meaning: { en: "The Aadhaar number may be deactivated, for example when a required biometric update is pending.", ta: "ஆதார் எண் செயலிழக்கப்பட்டிருக்கலாம்; உதாரணமாக, கட்டாய பயோமெட்ரிக் புதுப்பிப்பு நிலுவையில் இருந்தால்.", hi: "आधार नंबर निष्क्रिय हो सकता है, जैसे ज़रूरी बायोमेट्रिक अपडेट बाकी होने पर।" },
    steps: [
      { en: "Check it on myaadhaar.uidai.gov.in using 'Verify Aadhaar'.", ta: "myaadhaar.uidai.gov.in-இல் 'Verify Aadhaar' மூலம் சரிபாருங்கள்.", hi: "myaadhaar.uidai.gov.in पर 'Verify Aadhaar' से जाँचें।" },
      { en: "Visit an Aadhaar centre with your Aadhaar to update biometrics or fix the issue.", ta: "ஆதாருடன் ஆதார் மையத்திற்குச் சென்று பயோமெட்ரிக் புதுப்பியுங்கள் அல்லது சிக்கலைச் சரிசெய்யுங்கள்.", hi: "आधार लेकर आधार केंद्र जाएँ और बायोमेट्रिक अपडेट या समस्या ठीक कराएँ।" },
    ],
  },
  {
    id: "land_seeding", tone: "problem", where: ["taluk_office"],
    patterns: ["land seeding no", "land seeding status no", "land record not verified", "land not seeded", "land seeding pending", "भूमि सीडिंग नहीं", "நில விவரம் இணைக்கப்படவில்லை"],
    title: { en: "Land record not verified (Land Seeding: No)", ta: "நிலப் பதிவு சரிபார்க்கப்படவில்லை (Land Seeding: No)", hi: "भूमि रिकॉर्ड सत्यापित नहीं (Land Seeding: No)" },
    meaning: { en: "For PM-KISAN, the state has not yet verified your land record against your registration.", ta: "PM-KISAN-க்கு, உங்கள் பதிவுடன் நிலப் பதிவை மாநில அரசு இன்னும் சரிபார்க்கவில்லை.", hi: "PM-KISAN के लिए राज्य ने अभी तक आपके पंजीकरण से भूमि रिकॉर्ड का मिलान नहीं किया है।" },
    steps: [
      { en: "Go to the agriculture office, VAO or taluk office with your patta / chitta (land record) and Aadhaar, and ask for land seeding.", ta: "பட்டா / சிட்டா மற்றும் ஆதாருடன் வேளாண் அலுவலகம், VAO அல்லது தாலுகா அலுவலகத்திற்குச் சென்று land seeding செய்யச் சொல்லுங்கள்.", hi: "भूमि रिकॉर्ड (खतौनी आदि) और आधार लेकर कृषि कार्यालय, पटवारी या तहसील जाएँ और लैंड सीडिंग कराएँ।" },
      { en: "Make sure the owner name in the land record matches Aadhaar; check it with KYCure.", ta: "நிலப் பதிவில் உள்ள உரிமையாளர் பெயர் ஆதாருடன் பொருந்துகிறதா என்று KYCure-இல் சரிபாருங்கள்.", hi: "भूमि रिकॉर्ड में मालिक का नाम आधार से मिलता है या नहीं, KYCure में जाँचें।" },
    ],
  },
  {
    id: "pending_approval", tone: "wait", where: ["online"],
    patterns: ["pending for approval", "pending at state", "verification pending", "under verification", "pending approval by state", "awaiting approval", "waiting for approval by state", "pending at district", "सत्यापन लंबित", "அனுமதிக்காக நிலுவையில்"],
    title: { en: "Waiting for an officer's approval", ta: "அதிகாரியின் அனுமதிக்காகக் காத்திருக்கிறது", hi: "अधिकारी की मंज़ूरी का इंतज़ार" },
    meaning: { en: "Your application has not been rejected. It is waiting for verification by the state or district office.", ta: "உங்கள் விண்ணப்பம் நிராகரிக்கப்படவில்லை. மாநில அல்லது மாவட்ட அலுவலகத்தின் சரிபார்ப்புக்காகக் காத்திருக்கிறது.", hi: "आपका आवेदन अस्वीकार नहीं हुआ है। यह राज्य या ज़िला कार्यालय के सत्यापन का इंतज़ार कर रहा है।" },
    steps: [
      { en: "Wait and check the status again in a week or two.", ta: "காத்திருந்து, ஓரிரு வாரங்களில் மீண்டும் நிலையைப் பாருங்கள்.", hi: "इंतज़ार करें और एक-दो हफ़्ते में फिर से स्थिति देखें।" },
      { en: "If it stays pending for long, visit the block or district office of that scheme with your registration number.", ta: "நீண்ட நாள் நிலுவையில் இருந்தால், பதிவு எண்ணுடன் அந்தத் திட்டத்தின் வட்டார அல்லது மாவட்ட அலுவலகத்திற்குச் செல்லுங்கள்.", hi: "लंबे समय तक लंबित रहे तो पंजीकरण संख्या लेकर उस योजना के ब्लॉक या ज़िला कार्यालय जाएँ।" },
    ],
  },
  {
    id: "in_process", tone: "wait", where: ["online"],
    patterns: ["fto generated", "fto processed", "payment processed", "sent to bank", "payment under process", "signed by state", "rft signed", "payment initiated", "भुगतान प्रक्रिया में", "பணம் அனுப்பப்படுகிறது"],
    title: { en: "Payment is on its way", ta: "பணம் அனுப்பப்பட்டு வருகிறது", hi: "भुगतान रास्ते में है" },
    meaning: { en: "The payment has been approved and sent for processing. Nothing is wrong yet.", ta: "பணம் அனுமதிக்கப்பட்டு அனுப்புதலுக்குச் சென்றுள்ளது. இப்போதைக்கு எந்தச் சிக்கலும் இல்லை.", hi: "भुगतान मंज़ूर होकर प्रोसेसिंग के लिए भेजा गया है। अभी कोई गड़बड़ी नहीं है।" },
    steps: [
      { en: "Wait a few days, then check your passbook or SMS.", ta: "சில நாட்கள் காத்திருந்து, பாஸ்புக் அல்லது SMS-ஐப் பாருங்கள்.", hi: "कुछ दिन रुकें, फिर पासबुक या SMS देखें।" },
      { en: "If it does not arrive, check which bank is seeded with your Aadhaar: the money goes there.", ta: "பணம் வரவில்லை என்றால், உங்கள் ஆதாருடன் எந்த வங்கி இணைக்கப்பட்டுள்ளது என்று பாருங்கள்: பணம் அங்குதான் செல்லும்.", hi: "पैसा न आए तो देखें कि आधार से कौन-सा बैंक सीड है: पैसा वहीं जाता है।" },
    ],
  },
  {
    id: "ineligible", tone: "info", where: ["online"],
    patterns: ["rejected not eligible", "ineligible", "income tax payee", "income tax payer", "government employee", "institutional land holder", "excluded category", "not eligible", "अपात्र", "தகுதியில்லை"],
    title: { en: "Rejected as not eligible", ta: "தகுதியில்லை என நிராகரிக்கப்பட்டது", hi: "अपात्र बताकर अस्वीकार" },
    meaning: { en: "The scheme decided you fall in an excluded group (for example income-tax payers for PM-KISAN). This is about eligibility, not documents.", ta: "நீங்கள் விலக்கப்பட்ட பிரிவில் இருப்பதாகத் திட்டம் முடிவு செய்துள்ளது (உதாரணமாக PM-KISAN-க்கு வருமான வரி செலுத்துவோர்). இது ஆவணச் சிக்கல் அல்ல, தகுதி பற்றியது.", hi: "योजना ने माना कि आप बाहर रखे गए वर्ग में हैं (जैसे PM-KISAN में आयकर दाता)। यह दस्तावेज़ नहीं, पात्रता का मामला है।" },
    steps: [
      { en: "If you believe this is wrong, raise a grievance through the scheme's official website or helpline, with proof.", ta: "இது தவறு என்று நினைத்தால், ஆதாரத்துடன் திட்டத்தின் அதிகாரப்பூர்வ இணையதளம் அல்லது உதவி எண் வழியாகப் புகார் கொடுங்கள்.", hi: "अगर यह ग़लत लगे तो प्रमाण के साथ योजना की आधिकारिक वेबसाइट या हेल्पलाइन पर शिकायत करें।" },
    ],
  },
  {
    id: "duplicate", tone: "problem", where: ["online"],
    patterns: ["duplicate", "aadhaar already registered", "already registered with another", "duplicate beneficiary", "aadhaar already used", "डुप्लीकेट", "ஏற்கனவே பதிவு"],
    title: { en: "Duplicate registration", ta: "இரட்டைப் பதிவு", hi: "दोहरा पंजीकरण" },
    meaning: { en: "Another registration already uses this Aadhaar, sometimes made by a family member or an agent.", ta: "இதே ஆதாருடன் ஏற்கனவே ஒரு பதிவு உள்ளது; சில நேரம் குடும்ப உறுப்பினரோ முகவரோ செய்திருக்கலாம்.", hi: "इसी आधार से पहले से एक पंजीकरण है, कभी परिवार के किसी सदस्य या एजेंट ने किया होता है।" },
    steps: [
      { en: "Check the status using your Aadhaar number on the scheme website to find the existing registration.", ta: "திட்ட இணையதளத்தில் ஆதார் எண்ணை வைத்து, ஏற்கனவே உள்ள பதிவைக் கண்டுபிடியுங்கள்.", hi: "योजना की वेबसाइट पर आधार नंबर से स्थिति देखकर पुराना पंजीकरण खोजें।" },
      { en: "Ask the scheme office to correct or remove the duplicate.", ta: "இரட்டைப் பதிவைச் சரிசெய்ய அல்லது நீக்கத் திட்ட அலுவலகத்தைக் கேளுங்கள்.", hi: "योजना कार्यालय से दोहरा पंजीकरण सुधारने या हटाने को कहें।" },
    ],
  },
  {
    id: "dob_gender", tone: "problem", where: ["aadhaar_centre"],
    patterns: ["date of birth mismatch", "dob mismatch", "date of birth does not match", "gender mismatch", "gender does not match", "dob not matching aadhaar", "जन्म तिथि मेल नहीं", "பிறந்த தேதி பொருந்தவில்லை"],
    title: { en: "Date of birth or gender does not match", ta: "பிறந்த தேதி அல்லது பாலினம் பொருந்தவில்லை", hi: "जन्मतिथि या लिंग मेल नहीं खाता" },
    meaning: { en: "The date of birth or gender in the record differs from Aadhaar.", ta: "பதிவில் உள்ள பிறந்த தேதி அல்லது பாலினம் ஆதாரில் உள்ளதிலிருந்து வேறுபடுகிறது.", hi: "रिकॉर्ड में जन्मतिथि या लिंग आधार से अलग है।" },
    steps: [
      { en: "Find out which one is correct, using your birth certificate or school certificate.", ta: "பிறப்புச் சான்றிதழ் அல்லது பள்ளிச் சான்றிதழை வைத்து எது சரி என்று கண்டுபிடியுங்கள்.", hi: "जन्म प्रमाणपत्र या स्कूल प्रमाणपत्र से पता करें कि कौन-सा सही है।" },
      { en: "Correct the wrong record. In Aadhaar, date of birth and gender can each be changed only once in a lifetime.", ta: "தவறான பதிவைத் திருத்துங்கள். ஆதாரில் பிறந்த தேதியையும் பாலினத்தையும் வாழ்நாளில் ஒரு முறை மட்டுமே மாற்ற முடியும்.", hi: "ग़लत रिकॉर्ड सुधारें। आधार में जन्मतिथि और लिंग जीवन में केवल एक-एक बार बदले जा सकते हैं।" },
    ],
  },
];

// ---------- matcher: character n-gram TF-IDF ----------
const norm = (s: string) => " " + s.toLowerCase().normalize("NFC").replace(/e-?kyc/g, "ekyc").replace(/[^\p{L}\p{N}\p{M}]+/gu, " ").replace(/\s+/g, " ").trim() + " ";
function grams(s: string): Map<string, number> {
  const t = norm(s);
  const m = new Map<string, number>();
  const chars = [...t];
  for (let n = 3; n <= 4; n++) for (let i = 0; i + n <= chars.length; i++) { const g = chars.slice(i, i + n).join(""); m.set(g, (m.get(g) ?? 0) + 1); }
  return m;
}
type Vec = Map<string, number>;
const docs: { entry: number; vec: Vec; text: string }[] = [];
const idf = new Map<string, number>();
function build() {
  if (docs.length) return;
  const raw = ENTRIES.flatMap((e, i) => e.patterns.map((p) => ({ entry: i, g: grams(p), text: p })));
  const df = new Map<string, number>();
  for (const d of raw) for (const g of d.g.keys()) df.set(g, (df.get(g) ?? 0) + 1);
  for (const [g, c] of df) idf.set(g, Math.log((1 + raw.length) / (1 + c)) + 1);
  for (const d of raw) docs.push({ entry: d.entry, vec: weigh(d.g), text: d.text });
}
function weigh(g: Map<string, number>): Vec {
  const v: Vec = new Map();
  let n = 0;
  for (const [k, c] of g) { const w = (1 + Math.log(c)) * (idf.get(k) ?? Math.log(1 + docs.length + 1) + 1); v.set(k, w); n += w * w; }
  n = Math.sqrt(n) || 1;
  for (const [k, w] of v) v.set(k, w / n);
  return v;
}
function cos(a: Vec, b: Vec) { let s = 0; const [x, y] = a.size < b.size ? [a, b] : [b, a]; for (const [k, w] of x) { const o = y.get(k); if (o) s += w * o; } return s; }

export type Decoded = { entry: Entry; score: number; matched: string }[];

/** Finds the entries that best explain a status text. Long texts are scanned line by line. */
export function decode(text: string, top = 3): Decoded {
  build();
  const pieces = [text, ...text.split(/\r?\n|[.;|]/).map((l) => l.trim()).filter((l) => l.length >= 4)];
  const best = new Map<number, { score: number; matched: string }>();
  for (const piece of pieces) {
    const v = weigh(grams(piece));
    for (const d of docs) {
      let s = cos(v, d.vec);
      if (norm(piece).includes(norm(d.text).trim())) s = Math.max(s, 0.9); // the whole phrase is present
      const cur = best.get(d.entry);
      if (!cur || s > cur.score) best.set(d.entry, { score: s, matched: d.text });
    }
  }
  return [...best.entries()].map(([i, r]) => ({ entry: ENTRIES[i], ...r })).sort((a, b) => b.score - a.score).slice(0, top);
}
export const DECODE_THRESHOLD = 0.4;
