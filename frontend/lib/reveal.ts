import { playfulResults } from "./play";
import { copy } from "./copy";
import type { Lang } from "./engine";
import { type Quiz, fields, goalTopics, identityTopics, stageTopics, wishTopics } from "./quiz";
import { type Mood, type Topic, tileSource, moods } from "./vision";

export function imagine(q: Quiz, lang: Lang) {
  const { t, options } = copy(lang);
  const pick = (key: keyof Quiz, en: string, hi: string, mix: string) =>
    t(en, hi, mix).split("|")[q[key]];
  const label = (key: keyof Quiz) => options[fields.indexOf(key) + 1][q[key]];
  const opening = pick(
    "wish",
    "What if a breakthrough started with a tiny rough draft?|Imagine a little more room to make choices of your own.|What if one ordinary hello turned into a long conversation?|What if the best part of your year was an empty calendar square?|Imagine a year with more chances to take the long way home.",
    "क्या पता, एक कच्चे मसौदे से बड़ी शुरुआत हो जाए।|सोचो, अपने फ़ैसलों के लिए थोड़ी और गुंजाइश हो।|क्या पता, एक नमस्ते से लंबी बातचीत शुरू हो जाए।|शायद इस साल की सबसे अच्छी बात कैलेंडर में एक ख़ाली दिन हो।|सोचो, घर लौटते वक़्त नए रास्तों का पूरा समय हो।",
    "Kya pata ek rough draft se badi shuruaat ho jaaye?|Socho, apne faislon ke liye thodi aur jagah ho.|Kya pata ek hello se lambi baat shuru ho jaaye?|Kya pata ek khaali din saal ka best din ho?|Socho, ghar jaate waqt naye raaston ke liye poora time ho.",
  );
  const place = pick(
    "stage",
    "between two classes|at the end of a workday|before opening for business|on the first blank page of a fresh start|while trying out a new direction",
    "दो कक्षाओं के बीच|काम के बाद|कारोबार शुरू करने से पहले|नई शुरुआत के पहले पन्ने पर|नई राह तलाशते हुए",
    "do classes ke beech|kaam ke baad|business ka din shuru hone se pehle|nayi shuruaat ke pehle panne par|nayi raah talaashte hue",
  );
  const unfinished = pick(
    "unfinished",
    "Show a small piece of work to someone in the field you want to enter.|Make time for a conversation that goes beyond introductions.|Put a name to the thing you want to save for.|Set aside one afternoon for something you enjoy for its own sake.|Give that postponed dream a real date on the calendar.",
    "अपना काम उस क्षेत्र के किसी व्यक्ति को दिखाओ।|परिचय से आगे की बातचीत के लिए वक़्त निकालो।|जिसके लिए बचत करनी है उसका नाम लिखो।|एक दोपहर अपनी ख़ुशी के नाम रखो।|उस टलते सपने को कैलेंडर में एक तारीख़ दो।",
    "Apna kaam us field ke kisi insaan ko dikhao.|Introduction se aage ki baat ke liye waqt nikaalo.|Jiske liye bachat karni hai uska naam likho.|Ek afternoon sirf apni khushi ke liye rakho.|Us postponed dream ko calendar mein ek date do.",
  );
  const wish = pick(
    "wish",
    "a first attempt you finally let someone see|room in the budget for a choice that matters|a conversation where you can be yourself|a morning with no need to rush|a turn down a street you have never walked",
    "अपनी पहली कोशिश किसी को दिखाना|बजट में अपनी पसंद के लिए जगह|बिना झिझक दिल की बात|एक सुबह बिना हड़बड़ी के|किसी नई गली में पहला कदम",
    "apni pehli koshish kisi ko dikhaana|budget mein apni pasand ke liye jagah|bina jhijhak dil ki baat|ek subah bina jaldi ke|ek nayi gali mein pehla kadam",
  );
  const tactic = pick(
    "blocker",
    "give yourself ten minutes to decide|start a five-minute version today|try it somewhere the stakes are small|ask one person where they found an opening|write down just the first step",
    "फ़ैसले के लिए दस मिनट रखो|आज पाँच मिनट लगाकर शुरू करो|छोटे पैमाने पर कोशिश करो|किसी से पूछो कि उन्हें मौका कहाँ मिला|सिर्फ़ पहला कदम लिखो",
    "decision ke liye dus minute rakho|aaj paanch minute se shuru karo|chhote level par try karo|kisi se poochho ki mauka kahaan mila|sirf pehla step likho",
  );
  const response = pick(
    "response",
    "tackle the snag directly|write the circling thoughts down|change the route and keep the destination|ask for another perspective|give the problem a night to settle",
    "सीधे मुश्किल का सामना करो|उलझे हुए ख़याल लिखो|मंज़िल वही रखकर रास्ता बदलो|किसी की सलाह लो|एक रात रुककर सोचो",
    "seedha problem ka saamna karo|uljhe khayaal likho|manzil wahi rakhkar raasta badlo|kisi ki salaah lo|ek raat ruk kar socho",
  );
  const identity = pick(
    "identity",
    "Decide what would count as a win on your own terms.|Say what you think before you edit it into silence.|Notice which part of the day leaves you feeling lighter.|Try one route you have never taken.|Keep one small appointment with yourself each week.",
    "अपनी कामयाबी की परिभाषा ख़ुद तय करो।|चुप रहने से पहले अपनी बात कहकर देखो।|ग़ौर करो कि दिन में कब मन हल्का होता है।|कोई अनदेखी राह चुनो।|हर हफ़्ते ख़ुद से किया एक छोटा वादा निभाओ।",
    "Apni success khud define karo.|Chup rehne se pehle apni baat keh kar dekho.|Notice karo ki din mein kab mann halka hota hai.|Ek nayi raah chuno.|Har hafte khud se kiya ek chhota promise nibhaao.",
  );
  const note = pick(
    "release",
    "Keep a copy of the first try you nearly talked yourself out of.|When a door opens, give yourself permission to knock.|Save your best hours for people who listen back.|Make the habit you want a little easier to repeat.|Measure the distance from your own starting line.",
    "अपनी उस पहली कोशिश को सँभालना जिस पर शक था।|मौका दिखे तो दस्तक देने से मत झिझकना।|उनके लिए वक़्त रखना जो तुम्हारी भी सुनें।|नई आदत दोहराना थोड़ा आसान बनाना।|अपनी दूरी अपनी शुरुआत से मापना।",
    "Jis pehli koshish par shaq tha, use sambhaalna.|Mauka dikhe toh knock karna.|Unke liye waqt rakhna jo tumhari bhi sunein.|Nayi habit repeat karna thoda aasaan banaana.|Apni doori apni starting line se naapna.",
  );
  const scene = pick(
    "wish",
    "A tiny message lights up your phone. Someone wants to see more of your work.|You open a notebook and find room beside the essentials for something you chose just for yourself.|Two cups of tea have gone cold because neither of you wants to end the conversation.|The alarm is off. For once, you can watch a whole patch of sunlight cross the floor.|You turn a corner with no idea what is down the street and find a view worth stopping for.",
    "फ़ोन पर संदेश है। कोई तुम्हारा और काम देखना चाहता है।|ज़रूरी खर्चों के पास अब अपनी एक छोटी चाहत के लिए जगह है।|दो प्याली चाय ठंडी हो गईं और बात अब भी ख़त्म नहीं हुई।|अलार्म बंद है। फ़र्श पर सरकती धूप देखने का वक़्त है।|अनजान गली के मोड़ पर एक ऐसा नज़ारा है जहाँ रुकने का मन करे।",
    "Phone par message hai. Koi tumhara aur kaam dekhna chahta hai.|Notebook mein zaroori kharch ke paas apni ek khwahish ki jagah hai.|Do chai thandi ho gayin aur baat abhi bhi khatam nahi hui.|Alarm band hai. Farsh par sarakti dhoop dekhne ka waqt hai.|Anjaan gali ke mod par ek aisa view hai jahaan rukne ka mann kare.",
  );
  const story = [
    t(
      `${opening} Picture a quiet minute ${place}. You open a note called “${label("unfinished")}”. Under the title, you swap the word “someday” for a date in January.`,
      `${opening} सोचो, ${place} तुम्हें एक नोट मिलता है। उस पर लिखा है “${label("unfinished")}”। उसके नीचे “कभी” हटाकर जनवरी की एक तारीख़ लिख दो।`,
      `${opening} Socho, ${place} tumhe ek note milta hai. Heading hai “${label("unfinished")}”. Neeche “kabhi” ki jagah January ki ek date likh do.`,
    ),
    t(
      `Then comes the familiar hurdle, ${label("blocker").toLowerCase()}. In this version of the story, you ${tactic}. If the plan unravels, you could ${response}. That leaves a little less room for ${label("release").toLowerCase()}. A few words in the margin become a plan for tomorrow.`,
      `फिर वही अड़चन आती है, ${label("blocker")}। इस कहानी में ${tactic}। बात बिगड़े तो ${response}। शायद अब “${label("release")}” के लिए थोड़ी कम जगह बचे। पन्ने के किनारे लिखी दो पंक्तियाँ कल की एक छोटी सी योजना बन सकती हैं।`,
      `Phir wahi rukawat, ${label("blocker")}. Is kahaani mein ${tactic}. Plan bigde toh ${response}. Shayad ab “${label("release")}” ke liye thodi kam jagah bache. Panne ke kinaare likhi do lines se kal ka ek chhota sa plan ban sakta hai.`,
    ),
    t(
      `Imagine one December scene from “${label("wish")}”. ${scene} Back on that January page, what would “${label("identity")}” write about the moment?`,
      `दिसंबर में “${label("wish")}” की एक झलक सोचो। ${scene} इस पल में तुम्हारे लिए “${label("identity")}” का क्या मतलब होगा?`,
      `December mein “${label("wish")}” ki ek jhalak socho. ${scene} Is pal mein “${label("identity")}” ka kya matlab hoga?`,
    ),
  ];
  const wishes = [
    [
      t("Your biggest hope", "सबसे बड़ी उम्मीद", "Sabse badi hope"),
      label("wish"),
      t(`Imagine ${wish}.`, `सोचो, ${wish}।`, `Socho, ${wish}.`),
    ],
    [t("Still on your list", "अब भी चाहत है", "Ab bhi list mein"), label("unfinished"), unfinished],
    [t("Who you want to be", "आपका नया रूप", "Aapka naya roop"), label("identity"), identity],
  ];
  const used = new Set<string>();
  function frame(topic: Topic, mood: Mood, caption: string) {
    const key = [mood, ...moods]
      .map((m) => tileSource({ mood: m, topic }))
      .find((src) => !used.has(src))!;
    used.add(key);
    return { src: key, caption };
  }
  const frames = [
    frame(
      stageTopics[q.stage],
      (["linen", "noir", "bloom", "wild", "wild"] as const)[q.stage],
      pick(
        "stage",
        "A page between classes|The desk after a bold pitch|Opening time, your way|The first morning somewhere new|A detour worth taking",
        "कक्षाओं के बीच एक पन्ना|अपनी बात रखने के बाद|अपने कारोबार की सुबह|नई जगह की पहली सुबह|एक अनदेखा रास्ता",
        "Classes ke beech ek panna|Pitch ke baad ka desk|Apne business ki subah|Nayi jagah ki pehli subah|Ek naya raasta",
      ),
    ),
    frame(
      goalTopics[q.unfinished],
      (["wild", "linen", "wild", "bloom", "bloom"] as const)[q.unfinished],
      pick(
        "unfinished",
        "Work you care about|Time for two|A little set aside|A pause just for you|A dream back in colour",
        "मनपसंद काम|दो लोगों का वक़्त|थोड़ी बचत|अपने लिए एक पल|सपनों में फिर रंग",
        "Manpasand kaam|Do logon ka waqt|Thodi bachat|Apne liye ek pal|Sapne mein phir rang",
      ),
    ),
    frame(
      q.wish === 0 ? "relationships" : wishTopics[q.wish],
      (["wild", "noir", "bloom", "linen", "linen"] as const)[q.wish],
      pick(
        "wish",
        "A summit worth celebrating|Room for a choice|Talking until sunset|A slow morning|A coastline to explore",
        "मिलकर जीत का जश्न|अपनी पसंद के लिए जगह|शाम तक बातें|एक धीमी सुबह|किनारे की सैर",
        "Saath milkar jeet ka jashn|Apni choice ke liye jagah|Shaam tak baatein|Dheemi subah|Samandar ki sair",
      ),
    ),
    frame(
      q.identity === 0 ? "exploration" : identityTopics[q.identity],
      (["noir", "linen", "noir", "wild", "linen"] as const)[q.identity],
      pick(
        "identity",
        "The view after takeoff|Trusting your hands|A quieter evening|Off the familiar route|Showing up again",
        "उड़ान के बाद का नज़ारा|हाथों पर भरोसा|एक शांत शाम|नई राह पर|एक और कोशिश",
        "Udaan ke baad ka view|Haathon pe bharosa|Ek shaant shaam|Nayi raah par|Ek aur koshish",
      ),
    ),
  ];
  const spoiler = pick(
    "spoiler",
    "your biggest win gets a wildly off-key victory song.|you both reach for the last samosa. Cue the rom-com soundtrack.|your rough sketch gets a standing ovation before the polished pitch.|a wrong turn lands you in a rooftop dance lesson as the surprise guest.|your favourite photo comes out blurry because nobody can stop laughing.",
    "मान लो, सबसे बड़ी जीत पर सब बेसुरा गाना गाएँ।|सोचो, आख़िरी समोसे पर दो हाथ मिल जाएँ।|सोचो, पक्की प्रस्तुति से पहले ही कच्चे ख़ाके पर तालियाँ बजें।|एक ग़लत मोड़ और छत पर नाच की क्लास में तुम ख़ास मेहमान।|सोचो, सबसे प्यारी तस्वीर धुँधली हो क्योंकि हँसी रुक ही न पाए।",
    "Socho, sabse badi jeet pe besura victory song ho.|Socho, aakhri samose par do haath mil jaayein.|Imagine karo, final pitch se pehle rough sketch pe taaliyaan baj jaayein.|Ek wrong turn aur rooftop dance class mein tum surprise guest.|Socho, favourite photo blurry ho kyunki hansi ruk hi na paaye.",
  );
  const twist = t(
    `In this fictional cut, ${place}, ${spoiler}`,
    `${place}… ${spoiler}`,
    `${place}… ${spoiler}`,
  );
  const possibilities = [
    t(
      `A small project could take shape ${place}.`,
      `${place} एक छोटे प्रोजेक्ट की शुरुआत हो सकती है।`,
      `${place} ek chhota project shuru ho sakta hai.`,
    ),
    t(
      `What if the first step towards “${label("unfinished")}” was small enough for this weekend?`,
      `“${label("unfinished")}” की शुरुआत इस सप्ताहांत कैसी होगी?`,
      `“${label("unfinished")}” ki shuruaat iss weekend kaisi hogi?`,
    ),
    pick(
      "wish",
      "A workshop fee could be the first item on a new wishlist.|What if you set aside room for one choice that feels like yours?|A low-cost picnic could leave more time for conversation.|Could a simpler weekend plan leave more room to breathe?|A day trip could start with a small travel fund.",
      "किसी कार्यशाला की फ़ीस से इच्छा सूची शुरू हो सकती है।|बजट में किसी अपनी पसंद की जगह कैसी होगी?|कम खर्च वाली पिकनिक में बातों का वक़्त मिल सकता है।|क्या एक सादा सप्ताहांत सुकून दे सकता है?|थोड़ी सी बचत एक दिन के सफ़र की शुरुआत हो सकती है।",
      "Workshop ki fees se wishlist shuru ho sakti hai.|Budget mein ek apni choice ki jagah kaisi hogi?|Ek simple picnic par baaton ka waqt mil sakta hai.|Kya simple weekend plan thoda sukoon de sakta hai?|Ek chhoti bachat se day trip shuru ho sakti hai.",
    ),
    t(
      `If a shared plan changes, you could ${response}.`,
      `साथ की योजना बदले तो ${response}।`,
      `Saath ka plan badle toh ${response}.`,
    ),
    t(
      `What might an evening with less ${label("release").toLowerCase()} feel like?`,
      `“${label("release")}” से थोड़ी दूरी मिले तो शाम कैसी हो?`,
      `“${label("release")}” se thodi doori mile toh shaam kaisi ho?`,
    ),
    t(
      `Your next adventure could start with ${wish}.`,
      `अगली नई शुरुआत की एक झलक है ${wish}।`,
      `Ek nayi shuruaat ki jhalak ho sakti hai ${wish}.`,
    ),
  ];
  const letterToMyself = [
    t(
      `If I could slip a letter into your January notebook, I’d tuck it beside “${label("unfinished")}”. I know how much those words mean to you. When the page feels too big, ${tactic}.`,
      `काश जनवरी की तुम्हारी कॉपी में “${label("unfinished")}” वाले पन्ने पर मेरा ये ख़त होता। मुझे पता है कि ये शब्द तुम्हारे लिए कितने मायने रखते हैं। जब पन्ना भरना मुश्किल लगे तो ${tactic}।`,
      `Kaash January ki tumhari notebook mein “${label("unfinished")}” waale panne par mera khat hota. Mujhe pata hai ki ye lafz tumhare liye kitne maayne rakhte hain. Jab panna bharna mushkil lage, ${tactic}.`,
    ),
    t(
      `I hope you find a little of what you’re looking for in ${wish}. ${note} And please leave a little space in the margins for the things you haven’t thought to wish for yet.`,
      `इस साल तुम्हारे लिए मेरी एक छोटी सी ख़्वाहिश है, ${wish}। ${note} और हाँ, किनारों पर उन सपनों के लिए भी थोड़ी जगह छोड़ना जिनके बारे में तुमने अभी सोचा तक नहीं है।`,
      `Is saal tumhare liye meri ek chhoti si khwahish hai, ${wish}. ${note} Aur haan, kinaaron par un sapnon ke liye bhi thodi jagah chhodna jinke baare mein tumne abhi socha tak nahi hai.`,
    ),
  ];
  return {
    story,
    wishes,
    frames,
    note,
    letterToMyself,
    possibilities,
    twist,
    label,
    tactic,
    response,
    ...playfulResults(q, lang),
  };
}
