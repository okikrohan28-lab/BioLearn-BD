/**
 * Content Language Utility for BioLearn BD
 * Provides Bangla & English content toggling for educational content,
 * exercises, questions, answers, and weekly challenges.
 */

const STORAGE_KEY = 'biolearn_content_lang';

export const getContentLanguage = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) || 'en';
  } catch (e) {
    return 'en';
  }
};

export const setContentLanguage = (lang) => {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch (e) {}
};

/**
 * Splits strings like "Cell Wall & Plasma Membrane (কোষ প্রাচীর ও প্লাজমা মেমব্রেন)"
 * into English and Bangla parts.
 */
export const splitBilingualTitle = (text = '', lang = 'en') => {
  if (!text || typeof text !== 'string') return text || '';

  // Matches "English Title (বাংলা শিরোনাম)"
  const match = text.match(/^(.*?)\s*\(([\u0980-\u09FF\s,.'"-]+)\)$/);
  if (match) {
    const en = match[1].trim();
    const bn = match[2].trim();
    return lang === 'bn' ? bn : en;
  }

  // If already only Bangla
  const isBangla = /[\u0980-\u09FF]/.test(text);
  if (lang === 'bn') {
    return text;
  }
  return text;
};

// Common biology term dictionary for content translation
const BIOLOGY_DICTIONARY = {
  // Common phrases
  'Cell and Its Structure': 'কোষ ও এর গঠন',
  'Cell Division': 'কোষ বিভাজন',
  'Animal Diversity and Classification': 'প্রাণীর বিভিন্নতা ও শ্রেণিবিন্যাস',
  'Major Phyla of Non-Chordates': 'নন-কর্ডাটার প্রধান পর্বসমূহ',
  'Phylum Chordata': 'কর্ডাটা পর্ব',
  'Cell Wall & Plasma Membrane': 'কোষ প্রাচীর ও প্লাজমা মেমব্রেন',
  'Nucleus and Chromosomes': 'নিউক্লিয়াস ও ক্রোমোজোম',
  'Stages of Mitosis': 'মাইটোসিস বিভাজনের পর্যায়সমূহ',

  // Subtopics
  'Cell Wall Structure & Composition': 'কোষ প্রাচীরের গঠন ও উপাদান',
  'Fluid Mosaic Model of Plasma Membrane': 'প্লাজমা মেমব্রেনের ফ্লুইড মোজাইক মডেল',
  'Phospholipid Bilayer & Membrane Proteins': 'ফসফোলিপিড বাইলেয়ার ও মেমব্রেন প্রোটিন',
  'Cell Membrane Permeability & Transport': 'কোষ ঝিল্লির ভেদ্যতা ও পরিবহন',
  'Chemical Composition of Primary & Secondary Wall': 'প্রাথমিক ও গৌণ প্রাচীরের রাসায়নিক গঠন',
  'Nuclear Membrane & Nucleoplasm': 'নিউক্লিয়ার মেমব্রেন ও নিউক্লিওপ্লাজম',
  'Chromatin Reticulum & Nucleolus': 'ক্রোমাটিন জালিকা ও নিউক্লিওলাস',
  'Prophase & Prometaphase': 'প্রোফেজ ও প্রো-মেটাফেজ',
  'Metaphase & Anaphase': 'মেটাফেজ ও অ্যানাফেজ',
  'Telophase & Cytokinesis': 'টেলোফেজ ও সাইটোকাইনেসিস',

  // Exercises & Instructions
  'Test Yourself With Exercises': 'অনুশীলনী প্রশ্নাবলী',
  'Practice Exercises': 'অনুশীলনী প্রশ্ন',
  'Topic Exercises': 'বিষয়ভিত্তিক অনুশীলনী',
  'Chapter Exercises': 'অধ্যায়ভিত্তিক অনুশীলনী',
  'MCQ Practice': 'বহুনির্বাচনি প্রশ্ন (MCQ)',
  'Short Questions': 'সংক্ষিপ্ত ও জ্ঞানমূলক প্রশ্ন',
  'Check Answer': 'উত্তর যাচাই করুন',
  'Evaluating...': 'মূল্যায়ন করা হচ্ছে...',
  'Retry Exercise': 'পুনরায় চেষ্টা করুন',
  'Explanation': 'ব্যাখ্যা',
  'Correct': 'সঠিক',
  'Incorrect': 'ভুল',
  'Score': 'প্রাপ্ত নম্বর',
  'Marks': 'নম্বর',
  'Option': 'অপশন',
  'Login Required': 'লগ ইন আবশ্যক',
  'Unlock with Premium': 'প্রিমিয়াম আনলক করুন',
};

export const translateText = (text, lang = 'en') => {
  if (!text || typeof text !== 'string') return text || '';
  if (lang === 'en') {
    // Return English component if formatted like "En (Bn)"
    return splitBilingualTitle(text, 'en');
  }

  // If lang is 'bn':
  // 1. Check title split
  const splitBn = splitBilingualTitle(text, 'bn');
  if (splitBn !== text && /[\u0980-\u09FF]/.test(splitBn)) {
    return splitBn;
  }

  // 2. Check dictionary
  const trimmed = text.trim();
  if (BIOLOGY_DICTIONARY[trimmed]) {
    return BIOLOGY_DICTIONARY[trimmed];
  }

  return text;
};

// Curriculum content translations for standard topics
const TOPIC_CONTENT_BN = {
  // Topic 1.1: Cell Wall & Plasma Membrane
  'Cell Wall & Plasma Membrane': {
    title: 'কোষ প্রাচীর ও প্লাজমা মেমব্রেন',
    overview:
      'উদ্ভিদকোষের অনন্য বৈশিষ্ট্য হলো মৃত ও দৃঢ় কোষ প্রাচীর যা প্রোটোপ্লাজমকে রক্ষা করে। প্লাজমামেমব্রেন বা কোষঝিল্লি হলো একটি সজীব, বৈষম্যভেদ্য দ্বি-স্তরীয় লিপিড-প্রোটিন ঝিল্লি যা কোষাভ্যন্তরীণ পরিবেশের ভারসাম্য রক্ষা করে।',
    subtopics: [
      {
        id: 'sub-1',
        title: 'কোষ প্রাচীরের গঠন ও রাসায়নিক উপাদান',
        description: 'মধ্যপর্দা (Middle lamella), প্রাথমিক প্রাচীর এবং গৌণ প্রাচীর নিয়ে কোষ প্রাচীর গঠিত। প্রধান উপাদান সেলুলোজ, হেমিসেলুলোজ ও পেকটিন।',
        mcqs: [
          {
            q: 'উদ্ভিদ কোষ প্রাচীরের প্রধান রাসায়নিক উপাদান কোনটি?',
            opts: ['সেলুলোজ', 'কাইটিন', 'পেপটিডোগ্লাইকান', 'গ্লাইকোজেন'],
            ans: 'A',
            exp: 'উদ্ভিদ কোষ প্রাচীরের মূল গাঠনিক একক হলো সেলুলোজ যা গ্লুকোজের একটি পলিস্যাকারাইড।'
          },
          {
            q: 'মধ্যপর্দায় কোন অ্যাসিডের পরিমাণ বেশি থাকে?',
            opts: ['পেকটিক অ্যাসিড', 'অ্যাসকরবিক অ্যাসিড', 'সাইট্রিক অ্যাসিড', 'ম্যালিক অ্যাসিড'],
            ans: 'A',
            exp: 'মধ্যপর্দা প্রধানত পেকটিক অ্যাসিড দিয়ে গঠিত যা পাশাপাশি দুটি কোষকে সংযুক্ত রাখে।'
          }
        ],
        shortQuestions: [
          {
            q: 'কোষ প্রাচীর কী?',
            a: 'উদ্ভিদকোষের প্রোটোপ্লাস্টের বাইরে অবস্থিত সেলুলোজ নির্মিত নির্জীব, স্থিতিস্থাপক ও দৃঢ় আবরণীকে কোষ প্রাচীর বলে।'
          },
          {
            q: 'পিট পেয়ার (Pit Pair) বলতে কী বোঝায়?',
            a: 'দুটি পাশাপাশি কোষ প্রাচীরের বিপরীত দিকে অবস্থিত মুখোমুখি কুপ দুটিকে একত্রে পিট পেয়ার বলে।'
          }
        ]
      },
      {
        id: 'sub-2',
        title: 'ফ্লুইড মোজাইক মডেল (Fluid Mosaic Model)',
        description: '১৯৭২ সালে বিজ্ঞানী সিঙ্গার ও নিকলসন প্লাজমামেমব্রেনের সর্বাধিক গ্রহণযোগ্য ফ্লুইড মোজাইক মডেল প্রস্তাব করেন।',
        mcqs: [
          {
            q: 'প্লাজমা মেমব্রেনের ফ্লুইড মোজাইক মডেল কত সালে প্রস্তাবিত হয়?',
            opts: ['১৯৭২', '১৯৩৫', '১৯৫৯', '১৯৮৫'],
            ans: 'A',
            exp: '১৯৭২ সালে বিজ্ঞানী এস. জে. সিঙ্গার এবং জি. এল. নিকলসন এই মডেল উপস্থাপন করেন।'
          },
          {
            q: 'ফ্লুইড মোজাইক মডেল অনুযায়ী ফসফোলিপিডের কোন অংশটি জলগ্রাহী (Hydrophilic)?',
            opts: ['পোলার হেড (Head)', 'নন-পোলার টেইল (Tail)', 'ফ্যাটি অ্যাসিড শৃঙ্খল', 'কোলেস্টেরল স্তর'],
            ans: 'A',
            exp: 'ফসফোলিপিড অণুর পোলার গ্লিসারল ও ফসফেট মাথা জলগ্রাহী এবং বহিঃস্থ ও অন্তঃস্থ তলে অবস্থান করে।'
          }
        ],
        shortQuestions: [
          {
            q: 'ফ্লুইড মোজাইক মডেলকে কেন এমন নামকরণ করা হয়েছে?',
            a: 'দ্বি-স্তরীয় ফসফোলিপিড সমুদ্রের তরল ঢেউয়ের মতো এবং এতে ভাসমান প্রোটিনগুলো মোজাইকের মতো দেখায় বলে একে ফ্লুইড মোজাইক মডেল বলা হয়।'
          },
          {
            q: 'প্লাজমালেমার প্রধান কাজ কী?',
            a: 'কোষঝিল্লি একটি বৈষম্যভেদ্য ঝিল্লি হিসেবে কাজ করে এবং কোষের ভেতরের সজীব অংশকে রক্ষা করে ও পদার্থের চলাচল নিয়ন্ত্রণ করে।'
          }
        ]
      }
    ],
    topicExercises: {
      mcqs: [
        {
          q: 'প্লাজমামেমব্রেনের সর্বজনস্বীকৃত ফ্লুইড মোজাইক মডেল কে প্রস্তাব করেন?',
          opts: ['সিঙ্গার ও নিকলসন', 'ড্যানিয়েলি ও ডেভসন', 'রবার্টসন', 'ওয়াটসন ও ক্রিক'],
          ans: 'A',
          exp: '১৯৭২ সালে এস. জে. সিঙ্গার এবং জি. এল. নিকলসন প্লাজমামেমব্রেনের ফ্লুইড মোজাইক মডেল প্রস্তাব করেন।'
        },
        {
          q: 'প্লাজমা মেমব্রেনের ফসফোলিপিড বাইলেয়ারে ফ্যাটি অ্যাসিডের পুচ্ছ কোন প্রকৃতির?',
          opts: ['হাইড্রোফোবিক (জলবিকর্ষী)', 'হাইড্রোফিলিক (জলগ্রাহী)', 'বিদ্যুৎ পরিবাহী', 'আম্লিক'],
          ans: 'A',
          exp: 'ফ্যাটি অ্যাসিডের পুচ্ছ নন-পোলার ও পানি-বিকর্ষী (হাইড্রোফোবিক) যা ভেতরের দিকে মুখ করে থাকে।'
        },
        {
          q: 'কোষ প্রাচীরের প্রাথমিক স্তরে সেলুলোজের মাইক্রোফাইব্রিলগুলোর বিন্যাস কেমন থাকে?',
          opts: ['জালিকাকার বা এলোমেলো', 'সমান্তরাল', 'বৃত্তাকার', 'লম্বালম্বি'],
          ans: 'A',
          exp: 'প্রাথমিক প্রাচীরে সেলুলোজ অণুগুলো জালিকাকারে আলগাভাবে বিন্যস্ত থাকে।'
        }
      ],
      shortQuestions: [
        {
          q: 'প্লাজমোডেজমাটা (Plasmodesmata) কী?',
          a: 'পাশাপাশি দুটি উদ্ভিদ কোষ প্রাচীরের সূক্ষ্ম ছিদ্রপথের মাধ্যমে যে সাইটোপ্লাজমীয় সংযোগ স্থাপিত হয় তাকে প্লাজমোডেজমাটা বলে।'
        },
        {
          q: 'কোষঝিল্লির একক পর্দা তত্ত্ব (Unit Membrane Theory) কে দেন?',
          a: '১৯৫৯ সালে বিজ্ঞানী রবার্টসন (J.D. Robertson) কোষঝিল্লির ইউনিট মেমব্রেন হাইপোথিসিস প্রদান করেন।'
        }
      ]
    }
  },

  // Topic 1.2: Nucleus and Chromosomes
  'Nucleus and Chromosomes': {
    title: 'নিউক্লিয়াস ও ক্রোমোজোম',
    overview:
      'নিউক্লিয়াস হলো ইউক্যারিওটিক কোষের প্রাণকেন্দ্র যা বংশগতির ধারক ও সমস্ত জৈবনিক কার্যক্রম নিয়ন্ত্রণকারী প্রধান অঙ্গাণু।',
    subtopics: [
      {
        id: 'sub-2-1',
        title: 'নিউক্লিয়াসের গাঠনিক অংশসমূহ',
        description: 'নিউক্লিয়ার ঝিল্লি, নিউক্লিওপ্লাজম, নিউক্লিওলাস এবং ক্রোমাটিন তন্তু নিয়ে একটি আদর্শ নিউক্লিয়াস গঠিত।',
        mcqs: [
          {
            q: 'নিউক্লিয়াসের সবচেয়ে ঘন ও গোলাকার অংশটির নাম কী?',
            opts: ['নিউক্লিওলাস', 'নিউক্লিওপ্লাজম', 'সেন্ট্রোসোম', 'ক্রোমোজোম'],
            ans: 'A',
            exp: 'নিউক্লিওলাস হলো নিউক্লিয়াসের ভেতর অবস্থিত ঘন ও গোলাকার অংশ যা রাইবোজোম সংশ্লেষে যুক্ত।'
          }
        ],
        shortQuestions: [
          {
            q: 'নিউক্লিয়াস কে আবিষ্কার করেন?',
            a: '১৮৩১ সালে বিজ্ঞানী রবার্ট ব্রাউন অর্কিড পাতার কোষে প্রথম নিউক্লিয়াস প্রত্যক্ষ করেন ও নামকরণ করেন।'
          }
        ]
      }
    ],
    topicExercises: {
      mcqs: [
        {
          q: 'ক্রোমোজোমের যে স্থানে সেন্ট্রোমিয়ার অবস্থিত তাকে কী বলে?',
          opts: ['মুখ্য কুঞ্চন (Primary constriction)', 'গৌণ কুঞ্চন', 'স্যাটেলাইট', 'টেলোমিয়ার'],
          ans: 'A',
          exp: 'ক্রোমোজোমের সেন্ট্রোমিয়ারযুক্ত খাঁজটিকে প্রাথমিক কুঞ্চন বা মুখ্য কুঞ্চন বলা হয়।'
        }
      ],
      shortQuestions: [
        {
          q: 'হিস্টোন প্রোটিন কী?',
          a: 'ক্রোমোজোমের মূল ক্ষারীয় প্রোটিন হলো হিস্টোন, যা ডিএনএর সাথে যুক্ত হয়ে নিউক্লিওসোম গঠন করে।'
        }
      ]
    }
  }
};

/**
 * Returns translated topic content if available
 */
export const getTopicContentTranslation = (topicTitle = '', lang = 'en') => {
  if (!topicTitle) return null;
  const cleanTitle = splitBilingualTitle(topicTitle, 'en');
  if (!cleanTitle || !cleanTitle.trim()) return null;

  // Search in curated dictionary
  for (const [key, val] of Object.entries(TOPIC_CONTENT_BN)) {
    if (cleanTitle.toLowerCase().includes(key.toLowerCase()) || key.toLowerCase().includes(cleanTitle.toLowerCase())) {
      return lang === 'bn' ? val : null;
    }
  }
  return null;
};

/**
 * Converts option letters between English and Bangla
 */
export const formatOptionLabel = (label = '', lang = 'en') => {
  if (lang !== 'bn') return label;
  const map = { A: 'ক', B: 'খ', C: 'গ', D: 'ঘ', 1: '১', 2: '২', 3: '৩', 4: '৪' };
  return map[label.toUpperCase()] || label;
};

/**
 * Bangla numbers converter
 */
export const toBanglaNumber = (num) => {
  if (num === null || num === undefined) return '';
  const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(num).replace(/[0-9]/g, (d) => bnDigits[Number(d)]);
};
