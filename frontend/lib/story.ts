import { z } from "zod";
import {
  dimensions,
  goals,
  Lang,
  languages,
  indexSchema,
  byDimension,
  featureNames,
  answersSchema,
  stages,
  Answers,
  Indices,
  detectTheme,
} from "./engine";
import { L } from "./copy";

export const briefSchema = z
  .strictObject({
    lang: z.enum(languages),
    profile: z.enum(goals),
    theme: z.enum(goals).nullable(),
    stage: z.enum(stages),
    reflective: z.enum(["mixed", "content"]),
    steady: z.boolean(),
    indices: indexSchema,
    consent: z.boolean(),
    text: z.string().max(500).optional(),
  })
  .refine((v) => v.consent || !v.text);
export type Brief = z.infer<typeof briefSchema>;
export function brief(
  lang: Lang,
  a: Answers,
  indices: Indices,
  text: string,
  consent = false,
): Brief {
  return {
    lang,
    profile: a.aspiration,
    theme: detectTheme(text),
    stage: a.stage,
    reflective: a.reflection > 3 ? "content" : "mixed",
    steady: a.consistency >= 4,
    indices,
    consent,
    ...(consent ? { text } : {}),
  };
}
const prose = z
  .string()
  .trim()
  .min(3)
  .max(180)
  .regex(/^[^<>\d०-९]*$/u);
export const storySchema = z.strictObject({
  title: prose.max(60),
  letter: z
    .string()
    .trim()
    .max(4000)
    .regex(/^[^<>\d०-९]*$/u)
    .refine((v) => {
      const n = v.split(/\s+/).length;
      return n >= 200 && n <= 300;
    }),
  dimensions: z
    .array(z.strictObject({ id: z.enum(dimensions), reflection: prose }))
    .length(6)
    .refine((rows) => rows.every((r, i) => r.id === dimensions[i])),
  monthlyThemes: z.array(z.strictObject({ theme: prose.max(55), prompt: prose })).length(12),
  closing: prose,
});
export type Story = z.infer<typeof storySchema>;
export const responseSchema = z.strictObject({
  source: z.enum(["gemini", "template"]),
  story: storySchema,
});
export const reasons = byDimension((d) =>
  featureNames(d).map((k) => answersSchema.keyof().parse(k)),
);

const focus = [
  [
    "The courage to begin",
    "शुरुआत की हिम्मत",
    "Shuru karne ki himmat",
    "send someone a small sample of work you care about",
    "किसी को अपने पसंदीदा काम की एक छोटी सी झलक दिखाओ",
    "kisi ko apne pasand ke kaam ka ek chhota sample dikhao",
  ],
  [
    "A year of curiosity",
    "जिज्ञासा का साल",
    "Sawaalon ka saal",
    "teach a friend something you have just learned",
    "जो अभी सीखा है वह किसी दोस्त को सिखाओ",
    "abhi jo seekha hai woh kisi dost ko sikhao",
  ],
  [
    "Closer than before",
    "थोड़ी और नज़दीकियाँ",
    "Thoda aur kareeb",
    "call someone just to hear the long version of their day",
    "किसी को फ़ोन करो और तसल्ली से उनके दिन की कहानी सुनो",
    "kisi ko phone karo aur aaraam se unke din ki kahaani suno",
  ],
  [
    "Making room for wonder",
    "कल्पना के लिए जगह",
    "Khayalon ke liye jagah",
    "make a deliberately messy first draft and keep it",
    "एक कच्चा सा पहला मसौदा बनाओ और उसे संभाल कर रखो",
    "ek rough sa draft banao aur use sambhaal kar rakho",
  ],
  [
    "A gentler rhythm",
    "सुकून की लय",
    "Sukoon ki lay",
    "leave an evening empty and see what you drift towards",
    "एक शाम खाली रखो और देखो मन कहाँ जाता है",
    "ek shaam khaali rakho aur dekho dil kya chahta hai",
  ],
  [
    "Beyond the familiar",
    "जानी राह से आगे",
    "Pehchaani raahon se aage",
    "walk a different route and notice what makes you stop",
    "एक नए रास्ते पर चलो और देखो कहाँ कदम रुकते हैं",
    "naye raaste par chalo aur dekho kahaan kadam rukte hain",
  ],
];
export function yearTitle(lang: Lang, goal: Answers["aspiration"]) {
  const f = focus[goals.indexOf(goal)];
  return L(lang)(f[0], f[1], f[2]);
}
export function template(b: Brief): Story {
  const t = L(b.lang);
  const action = (goal: Brief["profile"]) => {
    const f = focus[goals.indexOf(goal)];
    return t(f[3], f[4], f[5]);
  };
  const first = action(b.profile);
  const second = action(
    b.theme && b.theme !== b.profile ? b.theme : goals[(goals.indexOf(b.profile) + 3) % 6],
  );
  const moment =
    b.stage === "student"
      ? t("between classes", "कक्षाओं के बीच", "classes ke beech")
      : b.stage === "working"
        ? t("after work", "काम के बाद", "kaam ke baad")
        : b.stage === "exploring"
          ? t(
              "while weighing your options",
              "अपने विकल्पों पर सोचते हुए",
              "options ke baare mein sochte hue",
            )
          : t("in a quiet moment", "फ़ुरसत में", "fursat mein");
  const memory =
    b.reflective === "content"
      ? t("what you were proud of", "जिस पर तुम्हें नाज़ था", "jis par tumhe naaz tha")
      : t("what still felt unfinished", "जो अब भी अधूरा लगा", "jo abhi adhoora laga");
  const returnTo = b.steady
    ? t(
        "keep a little space between the things you already do so faithfully",
        "जो काम तुम नियमित करते हो उनके बीच थोड़ी जगह छोड़ो",
        "jo cheezein tum regularly karte ho unke beech thodi jagah rakho",
      )
    : t(
        "try a version so small you could return to it on a busy day",
        "इतने छोटे कदम से शुरू करो कि व्यस्त दिन में भी लौट सको",
        "itna chhota kadam lo ki busy din mein bhi waapas aa sako",
      );
  // Let the most prominent part of this particular simulation shape the memory.
  const leading = dimensions.reduce((best, d) => (b.indices[d] > b.indices[best] ? d : best));
  const memoryLine = {
    career_learning: t(
      "One page was full of questions. I still love that feeling when something difficult finally begins to make sense.",
      "एक पन्ना सवालों से भर गया था। कोई मुश्किल बात धीरे धीरे समझ आने की ख़ुशी ही अलग है।",
      "Ek page sawaalon se bhar gaya tha. Koi mushkil cheez dheere dheere samajh aane ki khushi hi alag hai.",
    ),
    goal_readiness: t(
      "I drew a tiny square beside the very next thing to try. Somehow it made the whole page less daunting.",
      "मैंने अगले छोटे काम के पास एक चौकोर डिब्बा बना दिया। अचानक पूरा पन्ना थोड़ा आसान लगने लगा।",
      "Agle chhote kaam ke paas ek box bana diya. Achanak poora page thoda aasaan lagne laga.",
    ),
    financial_organization: t(
      "I liked the Sunday ritual of sitting down with my notebook to make room for the things that mattered.",
      "रविवार को कॉपी लेकर बैठना अच्छा लगता था। ज़रूरी चीज़ों के लिए जगह बनाने की वो अपनी छोटी सी रस्म थी।",
      "Sunday ko notebook lekar baithna achha lagta tha. Zaroori cheezon ke liye jagah banaane ki apni chhoti si ritual thi.",
    ),
    relationships_support: t(
      "My favourite entries were just scraps of conversation. The joke that only made sense to us. The long goodbye outside.",
      "सबसे प्यारी यादें बातचीत के छोटे टुकड़े थे। कोई मज़ाक जो बस हमें समझ आया। दरवाज़े पर लंबी विदाई।",
      "Sabse pyaari yaadein baaton ke chhote tukde the. Woh joke jo bas humein samajh aaya. Darwaaze par lambi goodbye.",
    ),
    balance_rest: t(
      "Sometimes the best part was putting the book down and watching the light move slowly across the floor.",
      "कभी सबसे अच्छा पल था किताब बंद करके फ़र्श पर सरकती धूप को चुपचाप देखना।",
      "Kabhi kitaab band karke farsh par sarakti dhoop ko chupchaap dekhna hi din ka best part tha.",
    ),
    exploration: t(
      "In the margins I drew little maps of places I might go. There was always another street beyond the fold.",
      "किनारों पर मैंने उन जगहों के नक़्शे बनाए जहाँ जाना था। हर तह के पार एक और गली थी।",
      "Kinaaron par maine un jagahon ke maps banaaye jahaan jaana tha. Har fold ke aage ek aur gali thi.",
    ),
  }[leading];
  const letter = t(
    `I'm writing from a possible last evening of December. The window is open a little and the tea beside me has gone cold. I keep thinking about you, ${moment}, wondering how much of a life can really change in a year.

I remember ${memory} as the old year ended. I wish I could sit beside you there. I'd ask you to try something on an ordinary Tuesday. Just ${first}. Give yourself the pleasure of doing it before you decide whether you're any good at it.

In this version of our year, I kept a scrap of paper inside a book. Every so often I'd write down something I wanted to do again. Some weeks the page stayed blank. When I got impatient, I tried to remember this little promise to myself — ${returnTo}.

And here's another idea, for a day when the first one feels too familiar. Take a breath, then ${second}. I wonder which detail of that day you'll still remember when you get here.

If you could see me now, you'd probably laugh at how many questions I still have. I'm glad we left a few open. It's getting dark outside. I think I'll make another cup and give this evening my full attention.`,
    `दिसंबर की इस आख़िरी शाम की कल्पना करो। खिड़की ज़रा सी खुली है और मेरी चाय ठंडी हो गई है। मुझे तुम्हारी याद आ रही है। तुम शायद ${moment} सोच रहे हो कि एक साल में ज़िंदगी कितनी बदल सकती है।

पिछले साल के आख़िर में ${memory}, वो मुझे याद है। काश मैं उस शाम तुम्हारे पास बैठ पाता। मेरी एक छोटी सी गुज़ारिश है। किसी साधारण से मंगलवार को ${first}। कैसा बना इसका फ़ैसला बाद में करना। पहले उस पल को जी कर देखना।

हमारे इस ख़याली साल में मेरी किताब के बीच कागज़ का एक टुकड़ा था। उस पर कभी कभी उन चीज़ों के नाम लिखे जिनका मज़ा दोबारा लेना था। कई हफ़्ते पन्ना खाली रहा। जब भी मन बेचैन हुआ तो मैंने ख़ुद से किया ये वादा याद किया कि ${returnTo}।

और जब पहली बात जानी पहचानी लगने लगे तो एक और छोटी सी कोशिश करना। गहरी साँस लो, फिर ${second}। सोचता हूँ उस दिन की कौन सी छोटी बात यहाँ तक तुम्हारे साथ आएगी।

आज भी मेरे पास कितने सवाल हैं। मुझे ख़ुशी है कि हमने कुछ के जवाब ढूँढने की जल्दी नहीं की। बाहर अँधेरा हो रहा है। अब एक और प्याली चाय बनाऊँ और इस शाम को पूरा वक़्त दूँ।`,
    `Socho, December ki aakhri shaam hai. Khidki thodi si khuli hai aur meri chai kab ki thandi ho gayi hai. Mujhe tum yaad aa rahe ho. Shayad tum ${moment} soch rahe ho ki ek saal mein life kitni badal sakti hai.

Pichhle saal ke end mein ${memory}, woh mujhe yaad hai. Kaash hum us shaam saath baith paate. Tumse ek chhoti si request hai. Kisi normal se Tuesday ko bas ${first}. Kaisa hua iska faisla baad mein kar lena. Pehle us pal ko enjoy toh karo.

Hamaare is imaginary saal mein meri kitaab ke beech ek chhota sa kaagaz tha. Us par kabhi kabhi un cheezon ke naam likhe jo mujhe dobara karni thi. Kuch hafte page bilkul khaali raha. Jab bhi jaldi mehsoos hui maine khud se kiya hua ye promise yaad kiya ki ${returnTo}.

Aur jab pehli cheez familiar lagne lage toh ek aur idea hai. Lambi saans lo, phir ${second}. Pata nahi us din ki kaunsi chhoti si baat yahaan tak tumhaare saath aayegi.

Aaj bhi mere paas kitne sawaal hain. Achha lagta hai ki humne sabke answers dhoondhne ki jaldi nahi ki. Baahar andhera ho raha hai. Ab ek aur cup chai bana loon aur is shaam ko apna poora waqt doon.`,
  );
  const prompts = t(
    "Try a skill on a tiny project.|Pick a next step you can describe in one line.|Choose a quiet day to review expenses.|Ask someone what made them smile today.|Protect an hour for an old hobby.|Visit a place nearby for the first time.",
    "किसी छोटे काम में नया हुनर आज़माएँ।|अगला कदम एक पंक्ति में लिखें।|खर्च देखने के लिए एक शांत दिन चुनें।|किसी से पूछें कि आज हँसी कब आई।|पुराने शौक को एक घंटा दें।|आसपास किसी नई जगह जाएँ।",
    "Chhote project par naya skill try karein.|Agla step ek line mein likhein.|Kharch dekhne ke liye ek din chunein.|Kisi se poochhein ki aaj kab hansi aayi.|Puraane shauk ko ek ghanta dein.|Paas ki kisi nayi jagah jaayein.",
  ).split("|");
  const calendar = t(
    "First light|Practice|Company|Little rituals|Room to breathe|Halfway|A different view|Play|Letting go|Gratitude|Keepers|Looking back",
    "पहली किरण|अभ्यास|साथ|छोटी रस्में|थोड़ा ठहराव|आधा रास्ता|नया नज़रिया|खेल|जाने देना|आभार|जो साथ रहे|पीछे मुड़कर",
    "Pehli kiran|Practice|Saath|Chhoti rasmein|Thoda break|Aadha safar|Naya nazariya|Masti|Jaane dena|Shukriya|Jo saath rahe|Mud kar dekho",
  ).split("|");
  const actions = t(
    `This month, ${first}.|Practise for a few minutes before breakfast.|Invite someone to join you for a walk.|Attach one habit to your morning tea.|Clear an evening on your calendar.|Read an old note. What has changed?|This month, ${second}.|Make something you never have to show anyone.|Cross one unnecessary task off your list.|Send a specific thank you to a friend.|Write down a ritual worth keeping.|Write your next letter. What surprised you?`,
    `इस महीने ${first}।|नाश्ते से पहले थोड़ी देर अभ्यास करें।|किसी को साथ टहलने बुलाएँ।|सुबह की चाय के साथ एक आदत जोड़ें।|एक शाम खाली रखें।|पुराना नोट पढ़ें। क्या बदला है?|इस महीने ${second}।|कुछ ऐसा बनाएँ जो सिर्फ़ आपका हो।|सूची से एक ग़ैरज़रूरी काम हटाएँ।|दोस्त को किसी ख़ास बात के लिए धन्यवाद दें।|एक पसंदीदा आदत लिखें।|अगला ख़त लिखें। किस बात ने चौंकाया?`,
    `Is mahine ${first}.|Breakfast se pehle thodi practice karein.|Kisi ko walk par bulaayein.|Chai ke saath ek habit jodein.|Ek shaam khaali rakhein.|Puraana note padhein. Kya badla?|Is mahine ${second}.|Kuch sirf apne liye banaayein.|List se ek extra kaam hataayein.|Dost ko kisi khaas baat ke liye thanks bolein.|Ek habit likhein jo rakhni hai.|Agla khat likhein. Kya surprise mila?`,
  ).split("|");
  return {
    title: yearTitle(b.lang, b.profile),
    letter: letter
      .split("\n\n")
      .map((p, i) => (i === 2 ? p + " " + memoryLine : p))
      .join("\n\n"),
    closing: t(
      "Take your time. I'll be here.",
      "अपना वक़्त लो। मैं यहीं हूँ।",
      "Apna waqt lo. Main yahin hoon.",
    ),
    dimensions: dimensions.map((id, i) => ({ id, reflection: prompts[i] })),
    monthlyThemes: calendar.map((theme, i) => ({ theme, prompt: actions[i] })),
  };
}
