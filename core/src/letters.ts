// Ready-to-print request letters, filled from the person's checked details.
import type { Lang } from "./decoder.js";

export type LetterKind = "bank_seeding" | "bank_name" | "land_name" | "scheme_name";
export type LetterInput = {
  name: string; // name exactly as in Aadhaar
  wrongName?: string; // name as printed in the record to correct
  fatherName?: string;
  accountLast4?: string;
  bank?: string;
  branch?: string;
  scheme?: string;
  surveyNo?: string;
  village?: string;
  phone?: string;
  place?: string;
  date: string; // DD-MM-YYYY
};

const blank = (v: string | undefined, n = 18) => (v && v.trim() ? v.trim() : "_".repeat(n));

export const LETTER_TITLES: Record<LetterKind, Record<Lang, string>> = {
  bank_seeding: { en: "Bank: seed Aadhaar for government payments (NPCI)", ta: "வங்கி: அரசு பணத்திற்கு ஆதார் இணைப்பு (NPCI)", hi: "बैंक: सरकारी भुगतान के लिए आधार सीडिंग (NPCI)" },
  bank_name: { en: "Bank: correct my name to match Aadhaar", ta: "வங்கி: ஆதாரின்படி பெயர் திருத்தம்", hi: "बैंक: आधार के अनुसार नाम सुधार" },
  land_name: { en: "Taluk / VAO: correct name in land record", ta: "தாலுகா / VAO: நிலப் பதிவில் பெயர் திருத்தம்", hi: "तहसील / पटवारी: भूमि रिकॉर्ड में नाम सुधार" },
  scheme_name: { en: "Scheme office: correct name in beneficiary record", ta: "திட்ட அலுவலகம்: பயனாளர் பதிவில் பெயர் திருத்தம்", hi: "योजना कार्यालय: लाभार्थी रिकॉर्ड में नाम सुधार" },
};

export function letter(kind: LetterKind, lang: Lang, x: LetterInput): string {
  const acc = x.accountLast4 ? `XXXXXX${x.accountLast4}` : blank(undefined);
  const rel = x.fatherName ? (lang === "ta" ? `, த/பெ ${x.fatherName}` : lang === "hi" ? `, पिता ${x.fatherName}` : `, S/O or D/O ${x.fatherName}`) : "";
  const sign = {
    en: `Yours faithfully,\n\n\n${x.name}\nPhone: ${blank(x.phone, 12)}\nPlace: ${blank(x.place, 12)}\nDate: ${x.date}`,
    ta: `இப்படிக்கு,\n\n\n${x.name}\nகைபேசி: ${blank(x.phone, 12)}\nஇடம்: ${blank(x.place, 12)}\nதேதி: ${x.date}`,
    hi: `भवदीय,\n\n\n${x.name}\nमोबाइल: ${blank(x.phone, 12)}\nस्थान: ${blank(x.place, 12)}\nदिनांक: ${x.date}`,
  }[lang];
  const enclosures = {
    en: (items: string[]) => `\nEnclosures:\n${items.map((i, k) => `${k + 1}. ${i}`).join("\n")}\n`,
    ta: (items: string[]) => `\nஇணைப்புகள்:\n${items.map((i, k) => `${k + 1}. ${i}`).join("\n")}\n`,
    hi: (items: string[]) => `\nसंलग्नक:\n${items.map((i, k) => `${k + 1}. ${i}`).join("\n")}\n`,
  }[lang];

  if (kind === "bank_seeding") {
    if (lang === "ta") return `பெறுநர்\nகிளை மேலாளர்,\n${blank(x.bank)},\n${blank(x.branch)} கிளை.\n\nபொருள்: அரசு நேரடிப் பணப் பரிமாற்றத்திற்காக (DBT) எனது ஆதாரை NPCI mapper-இல் இணைக்கக் கோருதல்.\n\nஐயா / அம்மா,\n\nநான் ${x.name}${rel}, உங்கள் கிளையில் சேமிப்புக் கணக்கு எண் ${acc} வைத்துள்ளேன். அரசுத் திட்டப் பணங்கள் இந்தக் கணக்கில் வர, எனது ஆதார் எண்ணை இந்தக் கணக்குடன் NPCI mapper-இல் இணைக்க (seeding) இதன் மூலம் ஒப்புதல் அளிக்கிறேன். தேவையான ஒப்புதல் படிவத்தில் கையெழுத்திடத் தயாராக உள்ளேன்.\n\nஎனவே, விரைவில் இணைப்பை முடித்துத் தருமாறு பணிவுடன் கேட்டுக்கொள்கிறேன்.\n${enclosures(["ஆதார் அட்டை நகல் (சுய சான்றொப்பம்)", "பாஸ்புக் முதல் பக்க நகல்"])}\n${sign}`;
    if (lang === "hi") return `सेवा में,\nशाखा प्रबंधक,\n${blank(x.bank)},\n${blank(x.branch)} शाखा।\n\nविषय: प्रत्यक्ष लाभ अंतरण (DBT) के लिए मेरे आधार को NPCI मैपर में सीड करने हेतु अनुरोध।\n\nमहोदय / महोदया,\n\nमैं ${x.name}${rel}, आपकी शाखा में बचत खाता संख्या ${acc} का धारक हूँ। सरकारी योजनाओं का भुगतान इसी खाते में पाने के लिए मैं अपने आधार नंबर को इस खाते के साथ NPCI मैपर में सीड करने की सहमति देता/देती हूँ। मैं आवश्यक सहमति फ़ॉर्म पर हस्ताक्षर करने के लिए तैयार हूँ।\n\nकृपया सीडिंग शीघ्र पूरी करने की कृपा करें।\n${enclosures(["आधार कार्ड की स्व-सत्यापित प्रति", "पासबुक के पहले पृष्ठ की प्रति"])}\n${sign}`;
    return `To\nThe Branch Manager,\n${blank(x.bank)},\n${blank(x.branch)} Branch.\n\nSubject: Request to seed my Aadhaar in the NPCI mapper for Direct Benefit Transfer (DBT).\n\nSir / Madam,\n\nI, ${x.name}${rel}, hold savings account number ${acc} at your branch. I give my consent to seed my Aadhaar number with this account in the NPCI mapper, so that payments under government schemes are credited to this account. I am ready to sign the required consent form.\n\nI request you to kindly complete the seeding at the earliest.\n${enclosures(["Self-attested copy of Aadhaar", "Copy of the first page of the passbook"])}\n${sign}`;
  }
  if (kind === "bank_name") {
    if (lang === "ta") return `பெறுநர்\nகிளை மேலாளர்,\n${blank(x.bank)},\n${blank(x.branch)} கிளை.\n\nபொருள்: கணக்குப் பதிவில் எனது பெயரை ஆதாரின்படி திருத்தக் கோருதல்.\n\nஐயா / அம்மா,\n\nஉங்கள் கிளையில் உள்ள எனது கணக்கு எண் ${acc}-இல் எனது பெயர் "${blank(x.wrongName)}" என்று பதிவாகியுள்ளது. எனது ஆதார் அட்டையில் உள்ள பெயர் "${x.name}". இந்த வேறுபாட்டால் அரசுத் திட்டப் பணம் "பெயர் பொருந்தவில்லை" எனத் தடைபடுகிறது.\n\nஎனவே, கணக்குப் பதிவில் எனது பெயரை ஆதாரில் உள்ளபடி "${x.name}" என்று திருத்தித் தருமாறு பணிவுடன் கேட்டுக்கொள்கிறேன்.\n${enclosures(["ஆதார் அட்டை நகல் (சுய சான்றொப்பம்)", "பாஸ்புக் முதல் பக்க நகல்"])}\n${sign}`;
    if (lang === "hi") return `सेवा में,\nशाखा प्रबंधक,\n${blank(x.bank)},\n${blank(x.branch)} शाखा।\n\nविषय: खाते के रिकॉर्ड में मेरा नाम आधार के अनुसार सुधारने हेतु अनुरोध।\n\nमहोदय / महोदया,\n\nआपकी शाखा में मेरे खाता संख्या ${acc} में मेरा नाम "${blank(x.wrongName)}" दर्ज है, जबकि मेरे आधार कार्ड में नाम "${x.name}" है। इस अंतर के कारण सरकारी योजनाओं का भुगतान "नाम मेल नहीं खाता" बताकर रुक रहा है।\n\nकृपया खाते के रिकॉर्ड में मेरा नाम आधार के अनुसार "${x.name}" कर दें।\n${enclosures(["आधार कार्ड की स्व-सत्यापित प्रति", "पासबुक के पहले पृष्ठ की प्रति"])}\n${sign}`;
    return `To\nThe Branch Manager,\n${blank(x.bank)},\n${blank(x.branch)} Branch.\n\nSubject: Request to correct my name in account records to match Aadhaar.\n\nSir / Madam,\n\nIn my account number ${acc} at your branch, my name is recorded as "${blank(x.wrongName)}". The name on my Aadhaar card is "${x.name}". Because of this difference, payments under government schemes are being stopped with a "name mismatch" error.\n\nI request you to kindly correct my name in the account records to "${x.name}", exactly as in Aadhaar.\n${enclosures(["Self-attested copy of Aadhaar", "Copy of the first page of the passbook"])}\n${sign}`;
  }
  if (kind === "land_name") {
    if (lang === "ta") return `பெறுநர்\nவட்டாட்சியர் / கிராம நிர்வாக அலுவலர்,\n${blank(x.village)}.\n\nபொருள்: நிலப் பதிவில் (பட்டா) எனது பெயரை ஆதாரின்படி திருத்தக் கோருதல்.\n\nஐயா / அம்மா,\n\n${blank(x.village)} கிராமம், புல எண் ${blank(x.surveyNo, 10)}-க்கான பட்டாவில் எனது பெயர் "${blank(x.wrongName)}" என்று பதிவாகியுள்ளது. எனது ஆதார் அட்டையில் உள்ள பெயர் "${x.name}"${rel}. இந்த வேறுபாட்டால் அரசுத் திட்டப் பலன்கள் தடைபடுகின்றன.\n\nஎனவே, நிலப் பதிவில் எனது பெயரை "${x.name}" என்று திருத்தித் தருமாறு பணிவுடன் கேட்டுக்கொள்கிறேன்.\n${enclosures(["ஆதார் அட்டை நகல்", "பட்டா / சிட்டா நகல்"])}\n${sign}`;
    if (lang === "hi") return `सेवा में,\nतहसीलदार / पटवारी,\n${blank(x.village)}।\n\nविषय: भूमि रिकॉर्ड में मेरा नाम आधार के अनुसार सुधारने हेतु अनुरोध।\n\nमहोदय / महोदया,\n\nग्राम ${blank(x.village)}, खसरा / सर्वे संख्या ${blank(x.surveyNo, 10)} के भूमि रिकॉर्ड में मेरा नाम "${blank(x.wrongName)}" दर्ज है, जबकि मेरे आधार कार्ड में नाम "${x.name}"${rel} है। इस अंतर के कारण सरकारी योजनाओं का लाभ रुक रहा है।\n\nकृपया भूमि रिकॉर्ड में मेरा नाम "${x.name}" करने की कृपा करें।\n${enclosures(["आधार कार्ड की प्रति", "भूमि रिकॉर्ड की प्रति"])}\n${sign}`;
    return `To\nThe Tahsildar / Village Administrative Officer,\n${blank(x.village)}.\n\nSubject: Request to correct my name in the land record to match Aadhaar.\n\nSir / Madam,\n\nIn the land record (patta) for survey number ${blank(x.surveyNo, 10)} in ${blank(x.village)} village, my name is recorded as "${blank(x.wrongName)}". The name on my Aadhaar card is "${x.name}"${rel}. Because of this difference, benefits under government schemes are being held up.\n\nI request you to kindly correct my name in the land record to "${x.name}".\n${enclosures(["Copy of Aadhaar", "Copy of patta / chitta"])}\n${sign}`;
  }
  // scheme_name
  if (lang === "ta") return `பெறுநர்\nஅலுவலர்,\n${blank(x.scheme)} திட்டம்,\n${blank(x.place)}.\n\nபொருள்: பயனாளர் பதிவில் எனது பெயரை ஆதாரின்படி திருத்தக் கோருதல்.\n\nஐயா / அம்மா,\n\n${blank(x.scheme)} திட்டத்தில் எனது பெயர் "${blank(x.wrongName)}" என்று பதிவாகியுள்ளது. எனது ஆதார் அட்டையில் உள்ள பெயர் "${x.name}"${rel}. இதனால் எனது பணம் "பெயர் பொருந்தவில்லை" எனத் தடைபட்டுள்ளது.\n\nஎனவே, பயனாளர் பதிவில் எனது பெயரை "${x.name}" என்று திருத்தித் தருமாறு கேட்டுக்கொள்கிறேன்.\n${enclosures(["ஆதார் அட்டை நகல்"])}\n${sign}`;
  if (lang === "hi") return `सेवा में,\nअधिकारी,\n${blank(x.scheme)} योजना,\n${blank(x.place)}।\n\nविषय: लाभार्थी रिकॉर्ड में मेरा नाम आधार के अनुसार सुधारने हेतु अनुरोध।\n\nमहोदय / महोदया,\n\n${blank(x.scheme)} योजना में मेरा नाम "${blank(x.wrongName)}" दर्ज है, जबकि मेरे आधार कार्ड में नाम "${x.name}"${rel} है। इस कारण मेरा भुगतान "नाम मेल नहीं खाता" बताकर रुका हुआ है।\n\nकृपया लाभार्थी रिकॉर्ड में मेरा नाम "${x.name}" करने की कृपा करें।\n${enclosures(["आधार कार्ड की प्रति"])}\n${sign}`;
  return `To\nThe Officer,\n${blank(x.scheme)} Scheme,\n${blank(x.place)}.\n\nSubject: Request to correct my name in the beneficiary record to match Aadhaar.\n\nSir / Madam,\n\nIn the ${blank(x.scheme)} scheme, my name is recorded as "${blank(x.wrongName)}". The name on my Aadhaar card is "${x.name}"${rel}. Because of this, my payment is held with a "name mismatch" error.\n\nI request you to kindly correct my name in the beneficiary record to "${x.name}".\n${enclosures(["Copy of Aadhaar"])}\n${sign}`;
}
