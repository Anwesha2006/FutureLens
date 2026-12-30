import { Lang, goals, stages, questions, Feature } from "./engine";
export const L = (lang: Lang) => (en: string, hi: string, mix: string) => ({ en, hi, mix })[lang];
export function copy(lang: Lang) {
  const t = L(lang);
  const split = (en: string, hi: string, mix: string) => t(en, hi, mix).split("|");
  const fields = split(
    "Looking back on 2026|Goal clarity|Learning|Habit consistency|Adaptability|Initiative|Support|Time together|Expense planning|Rest",
    "2026 का अनुभव|लक्ष्य की स्पष्टता|सीखना|नियमितता|बदलाव अपनाना|पहल|सहारा|साथ बिताया समय|खर्च की योजना|आराम",
    "2026 ka anubhav|Goal clarity|Seekhna|Consistency|Badlaav apnana|Pehla kadam|Support|Saath ka waqt|Kharch ki planning|Aaram",
  );
  const names = Object.fromEntries(questions.slice(1, -1).map((q, i) => [q, fields[i]])) as Record<
    Feature,
    string
  >;
  const labels = split(
    "Career|Learning|Relationships|Creativity|Balance|Exploration",
    "करियर|पढ़ाई और हुनर|रिश्ते|रचनात्मकता|संतुलन|नई खोज",
    "Career|Naya seekhna|Rishte|Creativity|Balance|Nayi khoj",
  );
  const prompts = split(
    "Where are you in life right now?|How satisfied do you feel with 2026?|How clear are your goals for 2027?|How often do you learn or practise a skill?|How often do you follow through on habits you plan?|How comfortable are you with unexpected change?|How willing are you to try a new opportunity?|How much support can you count on if you need it?|How much time can you make for meaningful connections?|How often do you plan your expenses?|How much time do you have for rest and hobbies?|What would you like to focus on in 2027?|What do you hope will be different in 2027?",
    "अभी आप जीवन के किस पड़ाव पर हैं?|2026 से आप कितने संतुष्ट हैं?|2027 के आपके लक्ष्य कितने स्पष्ट हैं?|आप कितनी बार कोई हुनर सीखते हैं या अभ्यास करते हैं?|आप अपनी तय आदतों पर कितनी बार टिक पाते हैं?|अचानक आए बदलावों से आप कितने सहज हैं?|नया मौका आज़माने की आपकी कितनी इच्छा होती है?|ज़रूरत पड़ने पर आपको कितना सहारा मिल सकता है?|अपनों के साथ बिताने के लिए कितना समय मिलता है?|आप कितनी बार अपने खर्च की योजना बनाते हैं?|आराम और शौक के लिए कितना समय मिलता है?|2027 में आप किस पर ध्यान देना चाहेंगे?|आपको उम्मीद है कि 2027 में क्या बदलेगा?",
    "Abhi aap life ke kis stage par hain?|2026 se aap kitne khush hain?|2027 ke goals kitne clear hain?|Aap kitni baar kuch seekhte ya practice karte hain?|Sochi hui habits kitni baar follow kar paate hain?|Achanak badlaav ke saath kitne comfortable hain?|Naya mauka try karne ke liye kitne taiyaar hain?|Zaroorat par kitna support mil sakta hai?|Apno ke liye kitna waqt nikaal paate hain?|Kharch ki planning kitni baar karte hain?|Aaram aur hobbies ke liye kitna waqt milta hai?|2027 mein kis par focus karna hai?|2027 mein aap kya alag dekhna chahte hain?",
  );
  const frequency = split(
    "Never|Rarely|Sometimes|Often|Very often",
    "कभी नहीं|शायद ही कभी|कभी-कभी|अक्सर|लगभग हमेशा",
    "Kabhi nahi|Bahut kam|Kabhi kabhi|Aksar|Lagbhag hamesha",
  );
  const amount = split(
    "None|A little|Some|Quite a bit|Plenty",
    "बिल्कुल नहीं|थोड़ा|कुछ|काफ़ी|बहुत",
    "Bilkul nahi|Thoda|Kuch|Kaafi|Bahut",
  );
  const degree = split(
    "Not at all|Slightly|Moderately|Quite|Very",
    "बिल्कुल नहीं|थोड़ा|कुछ हद तक|काफ़ी|बहुत",
    "Bilkul nahi|Thoda|Kuch had tak|Kaafi|Bahut",
  );
  const options = [
    split(
      "Studying|Working|Exploring my options|Something else|Prefer not to say",
      "पढ़ाई|काम|विकल्पों की तलाश|कुछ और|बताना नहीं चाहता हूँ",
      "Padhai|Kaam|Options explore kar raha hoon|Kuch aur|Batana nahi hai",
    ),
    degree,
    degree,
    frequency,
    frequency,
    degree,
    degree,
    amount,
    amount,
    frequency,
    amount,
    labels,
  ];
  return {
    t,
    names,
    prompts,
    options,
    labels,
    values: [stages, ...Array(10).fill([1, 2, 3, 4, 5]), goals],
    dim: split(
      "Career & learning|Goal readiness|Financial organization|Relationships & support|Balance & rest|Exploration",
      "करियर और सीख|लक्ष्य की तैयारी|खर्च की व्यवस्था|रिश्ते और सहारा|संतुलन और आराम|नई खोज",
      "Career aur learning|Goals ki taiyaari|Kharch ki planning|Rishte aur support|Balance aur aaram|Nayi khoj",
    ),
    months: split(
      "January|February|March|April|May|June|July|August|September|October|November|December",
      "जनवरी|फ़रवरी|मार्च|अप्रैल|मई|जून|जुलाई|अगस्त|सितंबर|अक्टूबर|नवंबर|दिसंबर",
      "January|February|March|April|May|June|July|August|September|October|November|December",
    ),
    paths: split(
      "Baseline|Optimistic|Challenging",
      "मूल स्थिति|अनुकूल|चुनौतीपूर्ण",
      "Shuruaat|Behtar haalaat|Mushkil haalaat",
    ),
    privacy: t("Privacy", "गोपनीयता", "Privacy"),
    erase: t("Delete session", "सत्र मिटाएँ", "Session mitaayein"),
    disclosure: t(
      "For reflection and entertainment only. No real predictions.",
      "सिर्फ़ मनोरंजन और आत्मचिंतन के लिए। कोई वास्तविक भविष्यवाणी नहीं।",
      "Sirf sochne aur fun ke liye. Koi asli prediction nahi.",
    ),
    explore: t("Explore my 2027", "मेरा 2027 देखें", "Mera 2027 dekhein"),
    cancel: t("Cancel", "रद्द करें", "Cancel karein"),
    skip: t("Skip", "छोड़ें", "Skip karein"),
    back: t("Back", "पीछे", "Peechhe"),
    reveal: t("Open my letter", "मेरा ख़त खोलें", "Mera khat kholein"),
    title: t("A letter from", "एक ख़त", "Ek khat"),
    italic: t("your future self.", "आपके भविष्य से।", "aapke kal se."),
    intro: t(
      "Answer 12 questions and discover a personal letter from the person you could become in 2027.",
      "12 सवालों के जवाब दें और पढ़ें एक निजी ख़त, आपकी उस झलक से जो 2027 में मुमकिन है।",
      "12 sawaalon ke jawaab dein aur padhein ek personal khat, 2027 ke apne aap se.",
    ),
    date: t("December 31, 2027", "31 दिसंबर 2027", "31 December 2027"),
    forYou: t("Dear me,", "मेरे आज के नाम,", "Dear aaj ke main,"),
    signed: t("You, a year from now", "तुम, एक साल बाद", "Tum, ek saal baad"),
    how: t("How it works", "कैसे काम करता है", "Kaise kaam karta hai"),
    restart: t("Start over", "फिर से शुरू करें", "Phir se shuru karein"),
    share: t("Share my 2027", "मेरा 2027 साझा करें", "Mera 2027 share karein"),
    download: t("Download PNG", "PNG डाउनलोड करें", "PNG download karein"),
  };
}
