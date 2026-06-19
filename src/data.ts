import type { Scripture, Shloka } from './types';

export const SCRIPTURES: Scripture[] = [
  {
    id: 'bg',
    name: 'Bhagavad Gītā',
    shortName: 'Gita',
    description: '700 verses spoken by Śrī Kṛṣṇa to Arjuna on the battlefield of Kurukṣetra.'
  },
  {
    id: 'sb',
    name: 'Śrīmad Bhāgavatam',
    shortName: 'Bhāgavatam',
    description: 'The "ripened fruit of the tree of Vedic literature", in 12 cantos.'
  },
  {
    id: 'cc',
    name: 'Caitanya Caritāmṛta',
    shortName: 'Caitanya C.',
    description: 'The life and teachings of Śrī Caitanya Mahāprabhu, by Kṛṣṇadāsa Kavirāja.'
  },
  {
    id: 'others',
    name: 'Others',
    shortName: 'Others',
    description: 'Your own verses from any scripture — added manually with optional meaning, purport and title.'
  }
];

/**
 * Seed dataset. Sanskrit text is from public-domain critical editions of the
 * verses; translations here are brief paraphrases written for this app and are
 * NOT copied from any copyrighted edition (e.g. BBT / vedabase.io).
 *
 * To extend: add more entries here, or load from /public/shlokas/*.json.
 */
export const SHLOKAS: Shloka[] = [
  // ------------------- Bhagavad Gītā -------------------
  {
    id: 'bg.2.13',
    scripture: 'bg',
    ref: 'BG 2.13',
    chapter: 2,
    verse: 13,
    sanskrit:
      'देहिनोऽस्मिन्यथा देहे कौमारं यौवनं जरा।\nतथा देहान्तरप्राप्तिर्धीरस्तत्र न मुह्यति॥',
    transliteration:
      'dehino ’smin yathā dehe\nkaumāraṁ yauvanaṁ jarā\ntathā dehāntara-prāptir\ndhīras tatra na muhyati',
    translation:
      'As the embodied soul passes through childhood, youth and old age in this body, so it passes into another body at death; the wise are not bewildered by this.'
  },
  {
    id: 'bg.2.20',
    scripture: 'bg',
    ref: 'BG 2.20',
    chapter: 2,
    verse: 20,
    sanskrit:
      'न जायते म्रियते वा कदाचि\nन्नायं भूत्वा भविता वा न भूयः।\nअजो नित्यः शाश्वतोऽयं पुराणो\nन हन्यते हन्यमाने शरीरे॥',
    transliteration:
      'na jāyate mriyate vā kadācin\nnāyaṁ bhūtvā bhavitā vā na bhūyaḥ\najo nityaḥ śāśvato ’yaṁ purāṇo\nna hanyate hanyamāne śarīre',
    translation:
      'The soul is never born and never dies; it has not come into being and will not cease to be. Unborn, eternal, ever-existing and primeval, it is not slain when the body is slain.'
  },
  {
    id: 'bg.2.47',
    scripture: 'bg',
    ref: 'BG 2.47',
    chapter: 2,
    verse: 47,
    sanskrit:
      'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।\nमा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि॥',
    transliteration:
      'karmaṇy evādhikāras te\nmā phaleṣu kadācana\nmā karma-phala-hetur bhūr\nmā te saṅgo ’stv akarmaṇi',
    translation:
      'You have a right to perform your prescribed duty, but not to the fruits of action. Never consider yourself the cause of the results, and never be attached to inaction.'
  },
  {
    id: 'bg.4.7',
    scripture: 'bg',
    ref: 'BG 4.7',
    chapter: 4,
    verse: 7,
    sanskrit:
      'यदा यदा हि धर्मस्य ग्लानिर्भवति भारत।\nअभ्युत्थानमधर्मस्य तदात्मानं सृजाम्यहम्॥',
    transliteration:
      'yadā yadā hi dharmasya\nglānir bhavati bhārata\nabhyutthānam adharmasya\ntadātmānaṁ sṛjāmy aham',
    translation:
      'Whenever and wherever there is a decline in dharma, O descendant of Bharata, and a rise of adharma, at that time I manifest Myself.'
  },
  {
    id: 'bg.4.8',
    scripture: 'bg',
    ref: 'BG 4.8',
    chapter: 4,
    verse: 8,
    sanskrit:
      'परित्राणाय साधूनां विनाशाय च दुष्कृताम्।\nधर्मसंस्थापनार्थाय सम्भवामि युगे युगे॥',
    transliteration:
      'paritrāṇāya sādhūnāṁ\nvināśāya ca duṣkṛtām\ndharma-saṁsthāpanārthāya\nsambhavāmi yuge yuge',
    translation:
      'To deliver the pious, to annihilate the wicked, and to re-establish dharma, I appear age after age.'
  },
  {
    id: 'bg.7.7',
    scripture: 'bg',
    ref: 'BG 7.7',
    chapter: 7,
    verse: 7,
    sanskrit:
      'मत्तः परतरं नान्यत्किञ्चिदस्ति धनञ्जय।\nमयि सर्वमिदं प्रोतं सूत्रे मणिगणा इव॥',
    transliteration:
      'mattaḥ parataraṁ nānyat\nkiñcid asti dhanañjaya\nmayi sarvam idaṁ protaṁ\nsūtre maṇi-gaṇā iva',
    translation:
      'O Dhanañjaya, there is nothing higher than Me. All this is strung upon Me as pearls upon a thread.'
  },
  {
    id: 'bg.9.22',
    scripture: 'bg',
    ref: 'BG 9.22',
    chapter: 9,
    verse: 22,
    sanskrit:
      'अनन्याश्चिन्तयन्तो मां ये जनाः पर्युपासते।\nतेषां नित्याभियुक्तानां योगक्षेमं वहाम्यहम्॥',
    transliteration:
      'ananyāś cintayanto māṁ\nye janāḥ paryupāsate\nteṣāṁ nityābhiyuktānāṁ\nyoga-kṣemaṁ vahāmy aham',
    translation:
      'Those who worship Me with undivided devotion, meditating on Me alone — to them, ever steadfast, I bring what they lack and preserve what they have.'
  },
  {
    id: 'bg.18.66',
    scripture: 'bg',
    ref: 'BG 18.66',
    chapter: 18,
    verse: 66,
    sanskrit:
      'सर्वधर्मान्परित्यज्य मामेकं शरणं व्रज।\nअहं त्वां सर्वपापेभ्यो मोक्षयिष्यामि मा शुचः॥',
    transliteration:
      'sarva-dharmān parityajya\nmām ekaṁ śaraṇaṁ vraja\nahaṁ tvāṁ sarva-pāpebhyo\nmokṣayiṣyāmi mā śucaḥ',
    translation:
      'Abandon all varieties of dharma and simply surrender unto Me alone. I shall deliver you from all sinful reactions; do not fear.'
  },

  // ------------------- Śrīmad Bhāgavatam -------------------
  {
    id: 'sb.1.2.6',
    scripture: 'sb',
    ref: 'SB 1.2.6',
    chapter: 2,
    verse: 6,
    sanskrit:
      'स वै पुंसां परो धर्मो यतो भक्तिरधोक्षजे।\nअहैतुक्यप्रतिहता ययात्मा सुप्रसीदति॥',
    transliteration:
      'sa vai puṁsāṁ paro dharmo\nyato bhaktir adhokṣaje\nahaituky apratihatā\nyayātmā suprasīdati',
    translation:
      'The supreme occupation for all humanity is that by which one attains loving devotion unto the transcendent Lord — devotion that is causeless and unbroken, by which the self is fully satisfied.'
  },
  {
    id: 'sb.1.2.11',
    scripture: 'sb',
    ref: 'SB 1.2.11',
    chapter: 2,
    verse: 11,
    sanskrit:
      'वदन्ति तत्तत्त्वविदस्तत्त्वं यज्ज्ञानमद्वयम्।\nब्रह्मेति परमात्मेति भगवानिति शब्द्यते॥',
    transliteration:
      'vadanti tat tattva-vidas\ntattvaṁ yaj jñānam advayam\nbrahmeti paramātmeti\nbhagavān iti śabdyate',
    translation:
      'Knowers of the truth describe non-dual reality under three aspects, called Brahman, Paramātmā, and Bhagavān.'
  },
  {
    id: 'sb.1.3.28',
    scripture: 'sb',
    ref: 'SB 1.3.28',
    chapter: 3,
    verse: 28,
    sanskrit:
      'एते चांशकलाः पुंसः कृष्णस्तु भगवान्स्वयम्।\nइन्द्रारिव्याकुलं लोकं मृडयन्ति युगे युगे॥',
    transliteration:
      'ete cāṁśa-kalāḥ puṁsaḥ\nkṛṣṇas tu bhagavān svayam\nindrāri-vyākulaṁ lokaṁ\nmṛḍayanti yuge yuge',
    translation:
      'All these are portions or plenary portions of the Lord, but Kṛṣṇa is Bhagavān Himself; in every age they protect the world disturbed by the enemies of Indra.'
  },
  {
    id: 'sb.7.5.23',
    scripture: 'sb',
    ref: 'SB 7.5.23-24',
    chapter: 5,
    verse: 23,
    sanskrit:
      'श्रवणं कीर्तनं विष्णोः स्मरणं पादसेवनम्।\nअर्चनं वन्दनं दास्यं सख्यमात्मनिवेदनम्॥',
    transliteration:
      'śravaṇaṁ kīrtanaṁ viṣṇoḥ\nsmaraṇaṁ pāda-sevanam\narcanaṁ vandanaṁ dāsyaṁ\nsakhyam ātma-nivedanam',
    translation:
      'Hearing and chanting about Lord Viṣṇu, remembering Him, serving His feet, worshipping, offering prayers, becoming His servant, His friend, and surrendering everything — these are the nine processes of devotional service.'
  },

  // ------------------- Caitanya Caritāmṛta -------------------
  // Note: CC original is in Bengali script; provided in Devanagari-style romanisation
  // friendly form for portability. Replace `sanskrit` field with Bengali script if desired.
  {
    id: 'cc.adi.1.1',
    scripture: 'cc',
    ref: 'CC Ādi 1.1',
    chapter: 1,
    verse: 1,
    sanskrit:
      'वन्दे गुरून् ईश-भक्तान् ईशम् ईशावतारकान्।\nतत्-प्रकाशांश्च तच्छक्तीः कृष्ण-चैतन्य-संज्ञकम्॥',
    transliteration:
      'vande gurūn īśa-bhaktān\nīśam īśāvatārakān\ntat-prakāśāṁś ca tac-chaktīḥ\nkṛṣṇa-caitanya-saṁjñakam',
    translation:
      'I offer obeisances to the spiritual masters, the devotees of the Lord, the Lord Himself, His incarnations, His expansions and His energies — known here as Śrī Kṛṣṇa Caitanya.'
  },
  {
    id: 'cc.madhya.19.170',
    scripture: 'cc',
    ref: 'CC Madhya 19.170',
    chapter: 19,
    verse: 170,
    sanskrit:
      'अन्याभिलाषिता-शून्यं ज्ञान-कर्माद्य्-अनावृतम्।\nआनुकूल्येन कृष्णानु-शीलनं भक्तिरुत्तमा॥',
    transliteration:
      'anyābhilāṣitā-śūnyaṁ\njñāna-karmādy-anāvṛtam\nānukūlyena kṛṣṇānu-\nśīlanaṁ bhaktir uttamā',
    translation:
      'Pure devotional service is loving cultivation of activities meant for Kṛṣṇa, free from all other desires and uncovered by jñāna and karma.'
  },
  {
    id: 'cc.antya.20.12',
    scripture: 'cc',
    ref: 'CC Antya 20.12 (Śikṣāṣṭakam 3)',
    chapter: 20,
    verse: 12,
    sanskrit:
      'तृणादपि सुनीचेन तरोरपि सहिष्णुना।\nअमानिना मानदेन कीर्तनीयः सदा हरिः॥',
    transliteration:
      'tṛṇād api sunīcena\ntaror api sahiṣṇunā\namāninā mānadena\nkīrtanīyaḥ sadā hariḥ',
    translation:
      'One should chant the holy name in a humble state of mind, thinking oneself lower than a blade of grass, more tolerant than a tree, free of false prestige, and ready to offer respect to all — thus one may chant the name of Hari constantly.'
  }
];

export function getScripture(id: string): Scripture | undefined {
  return SCRIPTURES.find((s) => s.id === id);
}

import { loadCustom } from './customStore';
import { loadAllLocalGroups } from './groups';

function allShlokas(): Shloka[] {
  // Built-ins first so they always win if a custom/group verse reuses an id.
  const seen = new Set<string>();
  const out: Shloka[] = [];
  for (const s of [...SHLOKAS, ...loadCustom(), ...loadAllLocalGroups()]) {
    if (!s || !s.id || seen.has(s.id)) continue;
    seen.add(s.id);
    out.push(s);
  }
  return out;
}

export function getShlokasByScripture(id: string): Shloka[] {
  return allShlokas()
    .filter((s) => s.scripture === id)
    .sort((a, b) => (a.chapter !== b.chapter ? a.chapter - b.chapter : a.verse - b.verse));
}

export function getShloka(id: string): Shloka | undefined {
  return allShlokas().find((s) => s.id === id);
}

export function getAllShlokas(): Shloka[] {
  return allShlokas();
}

export function searchShlokas(q: string): Shloka[] {
  const needle = q.trim().toLowerCase();
  if (!needle) return [];
  return allShlokas().filter((s) =>
    (s.ref || '').toLowerCase().includes(needle) ||
    (s.title || '').toLowerCase().includes(needle) ||
    (s.sanskrit || '').toLowerCase().includes(needle) ||
    (s.transliteration || '').toLowerCase().includes(needle) ||
    (s.translation || '').toLowerCase().includes(needle) ||
    (s.meanings || '').toLowerCase().includes(needle) ||
    (s.purport || '').toLowerCase().includes(needle)
  ).slice(0, 100);
}
