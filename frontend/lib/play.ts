import { z } from "zod";
import { L } from "./copy";
import type { Lang } from "./engine";
import type { Quiz } from "./quiz";

export const bingoSchema = z
  .array(
    z.strictObject({
      marked: z.boolean(),
      wording: z.string().trim().min(1).max(60).optional(),
    }),
  )
  .length(9);
export type BingoState = z.infer<typeof bingoSchema>;
export const emptyBingo = (): BingoState => Array.from({ length: 9 }, () => ({ marked: false }));

const lines = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];
export function completedLines(cells: BingoState) {
  return lines.filter((row) => row.every((i) => cells[i].marked));
}

export function playfulResults(q: Quiz, lang: Lang) {
  const t = L(lang);
  const pick = (field: keyof Quiz, en: string, hi: string, mix: string) =>
    t(en, hi, mix).split("|")[q[field]];
  const stats = [
    [
      t("Opening scene", "पहला दृश्य", "Pehla scene"),
      pick(
        "stage",
        "Between lectures|After the meeting|Opening day|A clean slate|A fresh detour",
        "क्लास के बीच|बैठक के बाद|उद्घाटन का दिन|ख़ाली पन्ना|नया मोड़",
        "Do classes ke beech|Meeting ke baad|Opening day|Naya panna|Ek naya mod",
      ),
    ],
    [
      t("Dream souvenir", "सपनों की निशानी", "Sapnon ki nishaani"),
      pick(
        "wish",
        "A framed first win|A jar of choices|A table for two|A slow Sunday|A tiny travel journal",
        "फ़्रेम में पहली जीत|सपनों की गुल्लक|दो लोगों की मेज़|फ़ुर्सत का रविवार|सफ़र की डायरी",
        "Frame mein pehli jeet|Sapnon ki gullak|Table for two|Fursat ka Sunday|Safar ki diary",
      ),
    ],
    [
      t("Plot rescue", "मुश्किल का हल", "Plan B"),
      pick(
        "response",
        "Straight to the fix|A second draft|A clever detour|Phone a friend|The pause button",
        "सीधा हल|दूसरा मसौदा|एक नया रास्ता|दोस्त को फ़ोन|थोड़ा ठहराव",
        "Seedha solution|Doosra draft|Naya raasta|Dost ko call|Pause button",
      ),
    ],
    [
      t("Pocket power", "ख़ास ताक़त", "Superpower"),
      pick(
        "identity",
        "Finishing touches|Speaking up|Finding quiet|Curiosity|Keeping a promise",
        "काम पूरा करना|अपनी बात कहना|सुकून ढूँढना|जिज्ञासा|वादा निभाना",
        "Kaam poora karna|Apni baat kehna|Sukoon dhoondhna|Curiosity|Waada nibhaana",
      ),
    ],
    [
      t("Movie genre", "फ़िल्म का अंदाज़", "Film ka genre"),
      pick(
        "spoiler",
        "Victory lap|Romantic comedy|Workplace drama|Surprise ending|Feel-good film",
        "जीत का जश्न|रोमांटिक कॉमेडी|कामकाजी कहानी|चौंकाने वाला अंत|ख़ुशनुमा फ़िल्म",
        "Jeet ka jashn|Rom-com|Workplace drama|Surprise ending|Feel-good film",
      ),
    ],
  ];
  // A stable square per choice lets checkmarks survive translation.
  const bingo = [
    pick(
      "stage",
      "Teach one study tip|Ask for feedback|Sketch a business idea|Start a new routine|Explore a new field",
      "पढ़ाई की तरकीब बताओ|काम पर राय लो|कारोबार का विचार लिखो|नई दिनचर्या शुरू करो|नया क्षेत्र जानो",
      "Study tip sikhao|Feedback lo|Business idea likho|Naya routine shuru karo|Nayi field dekho",
    ),
    pick(
      "wish",
      "Show a first draft|Name a savings goal|Start a conversation|Have a slow morning|Walk a new route",
      "पहला मसौदा दिखाओ|बचत का लक्ष्य लिखो|बात शुरू करो|फ़ुर्सत की सुबह बिताओ|नई राह चलो",
      "Draft dikhao|Bachat ka goal likho|Baat shuru karo|Slow morning lo|Nayi raah chalo",
    ),
    pick(
      "wish",
      "Make a focus playlist|Try a no-spend day|Plan a picnic|Read outside|Draw a travel map",
      "काम की प्लेलिस्ट बनाओ|एक दिन बिना खर्च करो|पिकनिक की योजना बनाओ|बाहर बैठकर पढ़ो|सफ़र का नक्शा बनाओ",
      "Focus playlist banao|Ek din bina kharche ke|Picnic plan karo|Bahar baithkar padho|Safar ka map banao",
    ),
    pick(
      "blocker",
      "Decide in ten minutes|Start a five-minute task|Try a low-stakes first|Find a free workshop|Write step one",
      "दस मिनट में चुनो|पाँच मिनट काम करो|छोटी कोशिश करो|मुफ़्त कार्यशाला खोजो|पहला कदम लिखो",
      "Dus minute mein chuno|Paanch minute kaam karo|Chhoti koshish karo|Free workshop dhoondho|Pehla step likho",
    ),
    pick(
      "identity",
      "Celebrate a small win|Voice an opinion|Take a screen break|Taste something new|Keep a weekly ritual",
      "छोटी जीत मनाओ|अपनी राय दो|स्क्रीन से दूर रहो|नया स्वाद चखो|साप्ताहिक आदत निभाओ",
      "Chhoti jeet manao|Apni rai do|Screen break lo|Naya taste try karo|Weekly ritual rakho",
    ),
    pick(
      "unfinished",
      "Update a portfolio|Invite someone for tea|Review one expense|Plan a solo treat|Schedule a dream project",
      "काम का नमूना जोड़ो|चाय पर बुलाओ|एक खर्च देखो|ख़ुद को दावत दो|सपने को तारीख़ दो",
      "Portfolio update karo|Chai par bulaao|Ek kharch dekho|Khud ko treat do|Dream ki date chuno",
    ),
    pick(
      "response",
      "Fix a small snag|Empty thoughts onto paper|Make a backup plan|Ask a trusted person|Sleep on a decision",
      "एक उलझन सुलझाओ|विचार कागज़ पर उतारो|दूसरी योजना बनाओ|किसी से सलाह लो|कल फ़ैसला करो",
      "Ek uljhan suljhaao|Khayaal likho|Backup plan banao|Salaah lo|Kal faisla karo",
    ),
    pick(
      "release",
      "Save a compliment|Reply to an invitation|Practice a kind no|Swap one old habit|Track your own progress",
      "तारीफ़ सँभालो|निमंत्रण का जवाब दो|प्यार से मना करो|एक आदत बदलो|अपनी प्रगति लिखो",
      "Compliment save karo|Invite ka reply do|Pyaar se mana karo|Ek aadat badlo|Progress likho",
    ),
    pick(
      "spoiler",
      "Pick a victory song|Write a love note|Pitch a tiny idea|Let a coin pick lunch|Print a happy photo",
      "जीत का गीत चुनो|प्यार भरा नोट लिखो|नया विचार सुनाओ|सिक्का उछालकर खाना चुनो|यादगार तस्वीर छपवाओ",
      "Victory song chuno|Love note likho|Idea pitch karo|Coin se lunch chuno|Photo print karo",
    ),
  ];
  return { stats, bingo };
}
