import React, { useState, useMemo, useEffect, useRef } from "react";
// Fixed SuomiFlow app initialization and prepared this project for GitHub deployment.
// This file contains the full single-page React application for the Finnish learning app.
import {
  Flame, Zap, Award, Mic, BookOpen, MessageCircle, Camera, Headphones,
  PenLine, Sparkles, Gauge, ChevronDown, ChevronRight, Play, Check,
  Settings, User, Newspaper, Volume2, RotateCcw, X, ShieldCheck,
  Calendar, TrendingUp, Star, ArrowLeft, Bookmark, Send, Loader2, Heart, RefreshCw,
  Moon, Sun, Bell, LogOut, Trash2, Pencil
} from "lucide-react";
import { BarChart, Bar, ResponsiveContainer, XAxis, Tooltip } from "recharts";

/* ---------------------------------- PROFILE-SCOPED STORAGE ----------------------------------
   Every learner "logs in" to a local profile (see LoginScreen). All persisted data — progress,
   saved words, notes, grammar mastery, settings — is namespaced to that profile's id, so
   switching profiles never mixes up two people's learning history on the same device. */

let CURRENT_PROFILE_ID = null;
function setCurrentProfileId(id) { CURRENT_PROFILE_ID = id; }
function scopedKey(base) { return CURRENT_PROFILE_ID ? `${base}__${CURRENT_PROFILE_ID}` : base; }

function Logo({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="sfLogoGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop stopColor="#A78BFA" />
          <stop offset="1" stopColor="#5B3DF5" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill="url(#sfLogoGrad)" />
      <path d="M12 26c0-3.2 2.3-4.8 5.6-5.6C21.3 19.5 23.3 18 23.3 15.4c0-2.2-1.8-3.5-4.3-3.5-2.2 0-3.8 1-4.5 2.8"
        stroke="white" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      <circle cx="27" cy="26.5" r="2.7" fill="white" />
    </svg>
  );
}

/* ---------------------------------- DATA ---------------------------------- */

const FEATURES = [
  { id: "handsfree", label: "Hands Free", icon: Headphones, color: "#7C5CFC" },
  { id: "stories", label: "Stories", icon: BookOpen, color: "#3B82F6" },
  { id: "listening", label: "Listening", icon: Volume2, color: "#22C55E" },
  { id: "writing", label: "Writing", icon: PenLine, color: "#F59E0B" },
  { id: "vocab", label: "Vocab", icon: Sparkles, color: "#EC4899" },
  { id: "chat", label: "Chat", icon: MessageCircle, color: "#EAB308" },
  { id: "culture", label: "Culture", icon: Newspaper, color: "#F97316" },
  { id: "camera", label: "AI Camera", icon: Camera, color: "#06B6D4" },
];

const MODULES = [
  {
    id: "basics",
    title: "Suomen Perusteet — Finnish Basics",
    level: "A1",
    status: "completed",
    lessons: [
      { id: "b1", title: "Alphabet & Sounds", words: 24, done: true },
      { id: "b2", title: "Greetings — Tervehdykset", words: 12, done: true },
      { id: "b3", title: "Numbers 1–20", words: 20, done: true },
    ],
  },
  {
    id: "family",
    title: "Perhe — Family",
    level: "A1",
    status: "current",
    lessons: [
      { id: "f1", title: "My Family — Oma perhe", words: 7, done: true, desc: "äiti, isä, sisko, veli…" },
      { id: "f2", title: "More Family — Lisää perhettä", words: 7, done: false, desc: "isoäiti, isoisä, serkku…" },
      { id: "f3", title: "Friends & People — Ystävät", words: 7, done: false, desc: "ystävä, naapuri, tuttu…" },
    ],
  },
  {
    id: "kpt",
    title: "Astevaihtelu — Consonant Gradation",
    level: "A2",
    status: "locked",
    lessons: [
      { id: "k1", title: "KPT-vaihtelu Basics", words: 10, done: false },
      { id: "k2", title: "Strong ↔ Weak Grade", words: 10, done: false },
    ],
  },
  {
    id: "kela",
    title: "Kela & Vero — Real-life Letters", 
    level: "B1",
    status: "locked",
    lessons: [
      { id: "kl1", title: "Reading a Kela Letter", words: 14, done: false },
      { id: "kl2", title: "Renting an Apartment", words: 16, done: false },
    ],
  },
];

const CORE_CASES = [
  { name: "Nominatiivi", plain: "Nominative — the dictionary form", note: "This is the form you'll find in a dictionary. It's the subject of the sentence — no ending added.", example: { fi: "Talo on iso.", en: "The house is big." } },
  { name: "Genetiivi", plain: "Genitive — showing possession", note: "Add -n to the end of the word to show that something belongs to someone or something.", example: { fi: "Talon ovi on punainen.", en: "The house's door is red." } },
  { name: "Partitiivi", plain: "Partitive — part of something", note: "Used for an unfinished or partial amount, and after many verbs (like eating, wanting, liking). Ending: -a/-ä or -ta/-tä.", example: { fi: "Syön leipää.", en: "I eat (some) bread." } },
];

// The 6 location cases, grouped the standard Finnish-teaching way:
// rows = direction (at / from / to), columns = inside vs. on-a-surface
const LOCATION_ROWS = [
  {
    label: "Being in / at",
    inside: { id: "iness", name: "Inessiivi", ending: "-ssa / -ssä", question: "Missä?", root: "talo", suffix: "ssa", result: "talossa", en: "in the house" },
    outside: { id: "adess", name: "Adessiivi", ending: "-lla / -llä", question: "Kenellä? / Millä?", root: "pöytä", suffix: "llä", result: "pöydällä", en: "on the table" },
  },
  {
    label: "Coming from",
    inside: { id: "elat", name: "Elatiivi", ending: "-sta / -stä", question: "Mistä?", root: "talo", suffix: "sta", result: "talosta", en: "out of the house" },
    outside: { id: "abl", name: "Ablatiivi", ending: "-lta / -ltä", question: "Keneltä?", root: "pöytä", suffix: "ltä", result: "pöydältä", en: "off the table" },
  },
  {
    label: "Going into / to",
    inside: { id: "ill", name: "Illatiivi", ending: "-Vn / -seen", question: "Mihin?", root: "talo", suffix: "on", result: "taloon", en: "into the house" },
    outside: { id: "all", name: "Allatiivi", ending: "-lle", question: "Kenelle?", root: "pöytä", suffix: "lle", result: "pöydälle", en: "onto the table" },
  },
];

const PRONOUNS = [
  { p: "minä", en: "I" }, { p: "sinä", en: "you" }, { p: "hän", en: "he / she" },
  { p: "me", en: "we" }, { p: "te", en: "you (pl.)" }, { p: "he", en: "they" },
];

const VERB_TYPES = [
  { type: 1, example: "puhua", meaning: "to speak", ending: "-a / -ä", rule: "Drop the last vowel, then add the personal ending directly.",
    conjugations: ["puhun", "puhut", "puhuu", "puhumme", "puhutte", "puhuvat"] },
  { type: 2, example: "syödä", meaning: "to eat", ending: "-da / -dä", rule: "Drop -da/-dä, then add the personal ending.",
    conjugations: ["syön", "syöt", "syö", "syömme", "syötte", "syövät"] },
  { type: 3, example: "tulla", meaning: "to come", ending: "-la/-lä/-na/-nä/-ra/-rä", rule: "Drop the final vowel, insert -e- before the personal ending.",
    conjugations: ["tulen", "tulet", "tulee", "tulemme", "tulette", "tulevat"] },
  { type: 4, example: "avata", meaning: "to open", ending: "-ata / -ätä", rule: "Drop -ta/-tä, and double the vowel that comes before it.",
    conjugations: ["avaan", "avaat", "avaa", "avaamme", "avaatte", "avaavat"] },
  { type: 5, example: "tarvita", meaning: "to need", ending: "-ita / -itä", rule: "Drop -ta/-tä, insert -se- before the personal ending.",
    conjugations: ["tarvitsen", "tarvitset", "tarvitsee", "tarvitsemme", "tarvitsette", "tarvitsevat"] },
  { type: 6, example: "vanheta", meaning: "to grow old", ending: "-eta / -etä", rule: "Drop -ta/-tä, insert -ne- before the personal ending.",
    conjugations: ["vanhenen", "vanhenet", "vanhenee", "vanhenemme", "vanhenette", "vanhenevat"] },
];

const FLASHCARDS = [
  { fi: "äiti", en: "mother", pos: "noun" },
  { fi: "kiitos", en: "thank you", pos: "phrase" },
  { fi: "tuli / tuuli / tulli", en: "fire / wind / customs", pos: "vowel length" },
  { fi: "hyvää huomenta", en: "good morning", pos: "phrase" },
  { fi: "leipä", en: "bread", pos: "noun" },
];

const HANDSFREE_PHRASES = [
  { fi: "Hyvää huomenta!", en: "Good morning!" },
  { fi: "Mitä kuuluu?", en: "How are you?" },
  { fi: "Kiitos paljon.", en: "Thank you very much." },
  { fi: "Nähdään pian.", en: "See you soon." },
  { fi: "Anteeksi, missä on vessa?", en: "Excuse me, where's the toilet?" },
  { fi: "Puhutko englantia?", en: "Do you speak English?" },
];

const STORY = {
  title: "Kissan päivä — A Cat's Day",
  sentences: [
    { fi: "Aamulla kissa herää sängyllä.", en: "In the morning the cat wakes up on the bed." },
    { fi: "Se menee keittiöön syömään.", en: "It goes to the kitchen to eat." },
    { fi: "Ulkona sataa vähän lunta.", en: "Outside it's snowing a little." },
    { fi: "Kissa katsoo ikkunasta lintuja.", en: "The cat watches birds from the window." },
    { fi: "Iltapäivällä se nukkuu sohvalla.", en: "In the afternoon it sleeps on the sofa." },
    { fi: "Illalla koko perhe on kotona.", en: "In the evening the whole family is home." },
  ],
};

const LISTENING_CLIPS = [
  { fi: "Juna lähtee kello kahdeksan.", en: "The train leaves at eight o'clock." },
  { fi: "Voisinko saada laskun, kiitos?", en: "Could I get the bill, please?" },
  { fi: "Sää on tänään aika kylmä.", en: "The weather is quite cold today." },
  { fi: "Missä lähin apteekki on?", en: "Where is the nearest pharmacy?" },
];

const WRITING_EXOS = [
  { prompt: "Minä asun ___ (talo, inessiivi).", answer: "talossa", hint: "Use the inessive of 'talo' (house) — inside, at rest." },
  { prompt: "Hän tulee ___ (Suomi, elatiivi).", answer: "Suomesta", hint: "Use the elative of 'Suomi' — out of / from." },
  { prompt: "Me menemme ___ (koulu, illatiivi).", answer: "kouluun", hint: "Use the illative of 'koulu' (school) — into." },
  { prompt: "Kirja on ___ (pöytä, adessiivi).", answer: "pöydällä", hint: "Use the adessive of 'pöytä' (table) — on/at." },
];

const VOCAB_BANK = [
  { fi: "äiti", en: "mother", cat: "Family" },
  { fi: "isä", en: "father", cat: "Family" },
  { fi: "sisko", en: "sister", cat: "Family" },
  { fi: "veli", en: "brother", cat: "Family" },
  { fi: "leipä", en: "bread", cat: "Food" },
  { fi: "kahvi", en: "coffee", cat: "Food" },
  { fi: "omena", en: "apple", cat: "Food" },
  { fi: "juna", en: "train", cat: "Travel" },
  { fi: "lentokenttä", en: "airport", cat: "Travel" },
  { fi: "passi", en: "passport", cat: "Travel" },
  { fi: "apua", en: "help", cat: "Emergency" },
  { fi: "sairaala", en: "hospital", cat: "Emergency" },
  { fi: "poliisi", en: "police", cat: "Emergency" },
  { fi: "metsä", en: "forest", cat: "Nature" },
  { fi: "järvi", en: "lake", cat: "Nature" },
  { fi: "lumi", en: "snow", cat: "Nature" },
  { fi: "tietokone", en: "computer", cat: "Tech" },
  { fi: "puhelin", en: "phone", cat: "Tech" },
  { fi: "netti", en: "internet (colloquial)", cat: "Tech" },
];

const CULTURE_ARTICLES = [
  {
    title: "Talvi Suomessa",
    paragraphs: [
      { fi: "Suomessa talvi on pitkä ja pimeä.", en: "In Finland, winter is long and dark." },
      { fi: "Monet ihmiset harrastavat hiihtoa ja luistelua.", en: "Many people enjoy skiing and skating." },
      { fi: "Sauna on tärkeä osa suomalaista elämää.", en: "The sauna is an important part of Finnish life." },
    ],
  },
  {
    title: "Suomalainen koulu",
    paragraphs: [
      { fi: "Suomalaiset lapset aloittavat koulun seitsemänvuotiaana.", en: "Finnish children start school at age seven." },
      { fi: "Koulupäivät ovat usein lyhyitä verrattuna muihin maihin.", en: "School days are often short compared to other countries." },
    ],
  },
];

const CHAT_SYSTEM_PROMPT =
  "You are a warm, encouraging Finnish language tutor inside the SuomiFlow app, talking to an English-speaking beginner (A1-A2). " +
  "Reply mostly in simple Finnish, then add a short English translation in parentheses. Gently correct any Finnish mistakes the " +
  "learner makes, and briefly note whether a word or phrase is kirjakieli (standard written) or puhekieli (spoken). Keep replies " +
  "to 2-4 short sentences so they fit on a phone screen.";

const SCENARIOS = [
  { id: "kauppa", title: "K-Citymarket", sub: "Buying groceries", icon: "🛒", level: "A1",
    system: "You are a friendly cashier at K-Citymarket, a Finnish grocery store, roleplaying with an English-speaking Finnish learner (A1-A2). Stay in character as the cashier. Reply mostly in simple Finnish with a short English translation in parentheses, gently correct the learner's Finnish mistakes, and keep the scene moving naturally (ask what they need, mention prices, say goodbye, etc). Keep replies to 2-3 short sentences.",
    opener: "Hei! Tervetuloa K-Citymarketiin. Mitä sinä etsit tänään? (Hi! Welcome to K-Citymarket. What are you looking for today?)" },
  { id: "laakari", title: "Lääkärissä", sub: "Visiting the doctor", icon: "🩺", level: "A2",
    system: "You are a doctor in Finland, roleplaying with an English-speaking Finnish learner (A1-A2) who is visiting because they feel unwell. Stay in character. Reply mostly in simple Finnish with a short English translation in parentheses, gently correct the learner's mistakes, and keep replies to 2-3 short sentences.",
    opener: "Hei, olen tohtori Virtanen. Mikä sinua vaivaa tänään? (Hi, I'm Dr. Virtanen. What's bothering you today?)" },
  { id: "vuokra", title: "Vuokra-asunto", sub: "Renting an apartment", icon: "🏠", level: "B1",
    system: "You are a landlord showing a rental apartment in Finland to an English-speaking Finnish learner (A2-B1). Stay in character. Reply mostly in simple Finnish with a short English translation in parentheses, gently correct the learner's mistakes, and keep replies to 2-3 short sentences.",
    opener: "Hei! Tervetuloa katsomaan asuntoa. Onko sinulla kysymyksiä? (Hi! Welcome to view the apartment. Do you have any questions?)" },
  { id: "kahvila", title: "Kahvila", sub: "Ordering coffee, puhekieli", icon: "☕", level: "A1",
    system: "You are a barista at a cozy Finnish café, roleplaying with an English-speaking Finnish learner (A1-A2) who is ordering. Use natural puhekieli (spoken Finnish) where appropriate and point it out when you do. Reply mostly in Finnish with a short English translation in parentheses, gently correct the learner's mistakes, and keep replies to 2-3 short sentences.",
    opener: "Moi! Mitä sais olla? (Hi! What can I get you? — puhekieli for 'mitä saisi olla')" },
];

const PRONUNCIATION_ITEMS = [
  { fi: "tuli", en: "fire (short u)" },
  { fi: "tuuli", en: "wind (long uu)" },
  { fi: "tulli", en: "customs (double l)" },
  { fi: "kiitos", en: "thank you" },
  { fi: "hyvää huomenta", en: "good morning" },
  { fi: "anteeksi", en: "excuse me / sorry" },
];

/* ---------------------------------- UI BITS ---------------------------------- */

function Pill({ icon: Icon, value, label, bg }) {
  return (
    <div style={{ background: bg }} className="pill">
      <Icon size={14} strokeWidth={2.5} />
      <span className="pillVal">{value}</span>
      {label && <span className="pillLabel">{label}</span>}
    </div>
  );
}

function ProgressRing({ pct, size = 34 }) {
  const r = (size - 4) / 2;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size}>
      <circle cx={size/2} cy={size/2} r={r} stroke="#232A42" strokeWidth="3" fill="none" />
      <circle
        cx={size/2} cy={size/2} r={r} stroke="#7C5CFC" strokeWidth="3" fill="none"
        strokeDasharray={c} strokeDashoffset={c - (pct/100)*c}
        strokeLinecap="round" transform={`rotate(-90 ${size/2} ${size/2})`}
      />
    </svg>
  );
}

/* ---------------------------------- SCREENS ---------------------------------- */

function computeModules(doneLessonIds) {
  let unlockedAssigned = false;
  return MODULES.map(mod => {
    const lessons = mod.lessons.map(l => ({ ...l, done: doneLessonIds.includes(l.id) }));
    const allDone = lessons.every(l => l.done);
    let status;
    if (allDone) status = "completed";
    else if (!unlockedAssigned) { status = "current"; unlockedAssigned = true; }
    else status = "locked";
    return { ...mod, lessons, allDone, status };
  });
}

function LearnScreen({ openFeature, setOpenFeature, doneLessonIds, completeLesson, addXp, openSpeakScenario }) {
  const [expanded, setExpanded] = useState("family");
  const [completedOpen, setCompletedOpen] = useState(false);

  if (openFeature) {
    return <FeatureScreen feature={openFeature} onBack={() => setOpenFeature(null)} />;
  }

  const modules = computeModules(doneLessonIds);
  const currentModule = modules.find(m => m.status === "current");
  const completedModules = modules.filter(m => m.status === "completed");
  const completedLessons = completedModules.flatMap(m => m.lessons);
  const otherModules = modules.filter(m => m.status !== "completed");
  const currentPct = currentModule
    ? Math.round((currentModule.lessons.filter(l => l.done).length / currentModule.lessons.length) * 100)
    : 100;

  const handleLessonClick = (mod, lesson) => {
    if (mod.status === "locked" || lesson.done) return;
    const remainingBefore = mod.lessons.filter(l => !l.done).length;
    completeLesson(lesson.id, 20);
    if (remainingBefore === 1) {
      const moduleName = mod.title.split(" — ")[1] || mod.title;
      setTimeout(() => addXp(50, `${moduleName} complete!`), 1600);
    }
  };

  return (
    <div className="screen">
      <div className="featureGrid">
        {FEATURES.map(f => (
          <button key={f.id} className="featureBtn" onClick={() => setOpenFeature(f)}>
            <div className="featureIcon" style={{ background: f.color + "26", color: f.color }}>
              <f.icon size={18} strokeWidth={2.2} />
            </div>
            <span>{f.label}</span>
          </button>
        ))}
      </div>

      <div className="pathCard">
        <div className="pathTop">
          <span className="pathEyebrow">CURRENT PATH</span>
          <span className="pathLevel">{currentModule ? `${currentModule.level} · ${currentModule.title.split(" — ")[0]}` : "All modules done"}</span>
        </div>
        <div className="pathTitle">{currentModule ? (currentModule.title.split(" — ")[1] || currentModule.title) : "You've finished every module! 🎉"}</div>
        <div className="barTrack"><div className="barFill" style={{ width: `${currentPct}%` }} /></div>
        <div className="pathPct">{currentPct}% completed</div>
      </div>

      <div className="tasksCard">
        <div className="tasksTitle">Today's Tasks</div>
        <TaskRow icon={Volume2} text="Practice: Vowel Harmony & Long Sounds" meta="5 min" onClick={() => setOpenFeature(FEATURES.find(f => f.id === "listening"))} />
        <TaskRow icon={Camera} text="Scan 3 objects in your kitchen with AI Camera" meta="new" onClick={() => setOpenFeature(FEATURES.find(f => f.id === "camera"))} />
        <TaskRow icon={MessageCircle} text="Roleplay: Ordering coffee in Puhekieli" meta="speak" onClick={() => openSpeakScenario("kahvila")} />
      </div>

      <div className="sectionLabel">Lessons</div>

      <div className="collapseCard" onClick={() => setCompletedOpen(o => !o)}>
        <div className="collapseLeft">
          <Check size={16} color="var(--success)" />
          <span>Completed ({completedLessons.length})</span>
        </div>
        <ChevronDown size={18} className={completedOpen ? "rot" : ""} />
      </div>
      {completedOpen && (
        <div className="lessonList">
          {completedLessons.length === 0 ? (
            <div className="savedWordsEmpty">Nothing finished yet — complete a lesson below to see it here.</div>
          ) : completedLessons.map((l, i) => (
            <LessonRow key={l.id} lesson={l} idx={i + 1} locked={false} />
          ))}
        </div>
      )}

      {otherModules.map(mod => (
        <div key={mod.id} className="moduleWrap">
          <div className="collapseCard" onClick={() => setExpanded(e => e === mod.id ? null : mod.id)}>
            <div className="collapseLeft">
              <span className="modBadge" data-status={mod.status}>{mod.level}</span>
              <span>{mod.title}</span>
            </div>
            <ChevronDown size={18} className={expanded === mod.id ? "rot" : ""} />
          </div>
          {expanded === mod.id && (
            <div className="lessonList">
              {mod.lessons.map((l, i) => (
                <LessonRow
                  key={l.id}
                  lesson={l}
                  idx={i + 1}
                  locked={mod.status === "locked"}
                  onClick={() => handleLessonClick(mod, l)}
                />
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function TaskRow({ icon: Icon, text, meta, onClick }) {
  return (
    <div className="taskRow" onClick={onClick} style={onClick ? { cursor: "pointer" } : undefined}>
      <div className="taskIcon"><Icon size={15} /></div>
      <div className="taskText">{text}</div>
      <span className="taskMeta">{meta}</span>
    </div>
  );
}

function LessonRow({ lesson, idx, locked, onClick }) {
  const clickable = !locked && !lesson.done && !!onClick;
  return (
    <div className={"lessonRow" + (locked ? " locked" : "") + (clickable ? " clickable" : "")} onClick={clickable ? onClick : undefined}>
      <div className="lessonIdx">{idx}</div>
      <div className="lessonBody">
        <div className="lessonTitle">{lesson.title}</div>
        <div className="lessonSub">{lesson.words} words{lesson.desc ? " · " + lesson.desc : ""}</div>
      </div>
      <button
        className="lessonPlay"
        disabled={locked}
        onClick={(e) => { e.stopPropagation(); if (clickable) onClick(); }}
      >
        {locked ? <span style={{fontSize:11}}>🔒</span> : lesson.done ? <Check size={16} /> : <Play size={14} fill="currentColor" />}
      </button>
    </div>
  );
}

function shuffle(arr) {
  const a = [...arr];
  for (let k = a.length - 1; k > 0; k--) {
    const j = Math.floor(Math.random() * (k + 1));
    [a[k], a[j]] = [a[j], a[k]];
  }
  return a;
}

const REVIEW_DECK = [
  ...FLASHCARDS.map(f => ({ fi: f.fi, en: f.en, pos: f.pos })),
  ...VOCAB_BANK.map(v => ({ fi: v.fi, en: v.en, pos: v.cat })),
];
const BATCH_SIZE = 6;

function ReviewScreen({ addXp }) {
  const [deck, setDeck] = useState(null);
  const [order, setOrder] = useState([]);
  const [round, setRound] = useState(0);
  const [pos, setPos] = useState(0);
  const [correctOpt, setCorrectOpt] = useState(null);
  const [wrongSet, setWrongSet] = useState(new Set());
  const [score, setScore] = useState({ right: 0, wrong: 0 });
  const [combo, setCombo] = useState(0);
  const [roundDone, setRoundDone] = useState(false);
  const [allDone, setAllDone] = useState(false);
  const [everWrong, setEverWrong] = useState(new Set());
  const [mode, setMode] = useState("normal"); // 'normal' | 'weak'
  const [weakBatch, setWeakBatch] = useState([]);
  const [weakOffer, setWeakOffer] = useState(false);

  useEffect(() => {
    (async () => {
      let saved = [];
      try {
        const res = await window.storage.get(scopedKey("saved-vocab"), false);
        if (res && res.value) saved = JSON.parse(res.value);
      } catch (e) { /* no saved words yet */ }
      const savedCards = saved
        .map(fi => VOCAB_BANK.find(v => v.fi === fi))
        .filter(Boolean)
        .map(v => ({ fi: v.fi, en: v.en, pos: v.cat }));
      const seen = new Set();
      const merged = [...REVIEW_DECK, ...savedCards].filter(c => {
        if (seen.has(c.fi)) return false;
        seen.add(c.fi);
        return true;
      });
      setDeck(merged);
      setOrder(shuffle(merged));
    })();
  }, []);

  const totalRounds = deck ? Math.ceil(deck.length / BATCH_SIZE) : 0;
  const batch = mode === "weak" ? weakBatch : order.slice(round * BATCH_SIZE, round * BATCH_SIZE + BATCH_SIZE);
  const card = batch[pos];

  const options = useMemo(() => {
    if (!card || !deck) return [];
    const pool = deck.map(c => c.en).filter(en => en !== card.en);
    const distractors = shuffle(pool).slice(0, 2);
    return shuffle([card.en, ...distractors]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [card]);

  const solved = correctOpt !== null;

  const pick = (opt) => {
    if (solved || !card) return;
    if (opt === card.en) {
      setCorrectOpt(opt);
      setScore(s => ({ ...s, right: s.right + 1 }));
      setCombo(c => c + 1);
      addXp(10, "word mastered");
    } else {
      setWrongSet(prev => new Set(prev).add(opt));
      setScore(s => ({ ...s, wrong: s.wrong + 1 }));
      setCombo(0);
      setEverWrong(prev => new Set(prev).add(card.fi));
    }
  };

  const next = () => {
    setCorrectOpt(null);
    setWrongSet(new Set());
    if (pos + 1 < batch.length) { setPos(p => p + 1); return; }

    if (mode === "weak") {
      addXp(30, "weak words cleared");
      setAllDone(true);
      return;
    }
    addXp(20, "round bonus");
    if (round + 1 < totalRounds) {
      setRoundDone(true);
    } else if (everWrong.size > 0) {
      setWeakOffer(true);
    } else {
      addXp(40, "deck complete");
      setAllDone(true);
    }
  };

  const goNextRound = () => {
    setRoundDone(false);
    setPos(0);
    setRound(r => r + 1);
  };

  const startWeakRound = () => {
    const items = deck.filter(c => everWrong.has(c.fi));
    setWeakBatch(shuffle(items));
    setMode("weak");
    setPos(0);
    setWeakOffer(false);
  };

  const skipWeak = () => {
    addXp(40, "deck complete");
    setAllDone(true);
  };

  const restart = () => {
    setOrder(shuffle(deck));
    setRound(0);
    setPos(0);
    setAllDone(false);
    setRoundDone(false);
    setWeakOffer(false);
    setMode("normal");
    setWeakBatch([]);
    setEverWrong(new Set());
    setCombo(0);
    setCorrectOpt(null);
    setWrongSet(new Set());
    setScore({ right: 0, wrong: 0 });
  };

  if (!deck) {
    return (
      <div className="screen center">
        <div className="savedWordsEmpty"><Loader2 size={18} className="spin" /> Loading your deck…</div>
      </div>
    );
  }

  if (allDone) {
    return (
      <div className="screen center">
        <div className="completeCard">
          <div className="completeIcon"><Check size={26} /></div>
          <div className="completeTitle">All caught up! 🎉</div>
          <div className="completeSub">
            You've reviewed all {deck.length} words in this deck — {score.right} correct, {score.wrong} slips along the way.
            {everWrong.size > 0 ? " Your tricky words got extra practice too." : ""}
          </div>
        </div>
        <button className="primaryBtn" onClick={restart}>Practice again</button>
      </div>
    );
  }

  if (weakOffer) {
    return (
      <div className="screen center">
        <div className="completeCard">
          <div className="completeIcon warn"><RefreshCw size={24} /></div>
          <div className="completeTitle">Bonus round: {everWrong.size} tricky word{everWrong.size !== 1 ? "s" : ""}</div>
          <div className="completeSub">You missed these at least once. A quick extra round now helps them stick — real spaced repetition.</div>
        </div>
        <button className="primaryBtn" onClick={startWeakRound}>Practice weak words</button>
        <button className="secondaryBtn" style={{ width: "100%", justifyContent: "center" }} onClick={skipWeak}>Skip to finish</button>
      </div>
    );
  }

  if (roundDone) {
    return (
      <div className="screen center">
        <div className="completeCard">
          <div className="completeIcon"><Check size={26} /></div>
          <div className="completeTitle">Round {round + 1} complete!</div>
          <div className="completeSub">Nice work — you got all {batch.length} words right. Time for a fresh batch of new words.</div>
        </div>
        <button className="primaryBtn" onClick={goNextRound}>Go to next step</button>
      </div>
    );
  }

  if (!card) return null;

  return (
    <div className="screen center">
      <div className="reviewTop">
        <span className="sectionLabel">{mode === "weak" ? "Weak Words Round" : `Round ${round + 1} / ${totalRounds}`}</span>
        <span className="scoreTag"><Check size={12}/> {score.right} &nbsp; <X size={12}/> {score.wrong}</span>
      </div>
      <div className="barTrack" style={{marginBottom: 4, width: "100%"}}>
        <div className="barFill" style={{ width: `${((pos+1)/batch.length)*100}%` }} />
      </div>
      {combo >= 3 && <div className="comboBadge">🔥 {combo} in a row</div>}

      <div className="flashcard small">
        <span className="flashPos">{card.pos}</span>
        <div className="flashWord">{card.fi}</div>
        <div className="flashHint">Select the correct meaning</div>
      </div>

      <div className="quizList">
        {options.map(opt => {
          const isCorrectPick = solved && opt === correctOpt;
          const isWrongPick = wrongSet.has(opt);
          const cls = "quizOption"
            + (isCorrectPick ? " correct" : "")
            + (isWrongPick ? " wrong" : "")
            + (solved && !isCorrectPick ? " disabled" : "");
          return (
            <button key={opt} className={cls} onClick={() => pick(opt)} disabled={solved && !isCorrectPick}>
              <span>{opt}</span>
              {isCorrectPick && <Check size={16} />}
              {isWrongPick && !isCorrectPick && <X size={16} />}
            </button>
          );
        })}
      </div>

      {wrongSet.size > 0 && !solved && (
        <div className="tryAgainHint">Not quite — try again</div>
      )}

      {solved && (
        <button className="primaryBtn" onClick={next}>
          {pos + 1 < batch.length ? "Next word" : "Continue"}
        </button>
      )}
    </div>
  );
}

const QUIZ_TOTAL = CORE_CASES.length + LOCATION_ROWS.length * 2 + VERB_TYPES.length;

function GrammarScreen() {
  const [sub, setSub] = useState("cases");
  const [mastered, setMastered] = useState(new Set());

  useEffect(() => {
    (async () => {
      try {
        const res = await window.storage.get(scopedKey("grammar-mastered"), false);
        if (res && res.value) setMastered(new Set(JSON.parse(res.value)));
      } catch (e) { /* nothing mastered yet */ }
    })();
  }, []);

  const markMastered = (id) => {
    setMastered(prev => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      window.storage.set(scopedKey("grammar-mastered"), JSON.stringify([...next]), false).catch(() => {});
      return next;
    });
  };

  return (
    <div className="screen">
      <div className="chipRow">
        <button className={"chip" + (sub === "cases" ? " active" : "")} onClick={() => setSub("cases")}>Cases</button>
        <button className={"chip" + (sub === "verbs" ? " active" : "")} onClick={() => setSub("verbs")}>Verb Types</button>
        <button className={"chip quizChip" + (sub === "quiz" ? " active" : "")} onClick={() => setSub("quiz")}>
          <Sparkles size={11} /> Quiz {mastered.size > 0 && `${mastered.size}/${QUIZ_TOTAL}`}
        </button>
      </div>
      {sub === "cases" && <CasesStudy mastered={mastered} />}
      {sub === "verbs" && <VerbTypesStudy mastered={mastered} />}
      {sub === "quiz" && <GrammarQuiz mastered={mastered} markMastered={markMastered} />}
    </div>
  );
}

function CasesStudy({ mastered }) {
  const [selected, setSelected] = useState(LOCATION_ROWS[0].inside);

  return (
    <>
      <div className="tasksCard">
        <div className="tasksTitle">The 3 core cases</div>
        {CORE_CASES.map(c => (
          <div key={c.name} className="coreCaseBlock">
            <div className="coreCaseTop">
              <span className="modBadge" data-status="current">{c.name}</span>
              {mastered.has(c.name) && <Check size={13} className="masteredCheck" />}
              <span className="coreCasePlain">{c.plain}</span>
            </div>
            <div className="coreCaseNote">{c.note}</div>
            <div className="exampleBox">
              <button className="miniSpeak" onClick={() => speakFi(c.example.fi)}><Volume2 size={12} /></button>
              <div>
                <div className="exampleFi">{c.example.fi}</div>
                <div className="exampleEn">{c.example.en}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="sectionLabel">The 6 location cases</div>
      <div className="studyIntro">
        Finnish location cases work like English "in / on", "out of / off", and "into / onto" — but as
        word endings instead of separate words. They split into two families: words that go{" "}
        <b>inside</b> something (like a house) and words that describe being <b>on a surface or with a
        person</b> (like a table, or "at someone's place").
      </div>

      <div className="caseGrid">
        <div className="caseGridRow caseGridHead">
          <div className="caseGridLabel" />
          <div className="caseGridColHead inside">Inside — Missä?</div>
          <div className="caseGridColHead outside">On / At — Kenellä?</div>
        </div>
        {LOCATION_ROWS.map(row => (
          <div className="caseGridRow" key={row.label}>
            <div className="caseGridLabel">{row.label}</div>
            {[row.inside, row.outside].map(cell => (
              <button
                key={cell.id}
                className={"caseCell" + (selected.id === cell.id ? " selected" : "")}
                onClick={() => setSelected(cell)}
              >
                <div className="caseCellName">
                  {cell.name}
                  {mastered.has(cell.id) && <Check size={10} className="cellCheck" />}
                </div>
                <div className="caseCellEnding">{cell.ending}</div>
              </button>
            ))}
          </div>
        ))}
      </div>

      <div className="caseDetailCard">
        <div className="caseDetailTop">
          <span className="modBadge" data-status="current">{selected.name}</span>
          <span className="caseDetailQ">Question word: {selected.question}</span>
        </div>
        <div className="breakdownRow">
          <span className="breakdownRoot">{selected.root}</span>
          <span className="breakdownPlus">+</span>
          <span className="breakdownSuffix">-{selected.suffix}</span>
          <span className="breakdownArrow">→</span>
          <button className="breakdownResult" onClick={() => speakFi(selected.result)}>
            {selected.result} <Volume2 size={12} />
          </button>
        </div>
        <div className="caseDetailEn">"{selected.result}" means <b>{selected.en}</b></div>
      </div>
    </>
  );
}

function VerbTypesStudy({ mastered }) {
  const [open, setOpen] = useState(1);
  return (
    <>
      <div className="studyIntro">
        Every Finnish verb belongs to one of 6 types, based on how its dictionary form ends. Once you
        know the type, you know exactly how to conjugate it for every person.
      </div>
      {VERB_TYPES.map(v => (
        <div key={v.type} className="verbCard">
          <div className="collapseCard" onClick={() => setOpen(o => o === v.type ? null : v.type)}>
            <div className="collapseLeft">
              <span className="modBadge" data-status="current">Type {v.type}</span>
              <span>{v.example} <span className="verbMeaning">— {v.meaning}</span></span>
              {mastered.has("verb" + v.type) && <Check size={13} className="masteredCheck" />}
            </div>
            <ChevronDown size={16} className={open === v.type ? "rot" : ""} />
          </div>
          {open === v.type && (
            <div className="verbDetail">
              <div className="verbRuleRow"><span className="verbRuleLabel">Ending</span><span>{v.ending}</span></div>
              <div className="verbRuleRow"><span className="verbRuleLabel">Rule</span><span>{v.rule}</span></div>
              <div className="conjugationTable">
                {PRONOUNS.map((pr, idx) => (
                  <button key={pr.p} className="conjRow" onClick={() => speakFi(v.conjugations[idx])}>
                    <span className="conjPronoun">{pr.p}<span className="conjPronounEn">{pr.en}</span></span>
                    <span className="conjForm">{v.conjugations[idx]}</span>
                    <Volume2 size={12} />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ))}
    </>
  );
}

function buildGrammarQuizPool() {
  const allCaseNames = [...CORE_CASES.map(c => c.name), ...LOCATION_ROWS.flatMap(r => [r.inside.name, r.outside.name])];
  const allVerbLabels = VERB_TYPES.map(v => `Type ${v.type}`);
  const caseQ = [
    ...CORE_CASES.map(c => ({ id: c.name, kind: "case", prompt: c.example.fi, sub: c.example.en, answer: c.name })),
    ...LOCATION_ROWS.flatMap(row => [row.inside, row.outside]).map(cell => ({ id: cell.id, kind: "case", prompt: cell.result, sub: cell.en, answer: cell.name })),
  ];
  const verbQ = VERB_TYPES.map(v => ({ id: "verb" + v.type, kind: "verb", prompt: v.example, sub: v.meaning, answer: `Type ${v.type}` }));
  return { pool: shuffle([...caseQ, ...verbQ]), allCaseNames, allVerbLabels };
}

function GrammarQuiz({ mastered, markMastered }) {
  const [{ pool, allCaseNames, allVerbLabels }] = useState(buildGrammarQuizPool);
  const [i, setI] = useState(0);
  const [correctOpt, setCorrectOpt] = useState(null);
  const [wrongSet, setWrongSet] = useState(new Set());
  const [done, setDone] = useState(false);
  const [score, setScore] = useState({ right: 0, wrong: 0 });

  const q = pool[i];

  const options = useMemo(() => {
    if (!q) return [];
    const optionPool = (q.kind === "case" ? allCaseNames : allVerbLabels).filter(o => o !== q.answer);
    const distractors = shuffle(optionPool).slice(0, 3);
    return shuffle([q.answer, ...distractors]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const solved = correctOpt !== null;

  const pick = (opt) => {
    if (solved || !q) return;
    if (opt === q.answer) {
      setCorrectOpt(opt);
      setScore(s => ({ ...s, right: s.right + 1 }));
      markMastered(q.id);
    } else {
      setWrongSet(prev => new Set(prev).add(opt));
      setScore(s => ({ ...s, wrong: s.wrong + 1 }));
    }
  };

  const next = () => {
    setCorrectOpt(null);
    setWrongSet(new Set());
    if (i + 1 < pool.length) setI(v => v + 1);
    else setDone(true);
  };

  if (done) {
    return (
      <div className="completeCard">
        <div className="completeIcon"><Check size={26} /></div>
        <div className="completeTitle">Quiz complete! 🎉</div>
        <div className="completeSub">{score.right} of {pool.length} correct on the first try — you've mastered {mastered.size} of {QUIZ_TOTAL} grammar points so far.</div>
      </div>
    );
  }

  if (!q) return null;

  return (
    <>
      <div className="reviewTop">
        <span className="sectionLabel">Question {i + 1} / {pool.length}</span>
        <span className="scoreTag"><Check size={12} /> {score.right} &nbsp; <X size={12} /> {score.wrong}</span>
      </div>
      <div className="barTrack" style={{ marginBottom: 4 }}>
        <div className="barFill" style={{ width: `${((i + 1) / pool.length) * 100}%` }} />
      </div>

      <div className="flashcard small">
        <span className="flashPos">{q.kind === "case" ? "which case?" : "which verb type?"}</span>
        <div className="flashWord">{q.prompt}</div>
        <div className="flashHint">{q.sub}</div>
      </div>

      <div className="quizList">
        {options.map(opt => {
          const isCorrectPick = solved && opt === q.answer;
          const isWrongPick = wrongSet.has(opt);
          const cls = "quizOption"
            + (isCorrectPick ? " correct" : "")
            + (isWrongPick ? " wrong" : "")
            + (solved && !isCorrectPick ? " disabled" : "");
          return (
            <button key={opt} className={cls} onClick={() => pick(opt)} disabled={solved && !isCorrectPick}>
              <span>{opt}</span>
              {isCorrectPick && <Check size={16} />}
              {isWrongPick && !isCorrectPick && <X size={16} />}
            </button>
          );
        })}
      </div>

      {wrongSet.size > 0 && !solved && <div className="tryAgainHint">Not quite — try again</div>}
      {solved && <button className="primaryBtn" onClick={next}>{i + 1 < pool.length ? "Next question" : "Finish"}</button>}
    </>
  );
}

function SpeakScreen({ requestedScenario, clearRequestedScenario, addXp }) {
  const [scenario, setScenario] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [turns, setTurns] = useState(0);
  const bottomRef = useRef(null);
  const mic = useSpeechRecognition();

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, loading]);

  const startScenario = (s) => {
    setScenario(s);
    setMessages([{ role: "assistant", text: s.opener }]);
    setTurns(0);
    setError(null);
  };

  useEffect(() => {
    if (requestedScenario) {
      const found = SCENARIOS.find(s => s.id === requestedScenario);
      if (found) startScenario(found);
      clearRequestedScenario();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestedScenario]);

  const send = async () => {
    const text = input.trim();
    if (!text || loading || !scenario) return;
    const next = [...messages, { role: "user", text }];
    setMessages(next);
    setInput("");
    setLoading(true);
    setError(null);
    try {
      const apiMessages = next.map(m => ({ role: m.role === "assistant" ? "assistant" : "user", content: m.text }));
      const reply = await callClaude(apiMessages, scenario.system);
      setMessages(m => [...m, { role: "assistant", text: reply || "…" }]);
      setTurns(t => t + 1);
      addXp(5, "roleplay practice");
    } catch (e) {
      setError("Couldn't reach the tutor — check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const toggleMic = () => {
    if (mic.listening) { mic.stop(); return; }
    mic.start((transcript) => setInput(transcript));
  };

  if (scenario) {
    return (
      <div className="screen">
        <button className="backBtn" onClick={() => setScenario(null)}><ArrowLeft size={16} /> Back</button>
        <div className="pathCard" style={{ textAlign: "center" }}>
          <div style={{ fontSize: 32 }}>{scenario.icon}</div>
          <div className="pathTitle">{scenario.title}</div>
          <div className="pillLabel" style={{ opacity: .7 }}>{scenario.sub}</div>
          {turns > 0 && <div className="turnBadge">{turns} exchange{turns !== 1 ? "s" : ""}</div>}
        </div>

        <div className="chatScreen roleplayChat">
          <div className="chatList">
            {messages.map((m, i) => (
              <div key={i} className={"chatBubble " + (m.role === "assistant" ? "tutor" : "user")}>{m.text}</div>
            ))}
            {loading && <div className="chatBubble tutor typing"><Loader2 size={14} className="spin" /> thinking…</div>}
            {mic.micError && <div className="tryAgainHint">{mic.micError}</div>}
            {error && <div className="tryAgainHint">{error}</div>}
            <div ref={bottomRef} />
          </div>
          <div className="chatInputRow">
            {mic.supported && (
              <button className={"micIconBtn" + (mic.listening ? " active" : "")} onClick={toggleMic} title="Speak your reply">
                <Mic size={16} />
              </button>
            )}
            <input
              className="chatInput"
              placeholder={mic.listening ? "Kuuntelen…" : "Vastaa suomeksi…"}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && send()}
            />
            <button className="sendBtn" onClick={send} disabled={loading}><Send size={16} /></button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="screen">
      <div className="sectionLabel">Roleplay Scenarios</div>
      <div className="scenarioGrid">
        {SCENARIOS.map(s => (
          <button key={s.id} className="scenarioCard" onClick={() => startScenario(s)}>
            <span className="scenarioLevel">{s.level}</span>
            <div style={{ fontSize: 26 }}>{s.icon}</div>
            <div className="scenarioTitle">{s.title}</div>
            <div className="scenarioSub">{s.sub}</div>
          </button>
        ))}
      </div>
      <div className="sectionLabel" style={{ marginTop: 18 }}>Pronunciation Practice</div>
      <PronunciationPractice />
    </div>
  );
}

function PronunciationPractice() {
  const [i, setI] = useState(0);
  const [result, setResult] = useState(null);
  const [score, setScore] = useState({ good: 0, retry: 0 });
  const mic = useSpeechRecognition();
  const item = PRONUNCIATION_ITEMS[i % PRONUNCIATION_ITEMS.length];

  const handleResult = (transcript) => {
    const ratio = pronunciationSimilarity(transcript, item.fi);
    const grade = ratio >= 0.85 ? "great" : ratio >= 0.55 ? "close" : "retry";
    setResult({ transcript, grade });
    setScore(s => ({ ...s, [grade === "retry" ? "retry" : "good"]: s[grade === "retry" ? "retry" : "good"] + 1 }));
  };

  const toggleMic = () => {
    if (mic.listening) { mic.stop(); return; }
    setResult(null);
    mic.start(handleResult);
  };

  const next = () => { setResult(null); setI(v => v + 1); };

  return (
    <div className="tasksCard pronCard">
      <div className="pronTop">
        <span className="pillLabel" style={{ opacity: .7 }}>{(i % PRONUNCIATION_ITEMS.length) + 1} / {PRONUNCIATION_ITEMS.length}</span>
        {(score.good + score.retry) > 0 && (
          <span className="scoreTag"><Check size={12} /> {score.good} &nbsp; <RefreshCw size={11} /> {score.retry}</span>
        )}
      </div>

      <div className="pronTarget">
        <button className="roundBtn" onClick={() => speakFi(item.fi)}><Volume2 size={13} /></button>
        <div>
          <div className="exampleFi">{item.fi}</div>
          <div className="exampleEn">{item.en}</div>
        </div>
      </div>

      {mic.supported ? (
        <button className={"micBtn small" + (mic.listening ? " active" : "")} onClick={toggleMic}>
          <Mic size={20} />
        </button>
      ) : (
        <div className="micHint">Voice input isn't supported in this browser — try Chrome on desktop or Android.</div>
      )}
      {mic.listening && <div className="micHint">Listening…</div>}
      {mic.micError && <div className="tryAgainHint">{mic.micError}</div>}

      {result && (
        <div className={"pronResult " + result.grade}>
          <div className="pronResultTitle">
            {result.grade === "great" ? "Great pronunciation! 🎉" : result.grade === "close" ? "Close — keep practicing" : "Not quite — try again"}
          </div>
          <div className="pronResultHeard">Heard: "{result.transcript}"</div>
        </div>
      )}

      <button className="primaryBtn" onClick={next}>{result ? "Next phrase" : "Skip"}</button>
    </div>
  );
}

function ProfileScreen({ profile, progress, levelInfo, weeklyData, settings, updateSettings, onLogout }) {
  const [view, setView] = useState("main");

  if (view === "settings") {
    return <SettingsScreen settings={settings} updateSettings={updateSettings} onBack={() => setView("main")} onOpenNotes={() => setView("notes")} />;
  }
  if (view === "notes") {
    return <NotesScreen onBack={() => setView("main")} />;
  }
  if (view === "admin") {
    return <AdminPanel profile={profile} onBack={() => setView("main")} />;
  }

  const achievements = [];
  if (progress.streak >= 3) achievements.push(`🔥 ${progress.streak}-day streak`);
  if (progress.doneLessonIds.length > 0) achievements.push(`📚 ${progress.doneLessonIds.length} lesson${progress.doneLessonIds.length !== 1 ? "s" : ""} done`);
  if (progress.xp >= 150) achievements.push(`⭐ ${levelInfo.code} level`);

  return (
    <div className="screen">
      <div className="adminCard">
        <div className="adminAvatar">{profile.name.trim().charAt(0).toUpperCase()}</div>
        <div style={{flex:1}}>
          <div className="adminName">{profile.name}</div>
          <div className="adminRole"><ShieldCheck size={13}/> {profile.role === "admin" ? "Admin" : "Learner"}</div>
        </div>
        <button className="iconBtn" onClick={() => setView("settings")}><Settings size={16}/></button>
      </div>

      <div className="statsGrid">
        <div className="statBox"><Flame size={16} color="#FF9F43"/><div className="statVal">{progress.streak}</div><div className="statLbl">Day streak</div></div>
        <div className="statBox"><Zap size={16} color="#FBBF24"/><div className="statVal">{progress.xp.toLocaleString()}</div><div className="statLbl">Total XP</div></div>
        <div className="statBox"><Award size={16} color="#7C5CFC"/><div className="statVal">{levelInfo.code}</div><div className="statLbl">Level</div></div>
      </div>

      {levelInfo.next && (
        <div className="levelProgressWrap">
          <div className="barTrack"><div className="barFill" style={{ width: `${levelInfo.pct}%` }} /></div>
          <div className="pathPct">{levelInfo.pct}% of the way to {levelInfo.next}</div>
        </div>
      )}

      <div className="tasksCard">
        <div className="tasksTitle"><TrendingUp size={15} style={{marginRight:6, verticalAlign:-2}}/>This Week's Activity</div>
        <div style={{width:"100%", height: 120}}>
          <ResponsiveContainer>
            <BarChart data={weeklyData}>
              <XAxis dataKey="day" stroke="var(--t5)" fontSize={11} axisLine={false} tickLine={false} />
              <Tooltip
                cursor={{ fill: "rgba(124,92,252,0.08)" }}
                contentStyle={{ background:"var(--card)", border:"1px solid var(--border)", borderRadius:8, fontSize:12 }}
                labelStyle={{ color:"var(--t3)" }}
              />
              <Bar dataKey="min" radius={[5,5,5,5]} fill="var(--accent)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="sectionLabel">Achievements</div>
      {achievements.length === 0 ? (
        <div className="savedWordsEmpty">Keep learning to earn your first badge!</div>
      ) : (
        <div className="achieveRow">
          {achievements.map(a => <div key={a} className="achieveChip">{a}</div>)}
        </div>
      )}

      <div className="sectionLabel">Settings</div>
      <div className="tasksCard">
        <TaskRow icon={Settings} text="App Settings" meta=">" onClick={() => setView("settings")} />
        <TaskRow icon={Bookmark} text="My Notes & Saved Words" meta=">" onClick={() => setView("notes")} />
        <TaskRow icon={Calendar} text={`Daily Goal — ${settings.dailyGoal} min`} meta=">" onClick={() => setView("settings")} />
        <TaskRow icon={Star} text="YKI Exam Prep (B1/B2)" meta=">" />
        {profile.role === "admin" && (
          <TaskRow icon={ShieldCheck} text="Admin Panel" meta=">" onClick={() => setView("admin")} />
        )}
      </div>

      <button className="secondaryBtn" style={{ width: "100%", justifyContent: "center" }} onClick={onLogout}>
        <LogOut size={14} /> Log out
      </button>
    </div>
  );
}

function ToggleSwitch({ on, onToggle }) {
  return (
    <button className={"switch" + (on ? " on" : "")} onClick={onToggle} role="switch" aria-checked={on}>
      <span className="knob" />
    </button>
  );
}

const DAILY_GOALS = [15, 30, 45, 60];

function SettingsScreen({ settings, updateSettings, onBack, onOpenNotes }) {
  return (
    <div className="featureWrap">
      <button className="backBtn" onClick={onBack}><ArrowLeft size={16} /> Back to Profile</button>
      <div className="featureHead">
        <div className="featureIcon" style={{ background: "#7C5CFC26", color: "#7C5CFC" }}>
          <Settings size={18} />
        </div>
        <div className="featureHeadTitle">Settings</div>
      </div>

      <div className="tasksCard">
        <div className="tasksTitle">Appearance</div>
        <div className="settingsRow" style={{ borderBottom: "none", paddingBottom: 0 }}>
          <div className="segRow" style={{ width: "100%" }}>
            <button
              className={"segBtn" + (settings.theme === "dark" ? " active" : "")}
              onClick={() => updateSettings({ theme: "dark" })}
            >
              <Moon size={13} /> Dark
            </button>
            <button
              className={"segBtn" + (settings.theme === "light" ? " active" : "")}
              onClick={() => updateSettings({ theme: "light" })}
            >
              <Sun size={13} /> Light
            </button>
          </div>
        </div>
      </div>

      <div className="tasksCard">
        <div className="tasksTitle">Learning</div>
        <div className="settingsRow">
          <div className="settingsRowLeft">
            <div className="settingsIcon"><Volume2 size={14} /></div>
            <div>
              <div className="settingsLabel">Sound &amp; pronunciation</div>
              <div className="settingsSub">Text-to-speech across the app</div>
            </div>
          </div>
          <ToggleSwitch on={settings.sound} onToggle={() => updateSettings({ sound: !settings.sound })} />
        </div>
        <div className="settingsRow" style={{ flexDirection: "column", alignItems: "flex-start", gap: 8 }}>
          <div className="settingsRowLeft">
            <div className="settingsIcon"><Calendar size={14} /></div>
            <div>
              <div className="settingsLabel">Daily goal</div>
              <div className="settingsSub">Minutes of practice per day</div>
            </div>
          </div>
          <div className="goalRow">
            {DAILY_GOALS.map(g => (
              <button
                key={g}
                className={"goalChip" + (settings.dailyGoal === g ? " active" : "")}
                onClick={() => updateSettings({ dailyGoal: g })}
              >
                {g} min
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="tasksCard">
        <div className="tasksTitle">Notifications</div>
        <div className="settingsRow">
          <div className="settingsRowLeft">
            <div className="settingsIcon"><Bell size={14} /></div>
            <div>
              <div className="settingsLabel">Daily reminder</div>
              <div className="settingsSub">Nudge me to keep my streak</div>
            </div>
          </div>
          <ToggleSwitch on={settings.notifications} onToggle={() => updateSettings({ notifications: !settings.notifications })} />
        </div>
      </div>

      <div className="tasksCard">
        <TaskRow icon={Bookmark} text="My Notes & Saved Words" meta=">" onClick={onOpenNotes} />
      </div>
    </div>
  );
}

function makeNoteId() { return "n" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

function NotesScreen({ onBack }) {
  const [notes, setNotes] = useState(null);
  const [savedWords, setSavedWords] = useState([]);
  const [text, setText] = useState("");
  const [wordTag, setWordTag] = useState("");
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await window.storage.get(scopedKey("suomiflow-notes"), false);
        setNotes(res && res.value ? JSON.parse(res.value) : []);
      } catch (e) {
        setNotes([]);
      }
      try {
        const res2 = await window.storage.get(scopedKey("saved-vocab"), false);
        setSavedWords(res2 && res2.value ? JSON.parse(res2.value) : []);
      } catch (e) {
        setSavedWords([]);
      }
    })();
  }, []);

  const persist = (list) => {
    setNotes(list);
    window.storage.set(scopedKey("suomiflow-notes"), JSON.stringify(list), false).catch(() => {});
  };

  const addOrSave = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    if (editingId) {
      persist((notes || []).map(n => n.id === editingId ? { ...n, text: trimmed, word: wordTag.trim() || null } : n));
      setEditingId(null);
    } else {
      const note = { id: makeNoteId(), text: trimmed, word: wordTag.trim() || null, createdAt: todayStr() };
      persist([note, ...(notes || [])]);
    }
    setText("");
    setWordTag("");
  };

  const startEdit = (n) => { setEditingId(n.id); setText(n.text); setWordTag(n.word || ""); };
  const cancelEdit = () => { setEditingId(null); setText(""); setWordTag(""); };
  const remove = (id) => {
    persist((notes || []).filter(n => n.id !== id));
    if (editingId === id) cancelEdit();
  };

  return (
    <div className="featureWrap">
      <button className="backBtn" onClick={onBack}><ArrowLeft size={16} /> Back to Profile</button>
      <div className="featureHead">
        <div className="featureIcon" style={{ background: "#EC489926", color: "#EC4899" }}>
          <Bookmark size={18} />
        </div>
        <div className="featureHeadTitle">My Notes</div>
      </div>

      <div className="tasksCard">
        <div className="tasksTitle">{editingId ? "Edit note" : "Add a note"}</div>
        <input
          className="nameInput"
          placeholder="Word or topic (optional)"
          value={wordTag}
          onChange={e => setWordTag(e.target.value)}
          style={{ marginBottom: 8 }}
        />
        <textarea
          className="noteTextarea"
          placeholder="Write a note — a grammar tip, a memory trick, anything…"
          value={text}
          onChange={e => setText(e.target.value)}
          rows={3}
        />
        <div className="camBtnRow" style={{ marginTop: 8 }}>
          {editingId && <button className="secondaryBtn" onClick={cancelEdit}>Cancel</button>}
          <button className="primaryBtn" style={{ flex: 1 }} onClick={addOrSave} disabled={!text.trim()}>
            {editingId ? "Save changes" : "Add note"}
          </button>
        </div>
      </div>

      <div className="sectionLabel">Your notes{notes && notes.length > 0 ? ` (${notes.length})` : ""}</div>
      {notes === null ? (
        <div className="savedWordsEmpty"><Loader2 size={16} className="spin" /> Loading…</div>
      ) : notes.length === 0 ? (
        <div className="savedWordsEmpty">No notes yet — add one above.</div>
      ) : (
        <div className="lessonList">
          {notes.map(n => (
            <div key={n.id} className="noteCard">
              <div className="noteCardTop">
                {n.word && <span className="modBadge" data-status="current">{n.word}</span>}
                <span className="noteDate">{n.createdAt}</span>
              </div>
              <div className="noteText">{n.text}</div>
              <div className="noteActions">
                <button className="noteActionBtn" onClick={() => startEdit(n)}><Pencil size={11} /> Edit</button>
                <button className="noteActionBtn danger" onClick={() => remove(n.id)}><Trash2 size={11} /> Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="sectionLabel">Saved words</div>
      {savedWords.length === 0 ? (
        <div className="savedWordsEmpty">No saved words yet — heart a word in Vocab to save it here.</div>
      ) : (
        <div className="lessonList">
          {savedWords.map(w => (
            <div key={w} className="vocabRow">
              <button className="roundBtn small" onClick={() => speakFi(w)}><Volume2 size={13} /></button>
              <div className="lessonBody"><div className="lessonTitle">{w}</div></div>
              <button className="noteActionBtn" onClick={() => { setWordTag(w); setEditingId(null); setText(""); }}>+ Note</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function AdminPanel({ profile, onBack }) {
  const [profiles, setProfiles] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await window.storage.get(PROFILES_KEY, false);
        const list = res && res.value ? JSON.parse(res.value) : [];
        setProfiles(list);
        const entries = await Promise.all(list.map(async p => {
          try {
            const r = await window.storage.get(`suomiflow-progress__${p.id}`, false);
            return [p.id, r && r.value ? JSON.parse(r.value) : null];
          } catch (e) {
            return [p.id, null];
          }
        }));
        setStats(Object.fromEntries(entries));
      } catch (e) { /* no profiles yet */ }
      setLoading(false);
    })();
  }, []);

  return (
    <div className="featureWrap">
      <button className="backBtn" onClick={onBack}><ArrowLeft size={16} /> Back to Profile</button>
      <div className="featureHead">
        <div className="featureIcon" style={{ background: "#7C5CFC26", color: "#7C5CFC" }}>
          <ShieldCheck size={18} />
        </div>
        <div className="featureHeadTitle">Admin Panel</div>
      </div>

      <div className="studyIntro">
        Signed in as <b>{profile.name}</b> (Admin). Local learner profiles stored on this device:
      </div>

      {loading ? (
        <div className="savedWordsEmpty"><Loader2 size={16} className="spin" /> Loading…</div>
      ) : profiles.length === 0 ? (
        <div className="savedWordsEmpty">No profiles yet.</div>
      ) : (
        <div className="tasksCard">
          {profiles.map(p => {
            const d = stats[p.id];
            return (
              <div key={p.id} className="adminProfileRow">
                <div className="adminAvatar small">{p.name.trim().charAt(0).toUpperCase()}</div>
                <div className="lessonBody">
                  <div className="lessonTitle">{p.name} <span className="verbMeaning">— {p.role}</span></div>
                  <div className="lessonSub">
                    {d ? `${d.xp || 0} XP · ${d.streak || 0}-day streak · ${(d.doneLessonIds || []).length} lessons done` : "No activity yet"}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="studyIntro">
        This mirrors what's actually stored — each profile's data lives separately on this browser, so switching profiles never mixes up progress.
      </div>
    </div>
  );
}

/* ---------------------------------- FEATURE MODAL ---------------------------------- */

/* ---------------------------------- HELPERS: TTS + CLAUDE API ---------------------------------- */

let SOUND_ENABLED = true;
function setSoundEnabled(v) { SOUND_ENABLED = v; }

function speakFi(text, rate = 1) {
  if (!SOUND_ENABLED) return;
  try {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "fi-FI";
    u.rate = rate;
    window.speechSynthesis.speak(u);
  } catch (e) { /* speech synthesis unavailable */ }
}

async function callClaude(messages, system) {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: "claude-sonnet-4-6", max_tokens: 1000, system, messages }),
  });
  const data = await response.json();
  return (data.content || []).map(b => b.text || "").join("\n");
}

function useSpeechRecognition() {
  const [listening, setListening] = useState(false);
  const [micError, setMicError] = useState(null);
  const [supported] = useState(() => typeof window !== "undefined" && !!(window.SpeechRecognition || window.webkitSpeechRecognition));
  const recRef = useRef(null);

  const start = (onResult) => {
    if (!supported) return;
    try {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      const rec = new SR();
      rec.lang = "fi-FI";
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (e) => onResult(e.results[0][0].transcript);
      rec.onerror = (e) => {
        setMicError(e.error === "not-allowed" ? "Microphone access was blocked." : "Couldn't hear that — try again.");
        setListening(false);
      };
      rec.onend = () => setListening(false);
      recRef.current = rec;
      setMicError(null);
      setListening(true);
      rec.start();
    } catch (e) {
      setMicError("Voice input isn't available here.");
      setListening(false);
    }
  };

  const stop = () => {
    try { recRef.current?.stop(); } catch (e) { /* already stopped */ }
    setListening(false);
  };

  return { listening, start, stop, supported, micError };
}

function normalizeForCompare(s) {
  return s.toLowerCase().normalize("NFKD").replace(/[^\p{L}\s]/gu, "").trim().replace(/\s+/g, " ");
}

function levenshtein(a, b) {
  const m = a.length, n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] : 1 + Math.min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1]);
    }
  }
  return dp[m][n];
}

function pronunciationSimilarity(heard, target) {
  const a = normalizeForCompare(heard), b = normalizeForCompare(target);
  if (!a || !b) return 0;
  const dist = levenshtein(a, b);
  return 1 - dist / Math.max(a.length, b.length);
}

/* ---------------------------------- FEATURE SCREENS ---------------------------------- */

function HandsFreeScreen() {
  const [i, setI] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const item = HANDSFREE_PHRASES[i % HANDSFREE_PHRASES.length];
  const next = () => { setRevealed(false); setI(v => v + 1); };

  return (
    <div className="screen center">
      <div className="sectionLabel" style={{ alignSelf: "flex-start" }}>Listen &amp; repeat aloud</div>
      <div className="flashcard small">
        <span className="flashPos">phrase {(i % HANDSFREE_PHRASES.length) + 1} / {HANDSFREE_PHRASES.length}</span>
        <button className="bigPlayBtn" onClick={() => speakFi(item.fi, 0.95)}><Volume2 size={26} /></button>
        <div className="flashHint">Tap to listen, then say it out loud</div>
      </div>
      {revealed && (
        <div className="revealBox">
          <div className="revealFi">{item.fi}</div>
          <div className="revealEn">{item.en}</div>
        </div>
      )}
      {!revealed
        ? <button className="primaryBtn" onClick={() => setRevealed(true)}>Show text</button>
        : <button className="primaryBtn" onClick={next}>Next phrase</button>}
    </div>
  );
}

function StoriesScreen() {
  const [revealedSet, setRevealedSet] = useState(new Set());
  const toggle = (idx) => setRevealedSet(prev => {
    const s = new Set(prev);
    s.has(idx) ? s.delete(idx) : s.add(idx);
    return s;
  });

  return (
    <div className="screen">
      <div className="sectionLabel">{STORY.title}</div>
      <div className="tasksCard">
        {STORY.sentences.map((s, idx) => (
          <div key={idx} className="storyLine" onClick={() => toggle(idx)}>
            <div className="storyFi">
              <button className="miniSpeak" onClick={(e) => { e.stopPropagation(); speakFi(s.fi); }}><Volume2 size={12} /></button>
              {s.fi}
            </div>
            {revealedSet.has(idx) && <div className="storyEn">{s.en}</div>}
          </div>
        ))}
      </div>
      <div className="micHint">Tap a sentence to reveal its English translation</div>
    </div>
  );
}

function ListeningScreen() {
  const [revealed, setRevealed] = useState({});
  return (
    <div className="screen">
      <div className="sectionLabel">Listening clips</div>
      {LISTENING_CLIPS.map((c, i) => (
        <div key={i} className="listenCard">
          <div className="listenBtns">
            <button className="roundBtn" onClick={() => speakFi(c.fi, 1)}><Play size={13} fill="currentColor" /></button>
            <button className="roundBtn slow" onClick={() => speakFi(c.fi, 0.5)}>0.5×</button>
          </div>
          <div className="listenBody">
            {revealed[i]
              ? <><div className="storyFi noIcon">{c.fi}</div><div className="storyEn">{c.en}</div></>
              : <button className="revealLink" onClick={() => setRevealed(r => ({ ...r, [i]: true }))}>Reveal text</button>}
          </div>
        </div>
      ))}
    </div>
  );
}

function WritingScreen() {
  const [i, setI] = useState(0);
  const [value, setValue] = useState("");
  const [status, setStatus] = useState(null);
  const exo = WRITING_EXOS[i % WRITING_EXOS.length];

  const check = () => setStatus(value.trim().toLowerCase() === exo.answer.toLowerCase() ? "correct" : "wrong");
  const next = () => { setValue(""); setStatus(null); setI(v => v + 1); };

  return (
    <div className="screen center">
      <div className="sectionLabel" style={{ alignSelf: "flex-start" }}>Fill in the correct form</div>
      <div className="pathCard" style={{ width: "100%" }}>
        <div className="pathTitle" style={{ marginBottom: 4 }}>{exo.prompt}</div>
        <div className="pillLabel" style={{ opacity: .7, fontSize: 11 }}>{exo.hint}</div>
      </div>
      <input
        className={"writeInput" + (status === "correct" ? " ok" : status === "wrong" ? " bad" : "")}
        value={value}
        onChange={e => { setValue(e.target.value); setStatus(null); }}
        onKeyDown={e => e.key === "Enter" && (status === "correct" ? next() : check())}
        placeholder="Kirjoita vastaus…"
      />
      {status === "wrong" && <div className="tryAgainHint">Not quite — try again</div>}
      {status === "correct" && <div className="tryAgainHint good">Correct! 🎉</div>}
      {status === "correct"
        ? <button className="primaryBtn" onClick={next}>Next</button>
        : <button className="primaryBtn" onClick={check}>Check</button>}
    </div>
  );
}

function VocabScreen() {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("All");
  const [saved, setSaved] = useState(new Set());

  useEffect(() => {
    (async () => {
      try {
        const res = await window.storage.get(scopedKey("saved-vocab"), false);
        if (res && res.value) setSaved(new Set(JSON.parse(res.value)));
      } catch (e) { /* nothing saved yet */ }
    })();
  }, []);

  const toggleSave = (word) => {
    setSaved(prev => {
      const next = new Set(prev);
      next.has(word) ? next.delete(word) : next.add(word);
      window.storage.set(scopedKey("saved-vocab"), JSON.stringify([...next]), false).catch(() => {});
      return next;
    });
  };

  const categories = ["All", ...new Set(VOCAB_BANK.map(v => v.cat))];
  const filtered = VOCAB_BANK.filter(v =>
    (cat === "All" || v.cat === cat) &&
    (v.fi.toLowerCase().includes(query.toLowerCase()) || v.en.toLowerCase().includes(query.toLowerCase()))
  );

  return (
    <div className="screen">
      <input className="searchInput" placeholder="Search words…" value={query} onChange={e => setQuery(e.target.value)} />
      <div className="chipRow">
        {categories.map(c => (
          <button key={c} className={"chip" + (cat === c ? " active" : "")} onClick={() => setCat(c)}>{c}</button>
        ))}
      </div>
      <div className="lessonList">
        {filtered.map(v => (
          <div key={v.fi} className="vocabRow">
            <button className="roundBtn small" onClick={() => speakFi(v.fi)}><Volume2 size={13} /></button>
            <div className="lessonBody">
              <div className="lessonTitle">{v.fi}</div>
              <div className="lessonSub">{v.en}</div>
            </div>
            <button className="heartBtn" onClick={() => toggleSave(v.fi)}>
              <Heart size={16} fill={saved.has(v.fi) ? "#EC4899" : "none"} color={saved.has(v.fi) ? "#EC4899" : "#5A6180"} />
            </button>
          </div>
        ))}
        {filtered.length === 0 && <div className="micHint">No words match "{query}".</div>}
      </div>
      {saved.size > 0 && (
        <div className="pillLabel" style={{ opacity: .6, textAlign: "center" }}>
          {saved.size} word{saved.size !== 1 ? "s" : ""} saved to your notes
        </div>
      )}
    </div>
  );
}

function ChatScreen() {
  const [messages, setMessages] = useState([
    { role: "assistant", text: "Hei! Olen sinun suomen kielen tutorisi. Kysy mitä vain suomeksi tai englanniksi! (Hi! I'm your Finnish tutor. Ask me anything in Finnish or English!)" },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const bottomRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, loading]);

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;
    const next = [...messages, { role: "user", text }];
    setMessages(next);
    setInput("");
    setLoading(true);
    setError(null);
    try {
      const apiMessages = next.map(m => ({ role: m.role === "assistant" ? "assistant" : "user", content: m.text }));
      const reply = await callClaude(apiMessages, CHAT_SYSTEM_PROMPT);
      setMessages(m => [...m, { role: "assistant", text: reply || "…" }]);
    } catch (e) {
      setError("Couldn't reach the tutor — check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chatScreen">
      <div className="chatList">
        {messages.map((m, i) => (
          <div key={i} className={"chatBubble " + (m.role === "assistant" ? "tutor" : "user")}>{m.text}</div>
        ))}
        {loading && <div className="chatBubble tutor typing"><Loader2 size={14} className="spin" /> thinking…</div>}
        {error && <div className="tryAgainHint">{error}</div>}
        <div ref={bottomRef} />
      </div>
      <div className="chatInputRow">
        <input
          className="chatInput"
          placeholder="Kirjoita suomeksi tai englanniksi…"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && send()}
        />
        <button className="sendBtn" onClick={send} disabled={loading}><Send size={16} /></button>
      </div>
    </div>
  );
}

function CultureScreen() {
  const [open, setOpen] = useState({});
  return (
    <div className="screen">
      <div className="sectionLabel">Selkouutiset-style reading</div>
      {CULTURE_ARTICLES.map((a, ai) => (
        <div key={ai} className="tasksCard">
          <div className="tasksTitle">{a.title}</div>
          {a.paragraphs.map((p, pi) => {
            const key = ai + "-" + pi;
            return (
              <div key={key} className="storyLine" onClick={() => setOpen(o => ({ ...o, [key]: !o[key] }))}>
                <div className="storyFi">
                  <button className="miniSpeak" onClick={(e) => { e.stopPropagation(); speakFi(p.fi); }}><Volume2 size={12} /></button>
                  {p.fi}
                </div>
                {open[key] && <div className="storyEn">{p.en}</div>}
              </div>
            );
          })}
        </div>
      ))}
      <div className="micHint">Tap a paragraph to translate — original easy-Finnish practice text</div>
    </div>
  );
}

function CameraScreen() {
  const [imgData, setImgData] = useState(null);
  const [objects, setObjects] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const fileRef = useRef(null);

  const onFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setObjects(null);
    setError(null);
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      setImgData({ base64: dataUrl.split(",")[1], mediaType: file.type || "image/jpeg", previewUrl: dataUrl });
    };
    reader.onerror = () => setError("Couldn't read that photo — try another.");
    reader.readAsDataURL(file);
  };

  const detect = async () => {
    if (!imgData) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 1000,
          messages: [{
            role: "user",
            content: [
              { type: "image", source: { type: "base64", media_type: imgData.mediaType, data: imgData.base64 } },
              { type: "text", text: "List up to 8 clearly visible everyday objects in this photo. Respond ONLY with a JSON array, no markdown fences, no preamble, in exactly this shape: [{\"fi\":\"Finnish nominative form\",\"en\":\"English word\",\"partitive\":\"Finnish partitive form\"}]" },
            ],
          }],
        }),
      });
      const data = await response.json();
      const text = (data.content || []).map(b => b.text || "").join("");
      const clean = text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      setObjects(Array.isArray(parsed) ? parsed : []);
    } catch (e) {
      setError("Couldn't detect objects — try a clearer photo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="screen">
      <div className="sectionLabel">AI Camera — scan objects</div>
      {!imgData ? (
        <button className="cameraDrop" onClick={() => fileRef.current?.click()}>
          <Camera size={26} />
          <span>Take or upload a photo</span>
        </button>
      ) : (
        <>
          <img src={imgData.previewUrl} alt="captured" className="cameraPreview" />
          <div className="camBtnRow">
            <button className="secondaryBtn" onClick={() => fileRef.current?.click()}><RefreshCw size={14} /> Retake</button>
            <button className="primaryBtn" style={{ flex: 1 }} onClick={detect} disabled={loading}>
              {loading ? <Loader2 size={14} className="spin" /> : "Detect objects"}
            </button>
          </div>
        </>
      )}
      <input ref={fileRef} type="file" accept="image/*" capture="environment" style={{ display: "none" }} onChange={onFile} />

      {error && <div className="tryAgainHint">{error}</div>}

      {objects && (
        <div className="lessonList">
          {objects.map((o, i) => (
            <div key={i} className="vocabRow">
              <button className="roundBtn small" onClick={() => speakFi(o.fi)}><Volume2 size={13} /></button>
              <div className="lessonBody">
                <div className="lessonTitle">{o.fi} <span className="lessonSub" style={{ display: "inline" }}>· {o.en}</span></div>
                {o.partitive && <div className="lessonSub">partitive: {o.partitive}</div>}
              </div>
            </div>
          ))}
          {objects.length === 0 && <div className="micHint">No clear objects detected — try a closer photo.</div>}
        </div>
      )}
    </div>
  );
}

const FEATURE_SCREENS = {
  handsfree: HandsFreeScreen,
  stories: StoriesScreen,
  listening: ListeningScreen,
  writing: WritingScreen,
  vocab: VocabScreen,
  chat: ChatScreen,
  culture: CultureScreen,
  camera: CameraScreen,
};

function FeatureScreen({ feature, onBack }) {
  const Icon = feature.icon;
  const Content = FEATURE_SCREENS[feature.id];
  return (
    <div className="featureWrap">
      <button className="backBtn" onClick={onBack}><ArrowLeft size={16} /> Back to Learn</button>
      <div className="featureHead">
        <div className="featureIcon" style={{ background: feature.color + "26", color: feature.color }}>
          <Icon size={18} />
        </div>
        <div className="featureHeadTitle">{feature.label}</div>
      </div>
      <Content />
    </div>
  );
}

/* ---------------------------------- APP ---------------------------------- */

const TABS = [
  { id: "learn", label: "Learn", icon: BookOpen },
  { id: "review", label: "Review", icon: RotateCcw },
  { id: "grammar", label: "Grammar", icon: Gauge },
  { id: "speak", label: "Speak", icon: Mic },
  { id: "profile", label: "Profile", icon: User },
];

/* ---------------------------------- AUTH + DATABASE ---------------------------------- */

const PROFILES_KEY = "suomiflow-profiles";
const ACTIVE_PROFILE_KEY = "suomiflow-active-profile";
const SETTINGS_KEY = "suomiflow-settings";
const DEFAULT_SETTINGS = { theme: "dark", notifications: true, sound: true, dailyGoal: 30 };

function makeProfileId() { return "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function todayStr() { return new Date().toISOString().slice(0, 10); }
function yesterdayStr() { const d = new Date(); d.setDate(d.getDate() - 1); return d.toISOString().slice(0, 10); }

const LEVELS = [
  { code: "A0", min: 0 }, { code: "A1", min: 150 }, { code: "A2", min: 600 },
  { code: "B1", min: 1500 }, { code: "B2", min: 3000 }, { code: "C1", min: 5500 }, { code: "C2", min: 9000 },
];
function getLevelInfo(xp) {
  let current = LEVELS[0], next = LEVELS[1];
  for (let i = 0; i < LEVELS.length; i++) {
    if (xp >= LEVELS[i].min) { current = LEVELS[i]; next = LEVELS[i + 1] || null; }
  }
  const pct = next ? Math.min(100, Math.round(((xp - current.min) / (next.min - current.min)) * 100)) : 100;
  return { code: current.code, next: next ? next.code : null, pct };
}

const DEFAULT_PROGRESS = { xp: 0, streak: 0, lastActiveDate: null, doneLessonIds: [], xpLog: [] };

function LoginScreen({ onLogin }) {
  const [profiles, setProfiles] = useState(null);
  const [mode, setMode] = useState("pick");
  const [name, setName] = useState("");
  const [role, setRole] = useState("learner");
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await window.storage.get(PROFILES_KEY, false);
        const list = res && res.value ? JSON.parse(res.value) : [];
        setProfiles(list);
        setMode(list.length ? "pick" : "create");
      } catch (e) {
        setProfiles([]);
        setMode("create");
      }
    })();
  }, []);

  const create = () => {
    const trimmed = name.trim();
    if (!trimmed) { setError("Enter a name to continue."); return; }
    const profile = { id: makeProfileId(), name: trimmed, role, createdAt: todayStr() };
    const list = [...(profiles || []), profile];
    setProfiles(list);
    window.storage.set(PROFILES_KEY, JSON.stringify(list), false).catch(() => {});
    onLogin(profile);
  };

  if (profiles === null) {
    return (
      <div className="app">
        <style>{CSS}</style>
        <div className="phone"><div className="loginLoading"><Loader2 size={22} className="spin" /></div></div>
      </div>
    );
  }

  return (
    <div className="app">
      <style>{CSS}</style>
      <div className="phone">
        <div className="loginScreen">
          <div className="loginLogo"><Logo size={56} /></div>
          <div className="loginTitle">SuomiFlow</div>
          <div className="loginSub">Finnish that sticks — sign in to keep your progress</div>

          {mode === "pick" && (
            <>
              <div className="profileList">
                {profiles.map(p => (
                  <button key={p.id} className="profileRow" onClick={() => onLogin(p)}>
                    <div className="adminAvatar small">{p.name.trim().charAt(0).toUpperCase()}</div>
                    <div className="profileRowBody">
                      <div className="profileRowName">{p.name}</div>
                      <div className="profileRowRole">{p.role === "admin" ? "Admin" : "Learner"}</div>
                    </div>
                    <ChevronRight size={16} />
                  </button>
                ))}
              </div>
              <button className="secondaryBtn" style={{ width: "100%", justifyContent: "center" }} onClick={() => { setMode("create"); setError(null); }}>
                + Add a new profile
              </button>
            </>
          )}

          {mode === "create" && (
            <div className="loginForm">
              <input
                className="nameInput"
                placeholder="Your name"
                value={name}
                onChange={e => { setName(e.target.value); setError(null); }}
                onKeyDown={e => e.key === "Enter" && create()}
              />
              <div className="segRow">
                <button className={"segBtn" + (role === "learner" ? " active" : "")} onClick={() => setRole("learner")}>Learner</button>
                <button className={"segBtn" + (role === "admin" ? " active" : "")} onClick={() => setRole("admin")}>Admin</button>
              </div>
              {error && <div className="tryAgainHint">{error}</div>}
              <button className="primaryBtn" onClick={create}>Continue</button>
              {profiles.length > 0 && (
                <button className="backBtn" style={{ alignSelf: "center" }} onClick={() => setMode("pick")}>
                  <ArrowLeft size={14} /> Back to profiles
                </button>
              )}
              <div className="loginNote">Local profile switcher stored on this device — not a secure account system.</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function SuomiFlowApp() {
  const [profile, setProfile] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [tab, setTab] = useState("learn");
  const [openFeature, setOpenFeature] = useState(null);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [progress, setProgress] = useState(DEFAULT_PROGRESS);
  const [toast, setToast] = useState(null);
  const [requestedScenario, setRequestedScenario] = useState(null);
  const toastTimer = useRef(null);
  const prevLevelRef = useRef(null);

  // Resume the last session, if any, on load.
  useEffect(() => {
    (async () => {
      try {
        const activeRes = await window.storage.get(ACTIVE_PROFILE_KEY, false);
        const activeId = activeRes && activeRes.value ? JSON.parse(activeRes.value) : null;
        if (activeId) {
          const listRes = await window.storage.get(PROFILES_KEY, false);
          const list = listRes && listRes.value ? JSON.parse(listRes.value) : [];
          const found = list.find(p => p.id === activeId);
          if (found) { handleLogin(found, false); }
        }
      } catch (e) { /* no saved session — show login */ }
      setAuthChecked(true);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogin = (p, persistSession = true) => {
    setCurrentProfileId(p.id);
    setProfile(p);
    if (persistSession) {
      window.storage.set(ACTIVE_PROFILE_KEY, JSON.stringify(p.id), false).catch(() => {});
    }
  };

  const handleLogout = () => {
    setCurrentProfileId(null);
    setProfile(null);
    setTab("learn");
    setOpenFeature(null);
    setSettings(DEFAULT_SETTINGS);
    setProgress(DEFAULT_PROGRESS);
    window.storage.set(ACTIVE_PROFILE_KEY, JSON.stringify(null), false).catch(() => {});
  };

  // Load this profile's settings + progress database once logged in.
  useEffect(() => {
    if (!profile) return;
    (async () => {
      try {
        const res = await window.storage.get(scopedKey(SETTINGS_KEY), false);
        if (res && res.value) setSettings(s => ({ ...s, ...JSON.parse(res.value) }));
      } catch (e) { /* use defaults */ }

      let stored = null;
      try {
        const res = await window.storage.get(scopedKey("suomiflow-progress"), false);
        if (res && res.value) stored = JSON.parse(res.value);
      } catch (e) { /* fresh profile */ }
      let next = stored ? { ...DEFAULT_PROGRESS, ...stored } : { ...DEFAULT_PROGRESS };
      const today = todayStr();
      if (next.lastActiveDate === yesterdayStr()) next.streak = (next.streak || 0) + 1;
      else if (next.lastActiveDate !== today) next.streak = 1;
      next.lastActiveDate = today;
      setProgress(next);
      window.storage.set(scopedKey("suomiflow-progress"), JSON.stringify(next), false).catch(() => {});
      prevLevelRef.current = getLevelInfo(next.xp).code;
    })();
  }, [profile]);

  useEffect(() => { setSoundEnabled(settings.sound); }, [settings.sound]);

  const updateSettings = (patch) => {
    setSettings(prev => {
      const next = { ...prev, ...patch };
      window.storage.set(scopedKey(SETTINGS_KEY), JSON.stringify(next), false).catch(() => {});
      return next;
    });
  };

  const showToast = (message) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 1800);
  };

  const addXp = (amount, label) => {
    setProgress(prev => {
      const today = todayStr();
      const xpLog = [...(prev.xpLog || [])];
      const entry = xpLog.find(e => e.date === today);
      if (entry) entry.amount += amount; else xpLog.push({ date: today, amount });
      const next = { ...prev, xp: prev.xp + amount, xpLog: xpLog.slice(-14) };
      window.storage.set(scopedKey("suomiflow-progress"), JSON.stringify(next), false).catch(() => {});
      return next;
    });
    showToast(`+${amount} XP${label ? " · " + label : ""}`);
  };

  const completeLesson = (id, xpAmount = 20) => {
    setProgress(prev => {
      if (prev.doneLessonIds.includes(id)) return prev;
      const next = { ...prev, doneLessonIds: [...prev.doneLessonIds, id] };
      window.storage.set(scopedKey("suomiflow-progress"), JSON.stringify(next), false).catch(() => {});
      return next;
    });
    addXp(xpAmount, "lesson complete");
  };

  const openSpeakScenario = (id) => {
    setRequestedScenario(id);
    setOpenFeature(null);
    setTab("speak");
  };

  const levelInfo = useMemo(() => getLevelInfo(progress.xp), [progress.xp]);

  useEffect(() => {
    if (!profile) return;
    if (prevLevelRef.current && prevLevelRef.current !== levelInfo.code) {
      showToast(`🎉 Level up — ${levelInfo.code}!`);
    }
    prevLevelRef.current = levelInfo.code;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [levelInfo.code]);

  const weeklyData = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = "SMTWTFS"[d.getDay()];
      const entry = (progress.xpLog || []).find(e => e.date === key);
      days.push({ day: label, min: entry ? entry.amount : 0 });
    }
    return days;
  }, [progress.xpLog]);

  const screen = useMemo(() => {
    switch (tab) {
      case "learn": return (
        <LearnScreen
          openFeature={openFeature}
          setOpenFeature={setOpenFeature}
          doneLessonIds={progress.doneLessonIds}
          completeLesson={completeLesson}
          addXp={addXp}
          openSpeakScenario={openSpeakScenario}
        />
      );
      case "review": return <ReviewScreen addXp={addXp} />;
      case "grammar": return <GrammarScreen />;
      case "speak": return (
        <SpeakScreen
          requestedScenario={requestedScenario}
          clearRequestedScenario={() => setRequestedScenario(null)}
          addXp={addXp}
        />
      );
      case "profile": return (
        <ProfileScreen
          profile={profile}
          progress={progress}
          levelInfo={levelInfo}
          weeklyData={weeklyData}
          settings={settings}
          updateSettings={updateSettings}
          onLogout={handleLogout}
        />
      );
      default: return null;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, openFeature, settings, progress, levelInfo, weeklyData, requestedScenario]);

  if (!authChecked) {
    return (
      <div className="app">
        <style>{CSS}</style>
        <div className="phone"><div className="loginLoading"><Loader2 size={22} className="spin" /></div></div>
      </div>
    );
  }

  if (!profile) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <div className={"app" + (settings.theme === "light" ? " theme-light" : "")}>
      <style>{CSS}</style>
      <div className="phone">
        <div className="header">
          <div className="logo"><Logo size={26} /> <span>SuomiFlow</span></div>
          <div className="pillRow">
            <Pill icon={Flame} value={progress.streak} bg="rgba(255,159,67,0.14)" />
            <Pill icon={Zap} value={progress.xp.toLocaleString()} bg="rgba(251,191,36,0.14)" />
            <Pill icon={Award} value={levelInfo.code} bg="rgba(124,92,252,0.16)" />
          </div>
        </div>

        <div className="body">{screen}</div>

        <div className="bottomNav">
          {TABS.map(t => (
            <button key={t.id} className={"navBtn" + (tab === t.id ? " active" : "")} onClick={() => { setOpenFeature(null); setTab(t.id); }}>
              <t.icon size={19} strokeWidth={tab===t.id ? 2.4 : 2} />
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {toast && <div className="toast">{toast}</div>}
      </div>
    </div>
  );
}

/* ---------------------------------- STYLES ---------------------------------- */

const CSS = `
  .app {
    --t1:#F3F4FB; --t2:#E4E6F7; --t3:#9AA0C8; --t2b:#C6CAE3; --t4:#7B81A8; --t5:#5A6180;
    --accent:#7C5CFC; --accent-soft:#A78BFA;
    --card:#131832; --card-2:#1E2450; --sunken:#0F1330; --grad-a:#1B1440; --hover:#171D3A;
    --border:#1E2440; --border-soft:#1A1F3C; --border-accent:#2A2560; --border-input:#232A4A; --border-strong:#313A64;
    --danger:#EF4444; --danger-soft:#FCA5A5; --success:#22C55E; --success-soft:#6EE7A8; --info:#60A5FA;
    --track:#232A42; --phone-g1:#0D1122; --phone-g2:#0A0D1A; --nav-bg:#0B0E1C;
    --shadow: 0 30px 60px rgba(0,0,0,0.45);
    --overlay: rgba(6,8,18,0.6);
  }
  .app.theme-light {
    --t1:#1A1D2E; --t2:#2A2F45; --t3:#5B6280; --t2b:#4A5170; --t4:#6B7290; --t5:#9AA0BE;
    --accent:#6C4CF0; --accent-soft:#7C5CFC;
    --card:#FFFFFF; --card-2:#F1EEFE; --sunken:#F7F7FC; --grad-a:#EFEBFF; --hover:#F3F1FF;
    --border:#E7E5F5; --border-soft:#ECEAF7; --border-accent:#DCD6FA; --border-input:#DEDCEF; --border-strong:#C9C4EA;
    --danger:#DC2626; --danger-soft:#FCA5A5; --success:#16A34A; --success-soft:#22C55E; --info:#2563EB;
    --track:#E7E5F5; --phone-g1:#F8F7FD; --phone-g2:#EFEDFB; --nav-bg:#FFFFFF;
    --shadow: 0 20px 45px rgba(76,60,150,0.14);
    --overlay: rgba(60,50,110,0.25);
  }

  * { box-sizing: border-box; }
  .app {
    min-height: 100%;
    display: flex;
    justify-content: center;
    align-items: flex-start;
    padding: 24px 12px;
    background: transparent;
    font-family: 'Inter', ui-sans-serif, system-ui, -apple-system, sans-serif;
  }
  .phone {
    width: 100%;
    max-width: 400px;
    background: linear-gradient(180deg, var(--phone-g1) 0%, var(--phone-g2) 100%);
    border-radius: 28px;
    border: 1px solid var(--border);
    box-shadow: var(--shadow);
    overflow: hidden;
    display: flex;
    flex-direction: column;
    height: 780px;
    position: relative;
    transition: background 0.25s ease;
  }
  .header {
    padding: 18px 16px 14px;
    border-bottom: 1px solid var(--border-soft);
    display: flex; flex-direction: column; gap: 10px;
  }
  .logo {
    font-size: 19px; font-weight: 800; color: var(--t1);
    letter-spacing: -0.02em; display:flex; align-items:center; gap:6px;
  }
  .pillRow { display: flex; gap: 8px; }
  .pill {
    display: flex; align-items: center; gap: 5px;
    padding: 6px 10px; border-radius: 999px; color: var(--t1);
    font-size: 12px; font-weight: 700;
  }
  .body { flex: 1; overflow-y: auto; padding: 16px; }
  .screen { display: flex; flex-direction: column; gap: 14px; }
  .screen.center { align-items: center; }

  .featureGrid {
    display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px;
  }
  .featureBtn {
    background: var(--card); border: 1px solid var(--border); border-radius: 14px;
    padding: 10px 4px; display: flex; flex-direction: column; align-items: center; gap: 6px;
    color: var(--t2b); font-size: 10.5px; font-weight: 600; cursor: pointer;
  }
  .featureBtn:hover { border-color: var(--border-strong); }
  .featureIcon { width: 32px; height: 32px; border-radius: 10px; display:flex; align-items:center; justify-content:center; }

  .pathCard {
    background: linear-gradient(135deg, var(--grad-a) 0%, var(--card) 100%);
    border: 1px solid var(--border-accent); border-radius: 16px; padding: 16px;
  }
  .pathTop { display:flex; justify-content: space-between; margin-bottom: 6px; }
  .pathEyebrow { font-size: 10px; letter-spacing: 0.08em; color: var(--t4); font-weight: 700; }
  .pathLevel { font-size: 10px; color: var(--accent-soft); font-weight: 700; }
  .pathTitle { font-size: 15px; font-weight: 700; color: var(--t1); margin-bottom: 10px; }
  .barTrack { height: 8px; background: var(--border); border-radius: 999px; overflow: hidden; }
  .barFill { height: 100%; background: linear-gradient(90deg,var(--accent),var(--accent-soft)); border-radius: 999px; }
  .pathPct { font-size: 11px; color: var(--t4); margin-top: 6px; font-weight: 600; }

  .tasksCard { background: var(--card); border: 1px solid var(--border); border-radius: 16px; padding: 12px; display:flex; flex-direction:column; gap:2px; }
  .tasksTitle { font-size: 13px; font-weight: 700; color: var(--t1); margin-bottom: 6px; }
  .taskRow { display:flex; align-items:center; gap:10px; padding:8px 4px; border-radius:10px; }
  .taskRow:hover { background: var(--hover); }
  .taskIcon { width:26px; height:26px; border-radius:8px; background:var(--card-2); color:var(--accent-soft); display:flex; align-items:center; justify-content:center; flex-shrink:0; }
  .taskText { flex:1; font-size: 12.5px; color: var(--t2); font-weight: 500; }
  .taskMeta { font-size: 10px; color: var(--accent); font-weight: 700; text-transform: uppercase; }

  .sectionLabel { font-size: 15px; font-weight: 800; color: var(--t1); }

  .collapseCard, .caseCard {
    background: var(--card); border: 1px solid var(--border); border-radius: 14px;
    padding: 12px 14px; display: flex; align-items: center; justify-content: space-between;
    cursor: pointer; font-size: 13px; font-weight: 700; color: var(--t1);
    flex-wrap: wrap;
  }
  .collapseLeft { display: flex; align-items: center; gap: 8px; }
  .rot { transform: rotate(180deg); transition: 0.2s; }
  .modBadge {
    font-size: 10px; font-weight: 800; padding: 2px 7px; border-radius: 6px;
    background: var(--card-2); color: var(--accent-soft);
  }
  .modBadge[data-status="locked"] { background:var(--border); color:var(--t5); }
  .modBadge[data-status="current"] { background:var(--border-accent); color:var(--accent-soft); }

  .lessonList { display: flex; flex-direction: column; gap: 8px; margin-top: 4px; }
  .lessonRow { display:flex; align-items:center; gap:10px; background:var(--sunken); border:1px solid var(--border-soft); border-radius:12px; padding: 10px 12px; }
  .lessonRow.locked { opacity: 0.5; }
  .lessonIdx { width:22px; height:22px; border-radius:7px; background:var(--card-2); color:var(--accent-soft); font-size:11px; font-weight:800; display:flex; align-items:center; justify-content:center; flex-shrink:0; }
  .lessonBody { flex:1; }
  .lessonTitle { font-size: 12.5px; font-weight: 700; color: var(--t1); }
  .lessonSub { font-size: 10.5px; color: var(--t4); margin-top: 1px; }
  .lessonPlay { width:30px; height:30px; border-radius:999px; background:var(--accent); color:#fff; border:none; display:flex; align-items:center; justify-content:center; cursor:pointer; flex-shrink:0; }
  .lessonPlay:disabled { background:var(--border); color:var(--t5); cursor:default; }

  .caseDetail { width:100%; margin-top:8px; padding-top:8px; border-top:1px solid var(--border); font-size:11.5px; color:var(--t3); font-weight:500; }
  .caseExample { color:var(--accent-soft); margin-top:4px; font-weight:700; }

  .studyIntro { font-size: 12.5px; color: var(--t3); line-height: 1.55; font-weight: 500; }
  .studyIntro b { color: var(--t1); }

  .coreCaseBlock { padding: 10px 0; border-bottom: 1px solid var(--border); }
  .coreCaseBlock:last-child { border-bottom: none; padding-bottom: 0; }
  .coreCaseBlock:first-child { padding-top: 0; }
  .coreCaseTop { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 6px; }
  .coreCasePlain { font-size: 12px; color: var(--t3); font-weight: 700; }
  .coreCaseNote { font-size: 12px; color: var(--t3); line-height: 1.5; font-weight: 500; margin-bottom: 8px; }

  .exampleBox { display: flex; align-items: center; gap: 8px; background: var(--sunken); border: 1px solid var(--border-soft); border-radius: 10px; padding: 9px 11px; }
  .exampleFi { font-size: 13px; font-weight: 700; color: var(--t1); }
  .exampleEn { font-size: 11px; color: var(--t4); font-weight: 600; margin-top: 1px; }

  .caseGrid { display: flex; flex-direction: column; gap: 6px; background: var(--card); border: 1px solid var(--border); border-radius: 14px; padding: 10px; }
  .caseGridRow { display: grid; grid-template-columns: 78px 1fr 1fr; gap: 6px; align-items: stretch; }
  .caseGridHead { padding-bottom: 2px; }
  .caseGridLabel { font-size: 10px; color: var(--t4); font-weight: 700; display: flex; align-items: center; line-height: 1.25; }
  .caseGridColHead { font-size: 10px; font-weight: 800; text-align: center; padding: 4px 2px; border-radius: 8px; }
  .caseGridColHead.inside { color: var(--accent-soft); background: rgba(124,92,252,0.12); }
  .caseGridColHead.outside { color: var(--info); background: rgba(59,130,246,0.12); }
  .caseCell { background: var(--sunken); border: 1.5px solid var(--border-soft); border-radius: 10px; padding: 7px 4px; display: flex; flex-direction: column; align-items: center; gap: 1px; cursor: pointer; color: var(--t2); }
  .caseCell.selected { border-color: var(--accent); background: rgba(124,92,252,0.12); }
  .caseCellName { font-size: 10.5px; font-weight: 800; }
  .caseCellEnding { font-size: 9.5px; color: var(--t4); font-weight: 600; }

  .caseDetailCard { background: linear-gradient(135deg,var(--grad-a),var(--card)); border: 1px solid var(--border-accent); border-radius: 14px; padding: 14px; }
  .caseDetailTop { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 10px; }
  .caseDetailQ { font-size: 11px; color: var(--t3); font-weight: 700; }
  .breakdownRow { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin-bottom: 8px; }
  .breakdownRoot { font-size: 15px; font-weight: 800; color: var(--t2); }
  .breakdownPlus, .breakdownArrow { color: var(--t5); font-weight: 700; }
  .breakdownSuffix { font-size: 15px; font-weight: 800; color: var(--accent-soft); }
  .breakdownResult { background: var(--accent); color: #fff; border: none; border-radius: 8px; padding: 5px 10px; font-size: 14px; font-weight: 800; display: flex; align-items: center; gap: 5px; cursor: pointer; }
  .caseDetailEn { font-size: 12px; color: var(--t3); font-weight: 500; }
  .caseDetailEn b { color: var(--t1); }

  .verbCard { display: flex; flex-direction: column; gap: 6px; }
  .verbMeaning { color: var(--t4); font-weight: 600; }
  .verbDetail { background: var(--sunken); border: 1px solid var(--border-soft); border-radius: 12px; padding: 11px; display: flex; flex-direction: column; gap: 8px; margin-top: -2px; }
  .verbRuleRow { display: flex; gap: 8px; font-size: 12px; font-weight: 500; color: var(--t2); }
  .verbRuleLabel { flex-shrink: 0; width: 48px; color: var(--t4); font-weight: 700; font-size: 10px; text-transform: uppercase; padding-top: 1px; }

  .completeCard { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 8px; background: linear-gradient(135deg,var(--grad-a),var(--card)); border: 1px solid var(--border-accent); border-radius: 18px; padding: 26px 20px; width: 100%; }
  .completeIcon { width: 52px; height: 52px; border-radius: 999px; background: rgba(34,197,94,0.16); color: var(--success); display: flex; align-items: center; justify-content: center; }
  .completeIcon.warn { background: rgba(251,191,36,0.16); color: #FBBF24; }
  .completeTitle { font-size: 17px; font-weight: 800; color: var(--t1); }
  .completeSub { font-size: 12.5px; color: var(--t3); font-weight: 500; line-height: 1.5; }
  .comboBadge { align-self: center; font-size: 11px; font-weight: 800; color: #FB923C; background: rgba(251,146,60,0.14); padding: 4px 10px; border-radius: 999px; }

  .flashcard {
    width: 100%; height: 190px; border-radius: 20px; cursor: pointer;
    background: linear-gradient(135deg,var(--grad-a),var(--sunken));
    border: 1px solid var(--border-accent);
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px;
    padding: 16px;
  }
  .flashcard.small { height: 130px; cursor: default; }
  .flashPos { font-size: 10px; text-transform: uppercase; letter-spacing: 0.08em; color: var(--accent); font-weight: 800; }
  .flashWord { font-size: 26px; font-weight: 800; color: var(--t1); text-align:center; }
  .flashHint { font-size: 11px; color: var(--t4); }
  .primaryBtn { width: 100%; padding: 13px; border-radius: 12px; border: none; background: var(--accent); color: #fff; font-weight: 800; font-size: 13px; cursor: pointer; }

  .reviewTop { width: 100%; display: flex; align-items: center; justify-content: space-between; }
  .scoreTag { display:flex; align-items:center; gap:4px; font-size: 11px; font-weight: 800; color:var(--t3); background:var(--card); border:1px solid var(--border); padding:4px 9px; border-radius:999px; }
  .quizList { width: 100%; display: flex; flex-direction: column; gap: 9px; }
  .quizOption {
    width: 100%; text-align: left; display: flex; align-items: center; justify-content: space-between;
    background: var(--card); border: 1.5px solid var(--border-input); border-radius: 13px; padding: 13px 15px;
    color: var(--t2); font-size: 13.5px; font-weight: 700; cursor: pointer; transition: 0.15s;
  }
  .quizOption:hover:not(:disabled) { border-color: var(--accent); }
  .quizOption.correct { background: rgba(34,197,94,0.14); border-color: var(--success); color: var(--success-soft); }
  .quizOption.wrong { background: rgba(239,68,68,0.12); border-color: var(--danger); color: var(--danger-soft); }
  .quizOption.disabled { opacity: 0.45; cursor: default; }
  .tryAgainHint { font-size: 11.5px; color: var(--danger-soft); font-weight: 700; align-self: center; }

  .scenarioGrid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .scenarioCard { background:var(--card); border:1px solid var(--border); border-radius:16px; padding: 16px 10px; display:flex; flex-direction:column; align-items:center; gap:6px; cursor:pointer; color:var(--t1); }
  .scenarioTitle { font-size: 12.5px; font-weight: 800; }
  .scenarioSub { font-size: 10px; color: var(--t4); text-align:center; }
  .backBtn { display:flex; align-items:center; gap:6px; background:none; border:none; color:var(--accent-soft); font-weight:700; font-size:12px; cursor:pointer; padding: 0; }

  .chatBubble { max-width: 92%; padding: 9px 12px; border-radius: 14px; font-size: 12px; font-weight:600; margin: 4px 0; line-height:1.4; }
  .chatBubble.tutor { background: var(--card-2); color: var(--t2); border-bottom-left-radius: 4px; }
  .chatBubble.user { background: var(--accent); color: #fff; margin-left: auto; border-bottom-right-radius: 4px; }
  .chatBubble .en { display:block; color:var(--t3); font-weight:500; font-size:10.5px; margin-top:3px; }

  .micBtn { align-self:center; width:58px; height:58px; border-radius:999px; border:none; background:var(--accent); color:#fff; display:flex; align-items:center; justify-content:center; cursor:pointer; box-shadow: 0 0 0 6px rgba(124,92,252,0.15); }
  .micBtn.active { background:var(--danger); box-shadow: 0 0 0 6px rgba(239,68,68,0.18); }
  .micHint { text-align:center; font-size: 11px; color:var(--t4); font-weight:600; }

  .adminCard { display:flex; align-items:center; gap:12px; background: linear-gradient(135deg,var(--grad-a),var(--card)); border:1px solid var(--border-accent); border-radius:16px; padding:14px; }
  .adminAvatar { width:46px; height:46px; border-radius:14px; background:var(--border-accent); color:var(--accent-soft); display:flex; align-items:center; justify-content:center; font-size:17px; font-weight:800; flex-shrink:0; }
  .adminAvatar.small { width:32px; height:32px; border-radius:10px; font-size:13px; }
  .adminName { font-size: 15px; font-weight: 800; color:var(--t1); }
  .adminRole { font-size: 11px; color:var(--accent-soft); font-weight:700; display:flex; align-items:center; gap:4px; margin-top:2px; }
  .iconBtn { background:var(--card-2); border:none; color:var(--t2b); width:32px; height:32px; border-radius:10px; display:flex; align-items:center; justify-content:center; cursor:pointer; }
  .levelProgressWrap { display:flex; flex-direction:column; gap:5px; }
  .adminProfileRow { display:flex; align-items:center; gap:10px; padding:9px 4px; border-bottom:1px solid var(--border); }
  .adminProfileRow:last-child { border-bottom:none; }

  .statsGrid { display:grid; grid-template-columns: repeat(3,1fr); gap:8px; }
  .statBox { background:var(--card); border:1px solid var(--border); border-radius:14px; padding:12px 6px; display:flex; flex-direction:column; align-items:center; gap:4px; }
  .statVal { font-size:15px; font-weight:800; color:var(--t1); }
  .statLbl { font-size:9.5px; color:var(--t4); font-weight:600; text-align:center; }

  .achieveRow { display:flex; gap:8px; flex-wrap:wrap; }
  .achieveChip { background:var(--card-2); color:var(--accent-soft); font-size:11px; font-weight:700; padding:7px 11px; border-radius:999px; }

  .modalOverlay { position:fixed; inset:0; background:var(--overlay); display:flex; align-items:center; justify-content:center; z-index:50; padding: 20px; }
  .modalCard { background:var(--card); border:1px solid var(--border-accent); border-radius:18px; padding:18px; width:100%; max-width:340px; display:flex; flex-direction:column; gap:12px; }
  .modalHead { display:flex; align-items:center; gap:10px; }
  .modalTitle { flex:1; font-size:15px; font-weight:800; color:var(--t1); }
  .modalBody { font-size:12.5px; color:var(--t3); line-height:1.5; font-weight:500; }

  .featureWrap { display:flex; flex-direction:column; gap:14px; }
  .featureHead { display:flex; align-items:center; gap:10px; }
  .featureHeadTitle { font-size:16px; font-weight:800; color:var(--t1); }

  .bigPlayBtn { width:64px; height:64px; border-radius:999px; border:none; background:var(--accent); color:#fff; display:flex; align-items:center; justify-content:center; cursor:pointer; box-shadow: 0 0 0 8px rgba(124,92,252,0.14); }
  .revealBox { text-align:center; }
  .revealFi { font-size:18px; font-weight:800; color:var(--t1); }
  .revealEn { font-size:12px; color:var(--t3); font-weight:600; margin-top:2px; }

  .storyLine { padding:9px 4px; border-radius:10px; cursor:pointer; border-bottom: 1px solid var(--border); }
  .storyLine:last-child { border-bottom: none; }
  .storyLine:hover { background:var(--hover); }
  .storyFi { font-size:13px; font-weight:700; color:var(--t2); display:flex; align-items:center; gap:7px; }
  .storyFi.noIcon { display:block; }
  .storyEn { font-size:11.5px; color:var(--t3); font-weight:500; margin-top:4px; margin-left:19px; }
  .miniSpeak { width:20px; height:20px; border-radius:999px; background:var(--card-2); color:var(--accent-soft); border:none; display:flex; align-items:center; justify-content:center; cursor:pointer; flex-shrink:0; }

  .listenCard { display:flex; gap:10px; align-items:flex-start; background:var(--card); border:1px solid var(--border); border-radius:14px; padding:12px; }
  .listenBtns { display:flex; flex-direction:column; gap:6px; }
  .roundBtn { width:32px; height:32px; border-radius:999px; background:var(--accent); color:#fff; border:none; display:flex; align-items:center; justify-content:center; cursor:pointer; font-size:9px; font-weight:800; }
  .roundBtn.slow { background:var(--card-2); color:var(--accent-soft); }
  .roundBtn.small { width:26px; height:26px; background:var(--card-2); color:var(--accent-soft); flex-shrink:0; }
  .listenBody { flex:1; padding-top:4px; }
  .revealLink { background:none; border:none; color:var(--accent-soft); font-size:12px; font-weight:700; cursor:pointer; padding:0; }

  .writeInput { width:100%; padding:13px 14px; border-radius:12px; border:1.5px solid var(--border-input); background:var(--card); color:var(--t1); font-size:14px; font-weight:700; }
  .writeInput:focus { outline:none; border-color:var(--accent); }
  .writeInput.ok { border-color:var(--success); background: rgba(34,197,94,0.1); }
  .writeInput.bad { border-color:var(--danger); background: rgba(239,68,68,0.08); }
  .tryAgainHint.good { color:var(--success-soft); }

  .searchInput { width:100%; padding:11px 14px; border-radius:12px; border:1.5px solid var(--border-input); background:var(--card); color:var(--t1); font-size:13px; font-weight:600; }
  .searchInput:focus { outline:none; border-color:var(--accent); }
  .chipRow { display:flex; gap:7px; flex-wrap:wrap; }
  .chip { padding:6px 12px; border-radius:999px; background:var(--card); border:1px solid var(--border); color:var(--t3); font-size:11px; font-weight:700; cursor:pointer; }
  .chip.active { background:var(--accent); border-color:var(--accent); color:#fff; }
  .vocabRow { display:flex; align-items:center; gap:10px; background:var(--sunken); border:1px solid var(--border-soft); border-radius:12px; padding:10px 12px; }
  .heartBtn { background:none; border:none; cursor:pointer; display:flex; align-items:center; justify-content:center; flex-shrink:0; }

  .chatScreen { display:flex; flex-direction:column; height: 100%; gap:10px; }
  .chatList { flex:1; overflow-y:auto; display:flex; flex-direction:column; gap:2px; padding-bottom:4px; }
  .chatBubble.typing { display:flex; align-items:center; gap:6px; }
  .chatInputRow { display:flex; gap:8px; align-items:center; }
  .chatInput { flex:1; padding:11px 14px; border-radius:999px; border:1.5px solid var(--border-input); background:var(--card); color:var(--t1); font-size:13px; font-weight:600; }
  .chatInput:focus { outline:none; border-color:var(--accent); }
  .sendBtn { width:38px; height:38px; border-radius:999px; background:var(--accent); color:#fff; border:none; display:flex; align-items:center; justify-content:center; cursor:pointer; flex-shrink:0; }
  .sendBtn:disabled { opacity:0.5; }

  .cameraDrop { width:100%; height:160px; border-radius:16px; border:1.5px dashed var(--border-strong); background:var(--card); color:var(--accent-soft); display:flex; flex-direction:column; align-items:center; justify-content:center; gap:8px; cursor:pointer; font-size:12.5px; font-weight:700; }
  .cameraPreview { width:100%; border-radius:16px; max-height:220px; object-fit:cover; }
  .camBtnRow { display:flex; gap:8px; }
  .secondaryBtn { padding:12px 14px; border-radius:12px; border:1px solid var(--border-input); background:var(--card); color:var(--t2b); font-weight:700; font-size:12px; cursor:pointer; display:flex; align-items:center; gap:6px; }

  .spin { animation: spin 0.8s linear infinite; }
  @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

  .scenarioCard { position: relative; }
  .scenarioLevel { position:absolute; top:8px; right:8px; font-size:8.5px; font-weight:800; color:var(--accent-soft); background:var(--card-2); padding:2px 6px; border-radius:999px; }
  .turnBadge { display:inline-block; margin-top:6px; font-size:10px; font-weight:800; color:var(--accent-soft); background:var(--card-2); padding:3px 10px; border-radius:999px; }
  .roleplayChat .chatList { max-height: 300px; overflow-y: auto; }

  .micIconBtn { width:38px; height:38px; border-radius:999px; border:none; background:var(--card-2); color:var(--accent-soft); display:flex; align-items:center; justify-content:center; cursor:pointer; flex-shrink:0; }
  .micIconBtn.active { background:var(--danger); color:#fff; animation: micPulse 1.2s infinite; }
  @keyframes micPulse { 0% { box-shadow:0 0 0 0 rgba(239,68,68,0.45); } 70% { box-shadow:0 0 0 9px rgba(239,68,68,0); } 100% { box-shadow:0 0 0 0 rgba(239,68,68,0); } }

  .micBtn.small { width:48px; height:48px; box-shadow: 0 0 0 5px rgba(124,92,252,0.14); }
  .micBtn.small.active { animation: micPulse 1.2s infinite; }

  .pronCard { align-items: center; display: flex; flex-direction: column; gap: 10px; }
  .pronTop { width:100%; display:flex; align-items:center; justify-content:space-between; }
  .pronTarget { width:100%; display:flex; align-items:center; gap:10px; background:var(--sunken); border:1px solid var(--border-soft); border-radius:12px; padding:10px 12px; }
  .pronResult { width:100%; text-align:center; border-radius:12px; padding:10px; }
  .pronResult.great { background: rgba(34,197,94,0.12); }
  .pronResult.close { background: rgba(251,191,36,0.12); }
  .pronResult.retry { background: rgba(239,68,68,0.1); }
  .pronResultTitle { font-size:12.5px; font-weight:800; color:var(--t1); }
  .pronResultHeard { font-size:11px; color:var(--t4); font-weight:600; margin-top:3px; }

  .quizChip { display:flex; align-items:center; gap:4px; }
  .masteredCheck { color: var(--success); flex-shrink: 0; }
  .cellCheck { color: var(--success); margin-left: 3px; vertical-align: -1px; }

  .conjugationTable { display:flex; flex-direction:column; gap:5px; }
  .conjRow { display:flex; align-items:center; gap:8px; background:var(--sunken); border:1px solid var(--border-soft); border-radius:9px; padding:8px 10px; cursor:pointer; color:var(--accent-soft); }
  .conjPronoun { width:70px; flex-shrink:0; display:flex; flex-direction:column; text-align:left; color:var(--t3); font-weight:700; font-size:11.5px; }
  .conjPronounEn { font-size:9px; color:var(--t4); font-weight:600; }
  .conjForm { flex:1; text-align:left; color:var(--t1); font-weight:800; font-size:13px; }

  .bottomNav { display:flex; border-top:1px solid var(--border-soft); padding: 8px 6px; background:var(--nav-bg); }
  .navBtn { flex:1; background:none; border:none; display:flex; flex-direction:column; align-items:center; gap:3px; padding:6px 2px; color:var(--t5); cursor:pointer; font-size:9.5px; font-weight:700; }
  .navBtn.active { color:var(--accent-soft); }

  .body::-webkit-scrollbar { width: 4px; }
  .body::-webkit-scrollbar-thumb { background:var(--track); border-radius:4px; }

  .toast {
    position: absolute; left: 50%; bottom: 80px; transform: translateX(-50%);
    background: var(--card-2); color: var(--t1); border: 1px solid var(--accent);
    padding: 10px 18px; border-radius: 999px; font-size: 12px; font-weight: 800;
    box-shadow: 0 10px 30px rgba(0,0,0,0.35); z-index: 70; white-space: nowrap;
    animation: toastIn 0.2s ease;
  }
  @keyframes toastIn { from { opacity:0; transform: translate(-50%, 8px); } to { opacity:1; transform: translate(-50%, 0); } }

  .settingsRow { display:flex; align-items:center; justify-content:space-between; gap:10px; padding:12px 4px; border-bottom:1px solid var(--border); }
  .settingsRow:last-child { border-bottom:none; }
  .settingsRowLeft { display:flex; align-items:center; gap:10px; }
  .settingsIcon { width:30px; height:30px; border-radius:9px; background:var(--card-2); color:var(--accent-soft); display:flex; align-items:center; justify-content:center; flex-shrink:0; }
  .settingsLabel { font-size:13px; font-weight:700; color:var(--t1); }
  .settingsSub { font-size:10.5px; color:var(--t4); font-weight:600; margin-top:1px; }

  .switch { width:42px; height:24px; border-radius:999px; background:var(--border); border:none; position:relative; cursor:pointer; flex-shrink:0; transition: background 0.15s ease; }
  .switch.on { background: var(--accent); }
  .switch .knob { position:absolute; top:3px; left:3px; width:18px; height:18px; border-radius:999px; background:#fff; transition: transform 0.15s ease; box-shadow: 0 1px 3px rgba(0,0,0,0.3); }
  .switch.on .knob { transform: translateX(18px); }

  .segRow { display:flex; gap:6px; background:var(--sunken); border:1px solid var(--border); border-radius:12px; padding:4px; }
  .segBtn { flex:1; display:flex; align-items:center; justify-content:center; gap:6px; padding:8px 6px; border-radius:9px; border:none; background:transparent; color:var(--t4); font-size:12px; font-weight:700; cursor:pointer; }
  .segBtn.active { background:var(--accent); color:#fff; }

  .goalRow { display:flex; gap:8px; flex-wrap:wrap; }
  .goalChip { padding:8px 14px; border-radius:999px; background:var(--sunken); border:1.5px solid var(--border); color:var(--t3); font-size:12px; font-weight:700; cursor:pointer; }
  .goalChip.active { background:var(--accent); border-color:var(--accent); color:#fff; }

  .nameEditRow { display:flex; gap:8px; }
  .nameInput { flex:1; padding:10px 12px; border-radius:10px; border:1.5px solid var(--border-input); background:var(--sunken); color:var(--t1); font-size:13px; font-weight:700; }
  .nameInput:focus { outline:none; border-color:var(--accent); }
  .saveNameBtn { padding:0 14px; border-radius:10px; border:none; background:var(--accent); color:#fff; font-weight:800; font-size:12px; cursor:pointer; }

  .savedWordsEmpty { font-size:12px; color:var(--t4); font-weight:600; text-align:center; padding:14px 0; display:flex; align-items:center; justify-content:center; gap:6px; }

  .loginLoading { flex:1; display:flex; align-items:center; justify-content:center; color:var(--accent-soft); }
  .loginScreen { flex:1; display:flex; flex-direction:column; align-items:center; padding:40px 22px; gap:8px; overflow-y:auto; }
  .loginLogo { margin-bottom:6px; }
  .loginTitle { font-size:22px; font-weight:800; color:var(--t1); letter-spacing:-0.02em; }
  .loginSub { font-size:12px; color:var(--t4); font-weight:600; text-align:center; margin-bottom:20px; }
  .profileList { width:100%; display:flex; flex-direction:column; gap:8px; margin-bottom:12px; }
  .profileRow { width:100%; display:flex; align-items:center; gap:10px; background:var(--card); border:1px solid var(--border); border-radius:14px; padding:11px 12px; cursor:pointer; color:var(--t1); }
  .profileRow:hover { border-color:var(--accent); }
  .profileRowBody { flex:1; text-align:left; }
  .profileRowName { font-size:13px; font-weight:800; }
  .profileRowRole { font-size:10.5px; color:var(--t4); font-weight:700; margin-top:1px; }
  .loginForm { width:100%; display:flex; flex-direction:column; gap:10px; }
  .loginNote { font-size:10px; color:var(--t5); font-weight:600; text-align:center; margin-top:6px; line-height:1.5; }

  .noteTextarea { width:100%; padding:11px 12px; border-radius:10px; border:1.5px solid var(--border-input); background:var(--sunken); color:var(--t1); font-size:12.5px; font-weight:500; font-family:inherit; resize:vertical; }
  .noteTextarea:focus { outline:none; border-color:var(--accent); }
  .noteCard { background:var(--card); border:1px solid var(--border); border-radius:13px; padding:12px; display:flex; flex-direction:column; gap:6px; }
  .noteCardTop { display:flex; align-items:center; justify-content:space-between; gap:8px; }
  .noteDate { font-size:10px; color:var(--t5); font-weight:700; }
  .noteText { font-size:12.5px; color:var(--t2); font-weight:500; line-height:1.5; }
  .noteActions { display:flex; gap:8px; margin-top:2px; }
  .noteActionBtn { display:flex; align-items:center; gap:4px; background:var(--card-2); border:none; color:var(--accent-soft); font-size:10.5px; font-weight:700; padding:5px 10px; border-radius:8px; cursor:pointer; }
  .noteActionBtn.danger { color:var(--danger-soft); }
`;
