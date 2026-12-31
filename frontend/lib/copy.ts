import { Lang, questions, Feature } from "./engine";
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
    "What would your future self call you?|Which description fits the year you actually had in 2026?|Where are you in life right now?|What important thing did you want in 2026 but still haven’t achieved?|Which one would make you happiest to have by the end of 2027?|What most often gets in the way when you try to move forward?|Which pattern do you most want to leave behind in 2026?|When a plan goes wrong, what do you usually do first?|By the end of 2027, which change would you most like to notice in yourself?|If your future self could reveal one spoiler, which would you choose?",
    "भविष्य में आप ख़ुद को किस नाम से पुकारेंगे?|आपका 2026 असल में कैसा रहा?|इस समय आप जीवन के किस पड़ाव पर हैं?|2026 में आपकी कौन सी ज़रूरी चाहत अधूरी रह गई?|2027 के अंत तक इनमें से क्या पाकर आपको सबसे ज़्यादा ख़ुशी होगी?|आगे बढ़ने में सबसे ज़्यादा क्या आड़े आता है?|कौन सा सिलसिला आप 2026 में ही छोड़ना चाहेंगे?|योजना बिगड़ने पर आप सबसे पहले क्या करते हैं?|2027 के अंत तक आप अपने अंदर कौन सा बदलाव देखना चाहेंगे?|भविष्य से एक झलक मिल सकती तो आप क्या चुनते?",
    "Future mein aap khud ko kis naam se bulaayenge?|Aapka 2026 asal mein kaisa raha?|Abhi aap life ke kis stage par hain?|2026 mein aapki kaunsi zaroori khwahish adhoori reh gayi?|2027 ke end tak kya paakar sabse zyada khushi hogi?|Aage badhte waqt sabse zyada kya rokta hai?|Kaunsi aadat 2026 mein hi chhodna chaahenge?|Plan bigad jaaye toh sabse pehle kya karte hain?|2027 ke end tak khud mein kaunsa badlaav dekhna chaahenge?|Future se ek spoiler milta toh kya chunte?",
  );
  const options = [
    [],
    split(
      "The Comeback|Beautiful Chaos|Survival Mode|The Year of Growth|Still Figuring It Out",
      "वापसी का साल|ख़ूबसूरत हलचल|बस किसी तरह गुज़रा|आगे बढ़ने का साल|अभी समझ रहा हूँ",
      "Comeback ka saal|Khoobsurat chaos|Survival mode|Growth ka saal|Abhi samajh raha hoon",
    ),
    split(
      "Student Life|Building My Career|Running a Business|Starting Over|Exploring What’s Next",
      "छात्र जीवन|करियर बना रहा हूँ|अपना कारोबार|नई शुरुआत|आगे की तलाश",
      "Student life|Career bana raha hoon|Apna business|Nayi shuruaat|Aage ki talaash",
    ),
    split(
      "Career Ambitions|A Relationship|Financial Goals|Personal Happiness|A Dream I Kept Postponing",
      "करियर की उम्मीदें|एक रिश्ता|पैसों से जुड़े लक्ष्य|अपनी ख़ुशी|एक सपना जिसे टालता रहा",
      "Career ke sapne|Ek rishta|Financial goals|Apni khushi|Ek sapna jo taal diya",
    ),
    split(
      "My Big Breakthrough|Financial Freedom|Finding My Person|Peace of Mind|A Completely New Adventure",
      "बड़ी कामयाबी|आर्थिक आज़ादी|मनचाहा साथी|मन का सुकून|एक बिल्कुल नया रोमांच",
      "Badi kaamyaabi|Financial freedom|Mera humsafar|Mann ka sukoon|Bilkul naya adventure",
    ),
    split(
      "Overthinking|Procrastination|Fear of Failure|Lack of Opportunities|Not Knowing Where to Start",
      "बहुत सोचना|टालमटोल|असफलता का डर|मौकों की कमी|शुरुआत कहाँ से करूँ",
      "Overthinking|Taalna|Failure ka darr|Maukon ki kami|Kahaan se shuru karun",
    ),
    split(
      "Self-Doubt|Missed Opportunities|Unhealthy Connections|Bad Habits|Constant Comparison",
      "ख़ुद पर शक|छूटे मौके|नुकसानदेह रिश्ते|बुरी आदतें|लगातार तुलना",
      "Khud par shaq|Chhoote mauke|Unhealthy connections|Buri aadatein|Har waqt comparison",
    ),
    split(
      "Face It Head-On|Overthink Everything|Adapt and Move Forward|Seek Advice from Others|Take Time to Process",
      "सीधे सामना करना|हर बात पर बहुत सोचना|ढलकर आगे बढ़ना|सलाह लेना|समझने के लिए समय लेना",
      "Seedha saamna|Har baat ko sochna|Adjust karke aage badhna|Salaah lena|Samajhne ke liye waqt lena",
    ),
    split(
      "The Successful One|The Confident One|The Peaceful One|The Adventurous One|The Disciplined One",
      "कामयाबी|आत्मविश्वास|सुकून|रोमांच का जज़्बा|अनुशासन",
      "Kaamyaabi|Confidence|Sukoon|Adventure ka jazba|Discipline",
    ),
    split(
      "My Biggest Achievement|My Love Story|My Career Breakthrough|My Unexpected Plot Twist|My Happiest Memory",
      "मेरी सबसे बड़ी उपलब्धि|मेरी प्रेम कहानी|करियर में बड़ी सफलता|अनदेखा मोड़|मेरी सबसे ख़ुशनुमा याद",
      "Meri sabse badi achievement|Meri love story|Career breakthrough|Unexpected twist|Sabse khushnuma yaad",
    ),
  ];
  return {
    t,
    names,
    prompts,
    options,
    labels,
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
    reveal: t("Reveal my 2027", "मेरा 2027 देखें", "Mera 2027 dekhein"),
    title: t("Your 2027", "आपका 2027", "Aapka 2027"),
    italic: t("in focus.", "एक झलक।", "ek jhalak."),
    intro: t(
      "Ten questions. One imagined story, your wishes and a camera roll from the year ahead.",
      "दस सवाल। आने वाले साल की एक काल्पनिक कहानी, आपकी ख़्वाहिशें और तस्वीरें।",
      "Das sawaal. Aane waale saal ki ek imaginary story, aapki wishes aur camera roll.",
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
