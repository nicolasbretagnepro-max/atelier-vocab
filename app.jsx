const { useState, useEffect, useMemo, useCallback, useRef } = React;

// ─── CONFIGURATION ────────────────────────────────────────────────────────────
const VOCAB_URL = "https://gist.githubusercontent.com/nicolasbretagnepro-max/caf58ca177791bd21d8df3b700115c56/raw/";
const FIGURES_URL = "https://gist.githubusercontent.com/nicolasbretagnepro-max/b3b4450a37336f12a9c9c7b3d45c6cba/raw/";

function dataUrl(url, force = false) {
  if (!force) return url;
  const sep = String(url).includes("?") ? "&" : "?";
  return `${url}${sep}_reload=${Date.now()}`;
}

// ─── SEED : utilisé uniquement en fallback si aucune donnée distante/cache ────
const SEED_WORDS = [
  {"word":"Abduction","nature":"nom","definition":"Nom. « Abduction » désigne : inférence vers l'explication la plus plausible.","definition_compacte":"inférence vers l'explication la plus plausible","example":"L'enquêteur procède par abduction : la fenêtre ouverte rend l'hypothèse d'un complice plus plausible."},
  {"word":"Abnégation","nature":"nom","definition":"Nom. « Abnégation » désigne : sacrifice volontaire de soi-même, de son intérêt.","definition_compacte":"sacrifice volontaire de soi-même","example":""},
  {"word":"Aboulie","nature":"nom","definition":"Nom. « Aboulie » désigne : affaiblissement pathologique de la volonté.","definition_compacte":"affaiblissement de la volonté","example":""},
  {"word":"Abscons","nature":"adjectif","definition":"Adjectif. « Abscons » qualifie : difficile à comprendre ; obscur.","definition_compacte":"difficile à comprendre ; obscur","example":""},
  {"word":"Acerbe","nature":"adjectif","definition":"Adjectif. « Acerbe » qualifie : qui blesse par son âpreté ; mordant.","definition_compacte":"mordant, très critique","example":""},
  {"word":"Acrimonie","nature":"nom","definition":"Nom. « Acrimonie » désigne : aigreur agressive dans le langage ou le comportement.","definition_compacte":"aigreur agressive","example":""},
  {"word":"Altérité","nature":"nom","definition":"Nom. « Altérité » désigne : caractère de ce qui est autre ; reconnaissance de l'autre.","definition_compacte":"reconnaissance de l'autre dans sa différence","example":""},
  {"word":"Anaphore","nature":"nom","definition":"Nom. « Anaphore » désigne : figure de style consistant à répéter un mot en tête de phrases.","definition_compacte":"répétition d'un mot en tête de phrases","example":"Dans son discours, l'anaphore donne de la force au propos en martelant la même formule au début de chaque phrase."},
  {"word":"Aporie","nature":"nom","definition":"Nom. « Aporie » désigne : contradiction ou difficulté logique qui bloque le raisonnement.","definition_compacte":"contradiction logique insoluble","example":"Le débat tourne à l'aporie : chaque solution proposée résout un problème mais en crée aussitôt un autre."},
  {"word":"Ataraxie","nature":"nom","definition":"Nom. « Ataraxie » désigne : tranquillité de l'âme, chez les épicuriens et les stoïciens.","definition_compacte":"tranquillité de l'âme","example":""},
  {"word":"Axiome","nature":"nom","definition":"Nom. « Axiome » désigne : proposition évidente reconnue sans démonstration.","definition_compacte":"vérité première sans démonstration","example":""},
  {"word":"Biosphère","nature":"nom","definition":"Nom. « Biosphère » désigne : enveloppe de la Terre où les conditions de la vie sont réunies.","definition_compacte":"enveloppe vivante de la Terre","example":"L'article rappelle que la biosphère ne se limite pas aux forêts : elle inclut sols, océans et micro-organismes."},
  {"word":"Catharsis","nature":"nom","definition":"Nom. « Catharsis » désigne : purification des passions par l'art.","definition_compacte":"purification des passions","example":""},
  {"word":"Conjecture","nature":"nom","definition":"Nom. « Conjecture » désigne : supposition fondée sur des indices, sans certitude démontrée.","definition_compacte":"supposition sans certitude","example":"Faute de documents décisifs, l'historien avance une conjecture prudente."},
  {"word":"Connivence","nature":"nom","definition":"Nom. « Connivence » désigne : entente secrète ; complicité.","definition_compacte":"entente secrète, complicité","example":""},
  {"word":"Corollaire","nature":"nom","definition":"Nom. « Corollaire » désigne : proposition logique découlant d'une autre ; conséquence naturelle.","definition_compacte":"conséquence logique naturelle","example":""},
  {"word":"Délétère","nature":"adjectif","definition":"Adjectif. « Délétère » qualifie : qui nuit à la santé, toxique ; au sens figuré, néfaste.","definition_compacte":"toxique, néfaste","example":""},
  {"word":"Empirisme","nature":"nom","definition":"Nom. « Empirisme » désigne : doctrine selon laquelle la connaissance vient de l'expérience.","definition_compacte":"la connaissance vient de l'expérience","example":"Son empirisme le pousse à attendre les chiffres du terrain avant d'adopter une théorie."},
  {"word":"Épistémologie","nature":"nom","definition":"Nom. « Épistémologie » désigne : étude critique des sciences, de leurs méthodes, de leur valeur.","definition_compacte":"étude critique des sciences","example":""},
  {"word":"Falsifiabilité","nature":"nom","definition":"Nom. « Falsifiabilité » désigne : possibilité pour une théorie d'être réfutée par un test empirique.","definition_compacte":"possibilité d'être réfutée par l'expérience","example":"Une théorie qui explique tout après coup manque de falsifiabilité."},
  {"word":"Heuristique","nature":"nom","definition":"Nom. « Heuristique » désigne : méthode pratique qui aide à découvrir ou résoudre un problème.","definition_compacte":"méthode pratique de résolution","example":""},
  {"word":"Homme de paille","nature":"locution","definition":"Locution. « Homme de paille » : caricaturer la position adverse pour la réfuter plus facilement.","definition_compacte":"caricaturer l'adversaire pour mieux le réfuter","example":"L'éditorialiste attaque un homme de paille lorsqu'il réduit toute critique à un refus borné."},
  {"word":"Sophisme","nature":"nom","definition":"Nom. « Sophisme » désigne : raisonnement qui n'est logique ou vrai qu'en apparence.","definition_compacte":"raisonnement faux mais convaincant","example":"L'auteur démonte le sophisme : ce n'est pas parce qu'une mesure est populaire qu'elle est juste."},
  {"word":"Whataboutisme","nature":"nom","definition":"Nom. « Whataboutisme » désigne : éluder une critique en déplaçant le sujet (« et X alors ? »).","definition_compacte":"éluder une critique en déplaçant le sujet","example":"Accusé de fraude, il répond par un whataboutisme classique : « Et les autres alors ? »"},
  {"word":"(Se) rebiffer","nature":"verbe pronominal","definition":"Verbe pronominal. « se rebiffer » signifie : se cabrer, se raidir, se révolter contre quelque chose.","definition_compacte":"se révolter, se cabrer","example":""},
  {"word":"Anthropocène","nature":"nom","definition":"Nom. « Anthropocène » désigne : époque marquée par l'impact massif des activités humaines sur la Terre.","definition_compacte":"ère géologique définie par l'empreinte humaine","example":""},
  {"word":"Atavisme","nature":"nom","definition":"Nom. « Atavisme » désigne : réapparition d'un caractère ancestral ; héritage de comportements.","definition_compacte":"héritage de traits ancestraux","example":""},
  {"word":"Concession","nature":"nom","definition":"Nom. « Concession » désigne : en argumentation, fait d'admettre un point adverse pour renforcer sa position.","definition_compacte":"admettre un point adverse pour mieux argumenter","example":""},
  {"word":"Déférence","nature":"nom","definition":"Nom. « Déférence » désigne : considération très respectueuse témoignée à quelqu'un.","definition_compacte":"respect profond envers quelqu'un","example":""},
  {"word":"Anachorète","nature":"nom","definition":"Nom. « Anachorète » désigne : religieux ou ermite menant une vie solitaire, retirée du monde.","definition_compacte":"ermite retiré du monde","example":""}
];

const SEED_FIGURES = [
  {"word":"Comparaison","nature":"nom féminin","definition_courte":"Rapprochement explicite entre deux éléments.","definition":"Figure qui rapproche deux réalités à l'aide d'un outil de comparaison comme « comme », « tel », « semblable à » ou « pareil à ».","example":"Son regard brillait comme une lampe dans la nuit.","example_type":"exemple original imagé","example_cloze":"Son regard brillait […].","example_cloze_type":"exemple original imagé avec figure masquée"},
  {"word":"Métaphore","nature":"nom féminin","definition_courte":"Comparaison implicite, sans outil comparatif.","definition":"Figure qui désigne une réalité par une autre avec laquelle elle entretient une ressemblance, sans utiliser d'outil de comparaison.","example":"Son regard était une lampe dans la nuit.","example_type":"exemple original imagé","example_cloze":"Son regard était […].","example_cloze_type":"exemple original imagé avec figure masquée"},
  {"word":"Personnification","nature":"nom féminin","definition_courte":"Attribution de traits humains à une chose.","definition":"Figure qui prête des comportements, des sentiments ou des paroles humaines à un animal, un objet, une idée ou un élément naturel.","example":"Le vent frappait aux volets et murmurait sous la porte.","example_type":"exemple original imagé","example_cloze":"Le vent […] aux volets et […] sous la porte.","example_cloze_type":"exemple original imagé avec figure masquée"},
  {"word":"Hyperbole","nature":"nom féminin","definition_courte":"Exagération expressive.","definition":"Figure qui amplifie fortement une idée, une émotion ou une réalité pour produire un effet d'intensité.","example":"Je t'ai appelé mille fois depuis ce matin.","example_type":"exemple original","example_cloze":"Je t'ai appelé […] depuis ce matin.","example_cloze_type":"exemple original avec figure masquée"},
  {"word":"Oxymore","nature":"nom masculin","definition_courte":"Association de deux mots opposés.","definition":"Figure qui rapproche dans une même expression deux termes de sens contradictoire.","example":"Un silence assourdissant tomba sur la salle.","example_type":"exemple original imagé","example_cloze":"Un […] tomba sur la salle.","example_cloze_type":"exemple original imagé avec figure masquée"}
];

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const norm = (s) =>
  String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < String(str).length; i++) {
    h ^= String(str).charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

function stableWordId(w) {
  const provided = String(w.id || w.slug || "").trim();
  if (provided) return norm(provided).replace(/ /g, "-") || provided;
  const label = norm(w.word || "mot").replace(/ /g, "-") || "mot";
  // ID volontairement fondé sur le mot et la nature, pas sur la définition :
  // une correction éditoriale du JSON ne doit pas effacer la progression.
  const signature = [w.word, w.nature || ""].join("|");
  return `${label}-${hashString(signature)}`;
}

function shuffle(a) {
  const arr = [...a];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function placeAnswerAt(answer, distractors, index) {
  const options = (distractors || []).slice(0, 3);
  const safeIndex = Math.max(0, Math.min(options.length, index || 0));
  options.splice(safeIndex, 0, answer);
  return options;
}

const BALANCED_ANSWER_PATTERN = [0, 2, 1, 3];

function answerPosition(index = 0) {
  return BALANCED_ANSWER_PATTERN[Math.abs(index) % BALANCED_ANSWER_PATTERN.length];
}

const addDays = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString();
};

const addMin = (n) => {
  const d = new Date();
  d.setMinutes(d.getMinutes() + n);
  return d.toISOString();
};

function localDateKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function dailyGoalStatus(meta = {}, goal = 5, now = new Date()) {
  const ids = meta.practiceDays?.[localDateKey(now)];
  const count = new Set(Array.isArray(ids) ? ids.filter(id=>typeof id === "string" && id) : []).size;
  return {count, goal, completed:count >= goal};
}

function metaDayKey(lastDay) {
  if (!lastDay) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(lastDay)) return lastDay;
  const parsed = new Date(lastDay);
  return Number.isFinite(parsed.getTime()) ? localDateKey(parsed) : null;
}

function visibleDailyStreak(meta = {}, now = new Date()) {
  const last = metaDayKey(meta.lastDay);
  const today = localDateKey(now);
  if (!last || last > today) return 0;
  return dayDiff(last,today) <= 1 ? Math.max(0,Number(meta.streak)||0) : 0;
}

function recordDailyPractice(meta = {}, id, now = new Date()) {
  const today = localDateKey(now);
  const previousDay = metaDayKey(meta.lastDay);
  const streak = previousDay === today ? Math.max(1,Number(meta.streak)||1)
    : previousDay && previousDay < today && dayDiff(previousDay,today) === 1 ? (Number(meta.streak)||0)+1 : 1;
  const practiceDays = {...(meta.practiceDays || {})};
  const ids = Array.isArray(practiceDays[today]) ? practiceDays[today] : [];
  practiceDays[today] = [...new Set([...ids,id].filter(value=>typeof value === "string" && value))];
  const cutoff = new Date(now); cutoff.setDate(cutoff.getDate()-29);
  for (const day of Object.keys(practiceDays)) if (day < localDateKey(cutoff) || day > today) delete practiceDays[day];
  return {...meta,practiceDays,lastDay:today,streak};
}

function useLocalNow() {
  const [now,setNow] = useState(()=>new Date());
  useEffect(()=>{
    let timer;
    const refresh = ()=>{
      const current = new Date(); setNow(current);
      const midnight = new Date(current); midnight.setHours(24,0,0,0);
      clearTimeout(timer); timer=setTimeout(refresh,Math.min(60000,midnight-current));
    };
    const onVisible = ()=>{if(document.visibilityState !== "hidden")refresh();};
    refresh(); window.addEventListener("focus",refresh); document.addEventListener("visibilitychange",onVisible);
    return ()=>{clearTimeout(timer);window.removeEventListener("focus",refresh);document.removeEventListener("visibilitychange",onVisible);};
  },[]);
  return now;
}

function inferNature(w) {
  const d = String(w.definition || "").trimStart();
  if (/^verbe pronominal/i.test(d)) return "Verbe pronominal";
  if (/^locution/i.test(d)) return "Locution";
  if (/^expression/i.test(d)) return "Expression";
  if (/^adjectif/i.test(d)) return "Adjectif";
  if (/^adverbe/i.test(d)) return "Adverbe";
  if (/^verbe\b/i.test(d)) return "Verbe";
  if (/^nom et adjectif/i.test(d)) return "Nom/Adj";
  if (/^nom/i.test(d)) return "Nom";
  const n = String(w.nature || "").trim().toLowerCase();
  if (n.includes("verbe pronominal")) return "Verbe pronominal";
  if (n.includes("locution")) return "Locution";
  if (n.includes("expression")) return "Expression";
  if (n.includes("adjectif")) return "Adjectif";
  if (n.includes("adverbe")) return "Adverbe";
  if (n.includes("verbe")) return "Verbe";
  if (n.includes("nom")) return "Nom";
  return "Mot";
}

function inferTheme(w) {
  const t = norm([w.word, w.definition, w.definition_compacte, w.compact].join(" "));
  if (/sophisme|argument|raisonnement|logique|preuve|biais|abduction|heuristique|falsifiab|aporie|premisse|whataboutisme|homme de paille/.test(t)) return "Argumentation";
  if (/recit|narrat|figure|rhetorique|litteraire|style|ironie|anaphore|analepse|anthologie|antiphrase/.test(t)) return "Littérature";
  if (/religion|foi|divin|spirit|sacre|mystique|bigot|breviaire|anachorete/.test(t)) return "Spiritualité";
  if (/ecolog|ecosysteme|vivant|climat|polluant|biotope|biosphere|biome|anthropocene/.test(t)) return "Écologie";
  if (/droit|justice|contrat|pouvoir|politique|institution|coercit|delit/.test(t)) return "Droit & Politique";
  if (/medecine|psycholog|organe|volonte|neuro|cerveau|catatonie|atrophie|apathie|aboulie/.test(t)) return "Psychologie";
  if (/philosophie|conscience|doctrine|morale|epistem|ethique|ontolog|axiologie|empirisme|ataraxie|aporie/.test(t)) return "Philosophie";
  return "Vocabulaire";
}

function inferLevel(w) {
  const len = (w.word || "").length;
  if (len > 14) return "Avancé";
  if (len > 9) return "Intermédiaire";
  return "Courant";
}

function isGeneric(e) {
  return !e || /Dans son article|Le chroniqueur emploie|Dans l'analyse|peut servir à décrire|Le texte emploie|Dans le passage|Le passage emploie|Dans l'article|Dans le récit|Le journaliste emploie|On parle d['\u2019]?«?/i.test(e);
}

function makeContextSentence(w) { return ""; }

function normalizeConfusions(value) {
  if (!value) return [];
  const arr = Array.isArray(value) ? value : [value];
  return arr.map(item => {
    if (typeof item === "string") return { word: item.trim(), difference: "", compact: "", definition: "" };
    if (!item || typeof item !== "object") return null;
    return {
      word: String(item.word || item.mot || item.term || "").trim(),
      difference: String(item.difference || item.nuance || item.note || item.explanation || "").trim(),
      compact: String(item.definition_courte || item.definition_compacte || item.compact || "").trim(),
      definition: String(item.definition || item.full_definition || "").trim(),
    };
  }).filter(x => x && x.word);
}

function tokenSet(s) {
  return new Set(norm(s).split(" ").filter(x => x.length > 3));
}

function lexicalOverlap(a, b) {
  const ta = tokenSet([a.compact, a.definition, a.theme].join(" "));
  const tb = tokenSet([b.compact, b.definition, b.theme].join(" "));
  if (!ta.size || !tb.size) return 0;
  let n = 0;
  ta.forEach(t => { if (tb.has(t)) n++; });
  return n / Math.max(ta.size, tb.size);
}

const DEFINITION_STOPWORDS = new Set([
  "alors","ainsi","avec","avoir","chez","comme","dans","dont","elle","elles","entre","etre","fait",
  "faire","leur","leurs","mais","meme","pour","quand","quel","quelle","quelles","quels","sans",
  "selon","sont","sous","tres","vers","vous","celui","celle","ceux","cette","dune","dun","dun",
  "dune","lors","plus","moins","tout","toute","tous","toutes","ainsi","designe","qualifie",
  "signifie","notion","personne","quelquun","quelque","chose","caractere","maniere","forme",
  "sentiment","etat","action","processus","rapport","element","realite","idee","fait"
]);

function definitionTokens(word) {
  const text = norm(word?.compact || word?.definition || "");
  return text
    .split(" ")
    .map(t => t.trim())
    .filter(t => t.length > 3 && !DEFINITION_STOPWORDS.has(t));
}

function definitionSimilarity(a, b) {
  const aTokens = definitionTokens(a);
  const bTokens = definitionTokens(b);
  const da = norm(a?.compact || a?.definition), db = norm(b?.compact || b?.definition);
  if (da && da === db) return 1;
  if (!aTokens.length || !bTokens.length) return 0;
  const aSet = new Set(aTokens);
  const bSet = new Set(bTokens);
  let common = 0;
  aSet.forEach(t => { if (bSet.has(t)) common++; });
  const overlapSmall = common / Math.min(aSet.size, bSet.size);
  const overlapLarge = common / Math.max(aSet.size, bSet.size);
  const joinedA = aTokens.join(" ");
  const joinedB = bTokens.join(" ");
  const containment = joinedA.includes(joinedB) || joinedB.includes(joinedA) ? 1 : 0;
  return Math.max(overlapSmall, overlapLarge * 1.15, containment);
}

function isAmbiguousDistractor(answer, candidate) {
  const similarity = definitionSimilarity(answer, candidate);
  if (similarity >= 0.72) return true;
  const answerTokens = definitionTokens(answer);
  const candidateTokens = definitionTokens(candidate);
  const shortDefinition = Math.min(answerTokens.length, candidateTokens.length) <= 5;
  return shortDefinition && similarity >= 0.58;
}

function natureFamily(n) {
  const s = norm(n || "");
  if (/^verbe/.test(s)) return "verbe";
  if (/^nom/.test(s)) return "nom";
  if (/^adjectif/.test(s)) return "adjectif";
  if (/^adverbe/.test(s)) return "adverbe";
  if (/^locution/.test(s)) return "locution";
  return s;
}

function explicitConfusionLabels(word) {
  return normalizeConfusions(word?.confusions || []).map(item => norm(item.word));
}

function getNearbyWords(word, words, limit = 8) {
  if (!word || !Array.isArray(words)) return [];
  const explicit = explicitConfusionLabels(word);
  const reverseExplicit = new Map(
    words.map(w => [w.id, explicitConfusionLabels(w).includes(norm(word.word))])
  );
  const baseNature = natureFamily(word.nature);
  return words
    .filter(w => w && w.id !== word.id)
    .map(w => {
      const sameTheme = w.theme && word.theme && w.theme === word.theme;
      const sameNatureExact = w.nature && word.nature && w.nature === word.nature;
      const sameNatureFamily = natureFamily(w.nature) === baseNature;
      const overlap = lexicalOverlap(word, w);
      const explicitMatch = explicit.includes(norm(w.word)) || reverseExplicit.get(w.id);
      const registerMatch = w.register && word.register && w.register === word.register;
      const levelGap = Math.abs((parseInt(w.level, 10) || 0) - (parseInt(word.level, 10) || 0));
      const aw = norm(word.word).replace(/\s+/g, "");
      const bw = norm(w.word).replace(/\s+/g, "");
      const typoDistance = aw.length >= 5 && bw.length >= 5 ? editDistance(aw, bw) / Math.max(aw.length, bw.length) : 1;
      let score = 0;
      if (explicitMatch) score += 140;
      if (sameTheme) score += 34;
      if (sameNatureExact) score += 30;
      else if (sameNatureFamily) score += 20;
      if (registerMatch) score += 10;
      score += overlap * 55;
      if (typoDistance <= 0.35) score += Math.round((0.35 - typoDistance) * 45);
      score -= Math.min(levelGap, 3) * 2;
      return { ...w, nearbyScore:score, nearbyOverlap:overlap };
    })
    .filter(w => w.nearbyScore >= 22 || w.nearbyOverlap >= 0.18)
    .sort((a, b) => b.nearbyScore - a.nearbyScore)
    .slice(0, limit);
}

function findWordByLabel(words, label) {
  const wanted = norm(label);
  return (words || []).find(w => norm(w.word) === wanted) || null;
}

function enrichConfusionItem(item, word, words) {
  const existing = findWordByLabel(words, item.word);
  const compact = item.compact || existing?.compact || "";
  const definition = item.definition || existing?.definition || "";
  const difference = item.difference || "";
  if (!difference && !compact && !definition) return null;
  return {
    id: existing?.id || `virtual-${norm(item.word)}`,
    word: item.word,
    difference,
    compact,
    definition,
    theme: existing?.theme || word.theme,
    nature: existing?.nature || word.nature,
  };
}

function inferredConfusions(word, words, limit = 3) {
  return getNearbyWords(word, words, limit)
    .map(w => ({
      id: w.id,
      word: w.word,
      difference: "",
      compact: w.compact || "",
      definition: w.definition || "",
      theme: w.theme,
      nature: w.nature,
    }))
    .filter(x => x.compact || x.definition);
}

function getConfusionItems(word, words, limit = 3) {
  const explicit = normalizeConfusions(word.confusions || [])
    .map(item => enrichConfusionItem(item, word, words || []))
    .filter(Boolean);
  if (explicit.length) return explicit.slice(0, limit);
  return inferredConfusions(word, words, limit);
}

function uniqueWordOptions(items) {
  const seen = new Set();
  return (items || []).filter(item => {
    if (!item || !item.id) return false;
    const key = item.id || norm(item.word);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

// QCM are published only from editorially reviewed pairs. Similarity is an
// additional guard, not a semantic guarantee. No unfiltered fallback.
const REVIEWED_ANCHORS = ["Biosphère", "Anaphore", "Abnégation", "Anachorète", "Aboulie", "Atavisme"];
function seedReviewedDistractors(answer, words) {
  const seed = [...SEED_WORDS, ...SEED_FIGURES].find(w => norm(w.word) === norm(answer.word));
  const unchanged = (item, reference) => reference
    && String(item.compact).trim() === String(reference.definition_compacte || reference.definition_courte || reference.definition).trim()
    && String(item.definition).trim() === String(reference.definition).trim();
  if (!unchanged(answer, seed)) return [];
  const labels = answer.kind === "figure" ? SEED_FIGURES.map(w=>w.word) : REVIEWED_ANCHORS;
  return words.filter(w => labels.includes(w.word)
    && unchanged(w, [...SEED_WORDS,...SEED_FIGURES].find(seed=>norm(seed.word)===norm(w.word))));
}
function selectReviewedDistractors(answer, words, limit = 3, contextPrompt = null) {
  if (isReportedQcm(answer)) return [];
  const entries = contextPrompt == null ? answer.qcmDistractors || answer.qcm_distractors || []
    : answer.qcmContextDistractors || answer.qcm_context_distractors || [];
  const validAnswer = !!(answer.qcmDefinition || answer.qcm_definition)
    && String(answer.qcmDefinition || answer.qcm_definition).trim() === String(answer.compact || answer.definition).trim();
  const reviewed = validAnswer && Array.isArray(entries) ? entries.flatMap(entry => {
    if (!entry || typeof entry !== "object") return [];
    if (contextPrompt != null && entry.prompt !== contextPrompt) return [];
    return words.filter(w => norm(w.word) === norm(entry.word)
      && String(w.compact || w.definition).trim() === String(entry.definition || "").trim()
      && (!entry.full_definition || w.definition === entry.full_definition));
  }) : [];
  const seed = contextPrompt == null ? seedReviewedDistractors(answer, words) : [];
  const pool = shuffle(uniqueWordOptions([...reviewed, ...seed]));
  const result = [];
  for (const w of pool) {
    if (w.id === answer.id || norm(w.word) === norm(answer.word)) continue;
    if (!norm(w.compact || w.definition)) continue;
    if (isAmbiguousDistractor(answer, w)) continue;
    if (result.some(other => norm(other.word) === norm(w.word) || isAmbiguousDistractor(other,w))) continue;
    result.push(w);
    if (result.length >= limit) break;
  }
  return result.slice(0,Math.max(0,limit));
}
function smartDistractors(answer, words, limit = 3) {
  return selectReviewedDistractors(answer, words || [], limit);
}
function qcmReportKey(word) {
  return JSON.stringify([word.id,word.compact,word.definition,word.qcmDistractors,word.qcmContextDistractors]);
}
function isReportedQcm(word) {
  try {return !!JSON.parse(localStorage.getItem("av-qcm-reports-v1")||"{}")[qcmReportKey(word)];}catch{return false;}
}
function reportAmbiguousQcm(word) {
  try {const reports=JSON.parse(localStorage.getItem("av-qcm-reports-v1")||"{}");reports[qcmReportKey(word)]=true;localStorage.setItem("av-qcm-reports-v1",JSON.stringify(reports));}catch{}
}
function smartDistractorsContext(answer, words, limit = 3, prompt = blankSentence(answer)) {
  return selectReviewedDistractors(answer, words || [], limit, prompt);
}

function inferFigureFamily(w) {
  const t = norm([w.word, w.definition_courte, w.definition, w.example].join(" "));
  if (/comparaison|metaphore|personnification|allegorie|symbole|image|ressemblance/.test(t)) return "Figures d'image";
  if (/metonymie|synecdoque|periphrase|antonomase|catachrese|allusion|remplacement|designe/.test(t)) return "Substitution";
  if (/hyperbole|adynaton|auxese|tapinose|amplification|exageration|intensite|rabaisse/.test(t)) return "Intensité";
  if (/litote|euphemisme|attenu/.test(t)) return "Atténuation";
  if (/ironie|antiphrase|preterition|reticence|aposiopese|sous entendu|contraire/.test(t)) return "Ironie & implicite";
  if (/paradoxe|oxymore|antithese|opposition|contradictoire|contraste/.test(t)) return "Opposition";
  if (/chiasme|antimetabole|parallelisme|isocolon|hypozeuxe|construction|structure|syntaxe|abba/.test(t)) return "Construction";
  if (/anaphore|epiphore|repetition|polyptote|antanaclase|reprise/.test(t)) return "Répétition";
  if (/allitération|assonance|paronomase|sonorite|phonique|sonore/.test(t)) return "Sonorités";
  if (/ellipse|zeugma|asyndete|polysyndete|accumulation|enumeration|gradation/.test(t)) return "Rythme & syntaxe";
  return "Figures de style";
}

function buildWord(w, kind = "vocab") {
  // Le corpus est déterminé par la source de chargement, pas par la présence
  // de definition_courte : le vocabulaire général peut aussi utiliser ce champ.
  const isFigure = kind === "figure" || w.kind === "figure" || w.type === "figure";
const compact = w.definition_compacte || w.definition_courte || w.compact || w.definition || "";

const rawExamples = [
 {
  example: String(w.example_1 || w.example || "").trim(),
  cloze: String(w.example_cloze_1 || w.example_cloze || w.cloze || w.phrase_trouee || "").trim(),
  type: String(w.example_type_1 || w.example_type || "").trim(),
  clozeType: String(w.example_cloze_type_1 || w.example_cloze_type || "").trim()
 },
 {
  example: String(w.example_2 || "").trim(),
  cloze: String(w.example_cloze_2 || "").trim(),
  type: String(w.example_type_2 || "").trim(),
  clozeType: String(w.example_cloze_type_2 || "").trim()
 }
].filter(item => item.example && item.example.length > 20 && !isGeneric(item.example));

const fallbackExample = String(w.example || "").trim();

const examples = rawExamples.length
 ? rawExamples
 : [{
  example: fallbackExample || makeContextSentence({ word: w.word, compact }),
  cloze: String(w.cloze || w.example_cloze || w.phrase_trouee || "").trim(),
  type: String(w.example_type || "").trim(),
  clozeType: String(w.example_cloze_type || "").trim()
 }];

const hasGoodExample = rawExamples.length > 0 || (fallbackExample.length > 20 && !isGeneric(fallbackExample));
  const baseId = stableWordId(w);
  const finalId = isFigure && !String(baseId).startsWith("figure-") ? `figure-${baseId}` : baseId;
  return {
    id: finalId,
    kind: isFigure ? "figure" : "vocab",
    word: String(w.word || "").trim(),
    definition: String(w.definition || ""),
    compact: String(compact || ""),
    examples,

example: examples[0]?.example || makeContextSentence({ word: w.word, compact }),

hasRealExample: hasGoodExample,

cloze: examples[0]?.cloze || null,

exampleType: examples[0]?.type || "",

clozeType: examples[0]?.clozeType || "",

    confusions: normalizeConfusions(w.confusions || w.mots_proches || w.motsProches || w.near || []),
    qcmDefinition: String(w.qcm_definition || w.qcmDefinition || ""),
    qcmDistractors: w.qcm_distractors || w.qcmDistractors || [],
    qcmContextDistractors: w.qcm_context_distractors || w.qcmContextDistractors || [],
    memoryTip: String(w.memory_tip || w.mnemonic || w.astuce || ""),
    etymology: String(w.etymology || w.etymologie || ""),
    register: String(w.register || w.registre || ""),
    theme: isFigure ? inferFigureFamily(w) : inferTheme(w),
    nature: inferNature(w),
    level: isFigure ? "Figure" : inferLevel(w)
  };
}

function getQcmReviewRecord(word,reviewData) {
  if(reviewData?.version!==1||!Array.isArray(reviewData.entries))return null;
  return reviewData.entries.find(r=>r&&norm(r.word)===norm(word.word)&&(r.kind||"vocab")===word.kind
    &&r.qcm_definition===(word.compact||word.definition)
    &&r.qcm_full_definition===word.definition)||null;
}
function loadQcmReviewCache() {
  try {const data=JSON.parse(localStorage.getItem("av-qcm-review-v1"));return data?.version===1&&Array.isArray(data.entries)?data:null;}catch{return null;}
}
function buildWords(rawWords, kind = "vocab", reviewData = null) {
  const seen = new Map();
  return rawWords
    .filter(w => w && typeof w.word === "string" && w.word.trim())
    .map(w => {
      let built = buildWord(w, kind);
      const review=getQcmReviewRecord(built,reviewData);
      if(review)built={...built,qcmDefinition:review.qcm_definition,qcmDistractors:review.qcm_distractors||[],qcmContextDistractors:review.qcm_context_distractors||[],qcmDifferences:review.qcm_distractors||[]};
      const n = seen.get(built.id) || 0;
      seen.set(built.id, n + 1);
      return n === 0 ? built : { ...built, id: `${built.id}-${n + 1}` };
    });
}

function validateVocabArray(arr) {
  if (!Array.isArray(arr) || arr.length === 0) return "Le JSON doit être un tableau non vide.";
  const badIndex = arr.findIndex(item => !item || typeof item.word !== "string" || !item.word.trim());
  if (badIndex >= 0) return `Entrée invalide à l'index ${badIndex} : champ "word" requis.`;
  return null;
}

function extractProfilePayload(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) return null;
  const payload = data.profileData && typeof data.profileData === "object" ? data.profileData : data;
  if (!payload || typeof payload !== "object") return null;
  if (payload.progress && payload.meta) return payload;
  if (payload.profileData && payload.profileData.progress && payload.profileData.meta) return payload.profileData;
  return null;
}

function uniqueById(arr) {
  return [...new Map(arr.map(w => [w.id, w])).values()];
}

function dedupeWordKey(w) {
  return `${w.kind || "vocab"}:${norm(w.word || "")}`;
}

function mergeWordsPriority(groups) {
  const items = [];
  const seenIds = new Set();
  const seenWords = new Set();
  const skipped = [];
  groups.forEach(group => {
    (group.items || []).forEach(item => {
      const key = dedupeWordKey(item);
      if (!key.split(":")[1] || seenIds.has(item.id) || seenWords.has(key)) {
        skipped.push({ ...item, sourceId: group.sourceId || item.sourceId || "", sourceLabel: group.sourceLabel || item.sourceLabel || "" });
        return;
      }
      seenIds.add(item.id);
      seenWords.add(key);
      items.push({ ...item, sourceId: group.sourceId || item.sourceId || "", sourceLabel: group.sourceLabel || item.sourceLabel || "" });
    });
  });
  return { items, skipped };
}

function escapeRegExp(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function pickRandomExample(word) {
 const examples = Array.isArray(word.examples)
  ? word.examples.filter(item => item && item.example)
  : [];

 if (examples.length) {
  return examples[Math.floor(Math.random() * examples.length)];
 }

 return {
  example: word.example || "",
  cloze: word.cloze || word.example_cloze || word.phrase_trouee || "",
  type: word.exampleType || word.example_type || "",
  clozeType: word.clozeType || word.example_cloze_type || ""
 };
}

function getExampleText(word, cloze = false) {
 const picked = pickRandomExample(word);

 if (!cloze) {
  return picked.example || word.example || "";
 }

 if (picked.cloze) {
  return picked.cloze;
 }

 return blankSentence({
  ...word,
  example: picked.example || word.example || "",
  cloze: picked.cloze || word.cloze || ""
 });
}

// Retourne l'exemple à l'index donné (0 = ex1, 1 = ex2).
// Si l'index demandé n'existe pas, replie sur l'index 0.
// Utilisé par StepContext et StepProd pour ne pas réutiliser le même exemple.
function getExampleByIndex(word, idx, cloze = false) {
  const examples = Array.isArray(word.examples) ? word.examples.filter(e => e && e.example) : [];
  const picked = examples[idx] || examples[0] || {
    example: word.example || "",
    cloze: word.cloze || word.example_cloze || word.phrase_trouee || ""
  };
  if (!cloze) return picked.example || word.example || "";
  if (picked.cloze) return picked.cloze;
  return blankSentence({ ...word, example: picked.example || word.example || "", cloze: picked.cloze || word.cloze || "" });
}

function textContainsAnswer(text, word) {
  const normalizedText = norm(text);
  if (!normalizedText) return false;
  return acceptedAnswers(word)
    .filter(answer => answer.length >= 3)
    .some(answer => new RegExp(`(^| )${escapeRegExp(answer)}( |$)`).test(normalizedText));
}

function getReviewExamplePrompt(word) {
  const prompt = getExampleText(word, true);
  if (!textContainsAnswer(prompt, word)) return prompt;
  return blankSentence({ ...word, example: prompt, cloze: "" });
}

function blankSentence(w) {
  if (w.cloze && String(w.cloze).includes("________")) return w.cloze;
  if (w.cloze && String(w.cloze).includes("[…]")) return w.cloze;
  const e = String(w.example || "");
  const forms = [w.word, String(w.word || "").replace(/^\(Se\)\s*/i, "se ")]
    .map(x => String(x || "").trim())
    .filter(Boolean);

  for (const form of forms) {
    const re = new RegExp(escapeRegExp(form), "i");
    if (re.test(e)) return e.replace(re, "________");
  }
  return `${e} (________)`;
}

function acceptedAnswers(word) {
  const base = norm(word.word);
  const variants = new Set([base]);
  variants.add(base.replace(/^se /, "").trim());
  variants.add(base.replace(/^s /, "").trim());
  variants.add(base.replace(/^le /, "").trim());
  variants.add(base.replace(/^la /, "").trim());
  variants.add(base.replace(/^l /, "").trim());
  variants.add(norm(String(word.word || "").replace(/^\(Se\)\s*/i, "")));
  return [...variants].filter(Boolean);
}

function editDistance(a, b) {
  const left = String(a || "");
  const right = String(b || "");
  if (!left || !right) return Math.max(left.length, right.length);
  const prev = Array.from({ length: right.length + 1 }, (_, i) => i);
  for (let i = 1; i <= left.length; i++) {
    let last = prev[0];
    prev[0] = i;
    for (let j = 1; j <= right.length; j++) {
      const saved = prev[j];
      prev[j] = left[i - 1] === right[j - 1]
        ? last
        : Math.min(last + 1, prev[j] + 1, prev[j - 1] + 1);
      last = saved;
    }
  }
  return prev[right.length];
}

function closeAnswerMatches(input, word) {
  const n = norm(input);
  if (!n) return false;
  return acceptedAnswers(word).some(answer => {
    if (answer === n) return true;
    if (answer.length < 7 || n.length < 7) return false;
    const maxDistance = answer.length >= 11 ? 2 : 1;
    return Math.abs(answer.length - n.length) <= maxDistance && editDistance(answer, n) <= maxDistance;
  });
}

function answerMatches(input, word) {
  return closeAnswerMatches(input, word);
}

// ─── STORAGE & PROFILE ────────────────────────────────────────────────────────
// Les clés sans suffixe de version sont volontaires : elles permettent de publier
// de nouvelles versions de l'app sans rendre invisible la progression existante.
const STORE_PROFILE   = "atelier_vocab_profile";
const STORE_PROFILE_BACKUP = "atelier_vocab_profile_backup";
const STORE_PROGRESS  = "atelier_vocab_progress";
const STORE_WORDS     = "atelier_vocab_words";
const STORE_IMPORTED  = "atelier_vocab_imported_words";
const STORE_FIGURES   = "atelier_vocab_figures";
const STORE_SOURCES   = "atelier_vocab_sources";
const STORE_SOURCE_CACHE = "atelier_vocab_source_cache";
const STORE_MILESTONE = "atelier_vocab_milestone";
const STORE_DAILY     = "atelier_vocab_daily_done";
const STORE_ACTIVITY  = "atelier_vocab_activity";
const PROFILE_SCHEMA_VERSION = 4;

const LEGACY_PROGRESS_KEYS = [
  "atelier_vocab_progress_v4",
  "atelier_vocab_progress_v5",
  "atelier_vocab_progress_v6",
  "atelier_vocab_progress"
];
const LEGACY_WORD_KEYS = ["atelier_vocab_words_v4", "atelier_vocab_words_v5", "atelier_vocab_words_v6", "atelier_vocab_words"];
const LEGACY_FIGURE_KEYS = ["atelier_vocab_figures_v1", "atelier_vocab_figures"];
const LEGACY_MILESTONE_KEYS = ["atelier_vocab_milestone_v4", "atelier_vocab_milestone_v5", "atelier_vocab_milestone"];
const LEGACY_ACTIVITY_KEYS = ["atelier_vocab_activity_v1", "atelier_vocab_activity"];
const LEGACY_DAILY_KEYS = ["atelier_vocab_daily_done_v1", "atelier_vocab_daily_done"];

const EMPTY_PROGRESS = Object.freeze({
  seen:0, correct:0, wrong:0, mastery:0, recog:0, prod:0, streak:0, next:null,
  context:0, recall:0, recallStreak:0, firstCorrectDay:null, lastCorrectDay:null,
  firstRecallDay:null, lastRecallDay:null, lastWrongDay:null, correctDays:null,
  recallDays:null, lapsed:false, needsRebuild:false,
  easeFactor:2.5, intervalDays:0, repetitions:0, lastScheduledDay:null, relearning:false
});
const DEFAULT_META = Object.freeze({ xp:0, streak:0, lastDay:null });

function safeParseJSON(value, fallback = null) {
  try { return value ? JSON.parse(value) : fallback; }
  catch { return fallback; }
}

function normalizeDayMap(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const out = {};
  Object.entries(value).forEach(([key, count]) => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(key)) out[key] = Math.max(1, Number(count) || 1);
  });
  return Object.keys(out).length ? out : null;
}

function migrateProgressEntry(raw) {
  const x = { ...EMPTY_PROGRESS, ...(raw && typeof raw === "object" ? raw : {}) };
  const num = key => Math.max(0, Number(x[key]) || 0);
  x.seen = num("seen");
  x.correct = num("correct");
  x.wrong = num("wrong");
  x.mastery = Math.max(0, Math.min(6, Number(x.mastery) || 0));
  x.recog = Math.max(num("recog"), Math.min(6, x.correct));
  x.prod = Math.max(0, Math.min(6, num("prod")));
  x.context = Math.max(0, Math.min(6, num("context")));
  x.recall = Math.max(num("recall"), x.prod);
  x.streak = num("streak");
  x.recallStreak = Math.max(num("recallStreak"), Math.min(x.streak, x.recall));
  x.correctDays = normalizeDayMap(x.correctDays);
  x.recallDays = normalizeDayMap(x.recallDays);
  x.firstCorrectDay = typeof x.firstCorrectDay === "string" ? x.firstCorrectDay : null;
  x.lastCorrectDay = typeof x.lastCorrectDay === "string" ? x.lastCorrectDay : null;
  x.firstRecallDay = typeof x.firstRecallDay === "string" ? x.firstRecallDay : null;
  x.lastRecallDay = typeof x.lastRecallDay === "string" ? x.lastRecallDay : null;
  x.lastWrongDay = typeof x.lastWrongDay === "string" ? x.lastWrongDay : null;
  x.next = x.next || null;
  // Preserve legacy due dates; conservatively infer a starting interval.
  const legacyIntervals = [1, 1, 2, 4, 7, 14, 30];
  const finite = (value, fallback) => Number.isFinite(Number(value)) ? Number(value) : fallback;
  x.intervalDays = Math.max(0, finite(x.intervalDays, 0));
  if (!raw || raw.intervalDays == null) x.intervalDays = x.seen ? legacyIntervals[Math.floor(x.mastery)] : 0;
  x.easeFactor = Math.max(1.3, finite(x.easeFactor, 2.5));
  x.repetitions = Math.max(0, Math.floor(finite(x.repetitions, 0)));
  if (!raw || raw.repetitions == null) x.repetitions = x.intervalDays > 1 ? 2 : 0;
  if (x.repetitions > 0) x.intervalDays = Math.max(1,x.intervalDays);
  x.lastScheduledDay = typeof x.lastScheduledDay === "string" ? x.lastScheduledDay : null;
  x.relearning = !!x.relearning;
  x.lapsed = !!x.lapsed;
  x.needsRebuild = !!x.needsRebuild;
  x.learning = AtelierLearning.normalize({...x,intervalDays:raw?.intervalDays,repetitions:raw?.repetitions},localDateKey());
  return x;
}

function migrateProgressMap(progress) {
  if (!progress || typeof progress !== "object") return {};
  return Object.fromEntries(Object.entries(progress).map(([id, entry]) => [id, migrateProgressEntry(entry)]));
}

function normalizeLoadedProgress(data) {
  if (!data || typeof data !== "object") return { progress:{}, meta:{...DEFAULT_META} };
  const source = data.profileData && typeof data.profileData === "object" ? data.profileData : data;
  return {
    progress: migrateProgressMap(source.progress),
    meta: { ...DEFAULT_META, ...(source.meta && typeof source.meta === "object" ? source.meta : {}) }
  };
}

function normalizeLearningSettings(value={}) {
  const n=Number(value?.newPerDay);
  return {newPerDay:Number.isFinite(n)?Math.max(1,Math.min(2,Math.round(n))):2};
}

function defaultProfile() {
  return {
    type: "atelier-vocab-profile",
    schemaVersion: PROFILE_SCHEMA_VERSION,
    profile: {
      id: `profile-${Date.now()}-${Math.random().toString(36).slice(2,7)}`,
      name: "Profil local",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    progress: {},
    meta: { ...DEFAULT_META },
    sources: [],
    activity: {},
    milestones: [],
    dailyDone: null,
    learningSettings: {newPerDay:2},
    sourceCache: {}
  };
}

// Met de côté un profil illisible au lieu de le laisser écraser par un profil vide.
function setAsideProfile(raw) {
  let key = STORE_PROFILE_BACKUP;
  for (let n = 2; localStorage.getItem(key) && localStorage.getItem(key) !== raw; n++) key = `${STORE_PROFILE_BACKUP}_${n}`;
  try { localStorage.setItem(key, raw); localStorage.removeItem(STORE_PROFILE); }
  catch {
    // Pas la place pour deux exemplaires : déplacer, et remettre en place si cela échoue aussi.
    localStorage.removeItem(STORE_PROFILE);
    try { localStorage.setItem(key, raw); } catch { localStorage.setItem(STORE_PROFILE, raw); }
  }
  console.warn("Profil illisible, copie conservée dans", key);
}

function loadProfile() {
  const raw = localStorage.getItem(STORE_PROFILE);
  const stored = safeParseJSON(raw);
  const readable = stored && typeof stored === "object" && !Array.isArray(stored);
  if (raw && !readable) setAsideProfile(raw);
  if (readable) {
    return {
      ...defaultProfile(),
      ...stored,
      profile: { ...defaultProfile().profile, ...(stored.profile || {}) },
      meta: { ...DEFAULT_META, ...(stored.meta || {}) },
      progress: migrateProgressMap(stored.progress),
      learningSettings:normalizeLearningSettings(stored.learningSettings),
      sources: Array.isArray(stored.sources) ? stored.sources : [],
      activity: stored.activity && typeof stored.activity === "object" ? stored.activity : {},
      milestones: Array.isArray(stored.milestones) ? stored.milestones : [],
      sourceCache: stored.sourceCache && typeof stored.sourceCache === "object" ? stored.sourceCache : {}
    };
  }
  return defaultProfile();
}

function saveProfile(profile) {
  try {
    const next = {
      ...defaultProfile(),
      ...profile,
      schemaVersion: PROFILE_SCHEMA_VERSION,
      progress: migrateProgressMap(profile.progress),
      learningSettings:normalizeLearningSettings(profile.learningSettings),
      meta: { ...DEFAULT_META, ...(profile.meta || {}) },
      profile: { ...(profile.profile || defaultProfile().profile), updatedAt: new Date().toISOString() }
    };
    localStorage.setItem(STORE_PROFILE, JSON.stringify(next));
    return true;
  } catch { return false; }
}

function updateProfilePatch(patch) {
  const current = loadProfile();
  return saveProfile({ ...current, ...patch });
}

function findFirstStoredJSON(keys, validator = null) {
  for (const key of keys) {
    const parsed = safeParseJSON(localStorage.getItem(key));
    if (parsed && (!validator || validator(parsed))) return parsed;
  }
  return null;
}

function loadProgress() {
  const profile = loadProfile();
  if (!localStorage.getItem(STORE_PROFILE)) {
    const legacy = findFirstStoredJSON(LEGACY_PROGRESS_KEYS, x => x && typeof x === "object");
    const normalized = normalizeLoadedProgress(legacy);
    if (legacy) saveProgress(normalized);
    return normalized;
  }
  const current = normalizeLoadedProgress(profile);
  const stored = safeParseJSON(localStorage.getItem(STORE_PROGRESS));
  if (!stored || typeof stored !== "object") return current;
  // Double laissé par les versions précédentes : il peut contenir des réponses que le profil n'a pas pu enregistrer.
  const copy = normalizeLoadedProgress(stored);
  for (const [id, entry] of Object.entries(copy.progress)) if (entry.seen > readP(current, id).seen) current.progress[id] = entry;
  if (copy.meta.xp > current.meta.xp) current.meta = copy.meta;
  saveProgress(current);
  return current;
}

function saveProgress(s) {
  const normalized = normalizeLoadedProgress(s);
  const saved = updateProfilePatch({ progress: normalized.progress, meta: normalized.meta });
  if (saved) localStorage.removeItem(STORE_PROGRESS);
  return saved;
}

function compactItemForStorage(w) {
  const shortDef = w.definition_courte || w.definition_compacte || w.compact || "";
  return {
    id: w.id || "",
    sourceId: w.sourceId || "",
    word: w.word,
    nature: w.nature || "",
    definition: w.definition || "",
    definition_courte: shortDef,
    definition_compacte: shortDef,
    example: w.example || "",
    examples: Array.isArray(w.examples) ? w.examples : [],

example_1: w.example_1 || w.examples?.[0]?.example || w.example || "",

example_cloze_1: w.example_cloze_1 || w.examples?.[0]?.cloze || w.example_cloze || w.cloze || "",

example_2: w.example_2 || w.examples?.[1]?.example || "",

example_cloze_2: w.example_cloze_2 || w.examples?.[1]?.cloze || "",
    example_type: w.example_type || "",
    example_cloze: w.example_cloze || w.cloze || w.phrase_trouee || "",
    example_cloze_type: w.example_cloze_type || "",
    cloze: w.cloze || w.example_cloze || w.phrase_trouee || "",
    confusions: w.confusions || w.mots_proches || w.motsProches || [],
    qcm_definition: w.qcm_definition || w.qcmDefinition || "",
    qcm_distractors: w.qcm_distractors || w.qcmDistractors || [],
    qcm_context_distractors: w.qcm_context_distractors || w.qcmContextDistractors || [],
    memory_tip: w.memory_tip || w.mnemonic || w.astuce || "",
    etymology: w.etymology || w.etymologie || "",
    register: w.register || w.registre || "",
    theme: w.theme || ""
  };
}

function loadCustomWords() {
  const current = safeParseJSON(localStorage.getItem(STORE_WORDS));
  if (Array.isArray(current)) return current;
  const legacy = findFirstStoredJSON(LEGACY_WORD_KEYS, Array.isArray);
  if (Array.isArray(legacy)) {
    try { localStorage.setItem(STORE_WORDS, JSON.stringify(legacy)); } catch {}
    return legacy;
  }
  return null;
}

function saveCustomWords(arr) {
  try {
    const compact = arr.map(compactItemForStorage);
    localStorage.setItem(STORE_WORDS, JSON.stringify(compact));
    return true;
  } catch { return false; }
}

// Mots ajoutés à la main, gardés à part : le téléchargement de la liste principale réécrit STORE_WORDS à chaque démarrage.
function loadImportedWords() {
  const stored = safeParseJSON(localStorage.getItem(STORE_IMPORTED));
  return Array.isArray(stored) ? stored : [];
}

function saveImportedWords(arr) {
  try {
    const merged = new Map([...loadImportedWords(), ...arr.map(compactItemForStorage)].map(w => [dedupeWordKey(w), w]));
    localStorage.setItem(STORE_IMPORTED, JSON.stringify([...merged.values()]));
    return true;
  } catch { return false; }
}

function loadCustomFigures() {
  const current = safeParseJSON(localStorage.getItem(STORE_FIGURES));
  if (Array.isArray(current)) return current;
  const legacy = findFirstStoredJSON(LEGACY_FIGURE_KEYS, Array.isArray);
  if (Array.isArray(legacy)) {
    try { localStorage.setItem(STORE_FIGURES, JSON.stringify(legacy)); } catch {}
    return legacy;
  }
  return null;
}

function saveCustomFigures(arr) {
  try {
    const compact = arr.map(compactItemForStorage);
    localStorage.setItem(STORE_FIGURES, JSON.stringify(compact));
    return true;
  } catch { return false; }
}

function normalizeRawGistUrl(url) {
  let u = String(url || "").trim();
  if (!u) return "";
  u = u.replace(/\.js(\?.*)?$/, "");
  const gistMatch = u.match(/^https:\/\/gist\.github\.com\/([^\/]+)\/([a-f0-9]+)(?:\/.*)?$/i);
  if (gistMatch) return `https://gist.githubusercontent.com/${gistMatch[1]}/${gistMatch[2]}/raw/`;
  return u;
}

function sourceIdFromUrl(url) {
  return `source-${hashString(normalizeRawGistUrl(url))}`;
}

function normalizeVocabSource(raw) {
  if (!raw || typeof raw !== "object") return null;
  const url = normalizeRawGistUrl(raw.url || raw.rawUrl || raw.href || "");
  if (!url) return null;
  const id = raw.id || sourceIdFromUrl(url);
  return {
    id,
    type: "vocab",
    label: String(raw.label || raw.name || "Source vocabulaire").trim() || "Source vocabulaire",
    url,
    enabled: raw.enabled !== false,
    createdAt: raw.createdAt || new Date().toISOString(),
    lastLoadedAt: raw.lastLoadedAt || null,
    lastError: raw.lastError || null
  };
}

function loadExtraSources() {
  const profile = loadProfile();
  const fromProfile = Array.isArray(profile.sources) ? profile.sources.map(normalizeVocabSource).filter(Boolean) : [];
  const fromStore = safeParseJSON(localStorage.getItem(STORE_SOURCES), []);
  const rawSources = fromProfile.length ? fromProfile : (Array.isArray(fromStore) ? fromStore.map(normalizeVocabSource).filter(Boolean) : []);
  const seen = new Set();
  const out = [];
  rawSources.forEach(src => {
    const key = normalizeRawGistUrl(src.url);
    if (seen.has(key)) return;
    seen.add(key);
    out.push(src);
  });
  if (out.length && !fromProfile.length) updateProfilePatch({ sources: out });
  return out;
}

function saveExtraSources(sources) {
  const normalized = (sources || []).map(normalizeVocabSource).filter(Boolean);
  try { localStorage.setItem(STORE_SOURCES, JSON.stringify(normalized)); } catch {}
  updateProfilePatch({ sources: normalized });
  return normalized;
}

function loadSourceCache() {
  const profile = loadProfile();
  if (profile.sourceCache && Object.keys(profile.sourceCache).length) return profile.sourceCache;
  const cache = safeParseJSON(localStorage.getItem(STORE_SOURCE_CACHE), {});
  return cache && typeof cache === "object" ? cache : {};
}

function saveSourceCache(cache) {
  try { localStorage.setItem(STORE_SOURCE_CACHE, JSON.stringify(cache || {})); } catch {}
  updateProfilePatch({ sourceCache: cache || {} });
}

function loadSeenMilestones() {
  const profile = loadProfile();
  if (Array.isArray(profile.milestones) && profile.milestones.length) return profile.milestones;
  const legacy = findFirstStoredJSON(LEGACY_MILESTONE_KEYS, Array.isArray) || [];
  if (legacy.length) updateProfilePatch({ milestones: legacy });
  return legacy;
}

function saveSeenMilestone(key) {
  try {
    const s = loadSeenMilestones();
    if (!s.includes(key)) {
      const next = [...s, key];
      localStorage.setItem(STORE_MILESTONE, JSON.stringify(next));
      updateProfilePatch({ milestones: next });
    }
  } catch {}
}

function loadDailyDone() {
  try {
    const profile = loadProfile();
    if (profile.dailyDone) return profile.dailyDone === localDateKey();
    for (const key of LEGACY_DAILY_KEYS) {
      const value = localStorage.getItem(key);
      if (value) return value === localDateKey();
    }
    return false;
  } catch { return false; }
}

function saveDailyDone() {
  try {
    const key = localDateKey();
    localStorage.setItem(STORE_DAILY, key);
    updateProfilePatch({ dailyDone: key });
  } catch {}
}

function clearDailyDone() {
  try {
    localStorage.removeItem(STORE_DAILY);
    updateProfilePatch({ dailyDone: null });
  } catch {}
}

function loadActivity() {
  const profile = loadProfile();
  const stored = safeParseJSON(localStorage.getItem(STORE_ACTIVITY), {});
  const legacy = findFirstStoredJSON(LEGACY_ACTIVITY_KEYS, x => x && typeof x === "object") || {};
  const merged = {
    ...(legacy && typeof legacy === "object" ? legacy : {}),
    ...(stored && typeof stored === "object" ? stored : {}),
    ...(profile.activity && typeof profile.activity === "object" ? profile.activity : {})
  };
  if (Object.keys(merged).length) {
    try { localStorage.setItem(STORE_ACTIVITY, JSON.stringify(merged)); } catch {}
    updateProfilePatch({ activity: merged });
  }
  return merged;
}

function saveActivity(data) {
  try {
    localStorage.setItem(STORE_ACTIVITY, JSON.stringify(data));
    updateProfilePatch({ activity: data });
  } catch {}
}

function recordActivity(rating, mode, customXp) {
  const key = localDateKey();
  const data = loadActivity();
  const day = data[key] || { answers:0, correct:0, xp:0, modes:{} };
  day.answers += 1;
  if (rating !== "again") day.correct += 1;
  day.xp += (typeof customXp === "number") ? customXp : (rating === "again" ? 0 : 10);
  day.modes[mode || "recog"] = (day.modes[mode || "recog"] || 0) + 1;
  data[key] = day;
  saveActivity(data);
}

function awardXpBonus(state, amount, mode = "bonus") {
  if (!amount) return state;
  const ns = { ...state, meta:{ ...DEFAULT_META, ...(state.meta || {}) } };
  ns.meta.xp = (ns.meta.xp || 0) + amount;
  const key = localDateKey();
  const data = loadActivity();
  const day = data[key] || { answers:0, correct:0, xp:0, modes:{} };
  day.xp = (day.xp || 0) + amount;
  day.modes[mode] = (day.modes[mode] || 0) + 1;
  data[key] = day;
  saveActivity(data);
  saveProgress(ns);
  return ns;
}

function recentActivityDays(days = 21) {
  const data = loadActivity();
  const out = [];
  const base = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(base);
    d.setDate(base.getDate() - i);
    const key = localDateKey(d);
    out.push({ key, date: d, ...(data[key] || { answers:0, correct:0, xp:0, modes:{} }) });
  }
  return out;
}

function cleanProgressForWords(state, words) {
  const valid = new Set(words.map(w => w.id));
  const progress = {};
  for (const [id, p] of Object.entries(state.progress || {})) {
    if (valid.has(id)) progress[id] = p;
  }
  return { ...state, progress };
}

// ─── SPACED REPETITION ────────────────────────────────────────────────────────
function readP(state, id) {
  return (state && state.progress && state.progress[id]) || EMPTY_PROGRESS;
}

function isDue(state, w, now = new Date()) {
  const x = readP(state, w.id);
  if (!x.seen) return false;
  const due = Date.parse(x.next);
  return !Number.isFinite(due) || due <= now.getTime();
}

// SM-2 adaptation: four ratings, twenty-minute relearning, no inflation from
// early practice or several routine formats on the same day.
function scheduleReview(progress, rating, now = new Date()) {
  if (!["again", "hard", "good", "easy"].includes(rating)) throw new Error("Unknown rating");
  const x = migrateProgressEntry(progress);
  const day = localDateKey(now);
  if (rating === "again") {
    if (!x.relearning) x.easeFactor = Math.max(1.3, x.easeFactor - 0.32);
    x.repetitions = 0;
    x.intervalDays = 0;
    x.relearning = true;
    x.next = new Date(now.getTime() + 20 * 60000).toISOString();
    return x;
  }
  const due = Date.parse(x.next);
  const eligible = !Number.isFinite(due) || due <= now.getTime();
  if (!eligible || (x.lastScheduledDay === day && !x.relearning)) return x;
  const q = {hard:3, good:4, easy:5}[rating];
  const previousEase = x.easeFactor;
  x.intervalDays = x.repetitions === 0 ? 1
    : x.repetitions === 1 ? 6 : Math.ceil(x.intervalDays * previousEase);
  x.easeFactor = Math.max(1.3, previousEase + 0.1 - (5-q) * (0.08 + (5-q) * 0.02));
  x.repetitions += 1;
  x.relearning = false;
  x.lastScheduledDay = day;
  const next = new Date(now);
  next.setDate(next.getDate() + x.intervalDays);
  x.next = next.toISOString();
  return x;
}

function getRate(state, w) {
  const x = readP(state, w.id);
  const t = (x.correct || 0) + (x.wrong || 0);
  return t ? Math.round(((x.correct || 0) / t) * 100) : 0;
}
function getRecentRate(state,w) {
  const p=readP(state,w.id),recent=(p.recentResults||[]).filter(r=>typeof r==="boolean");
  return recent.length>=5?Math.round(100*recent.filter(Boolean).length/recent.length):getRate(state,w);
}

function dayDiff(startKey, endKey) {
  if (!startKey || !endKey) return 0;
  const start = new Date(`${startKey}T00:00:00`);
  const end = new Date(`${endKey}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 0;
  return Math.max(0, Math.round((end - start) / (1000 * 60 * 60 * 24)));
}

function correctDayCount(x) {
  if (x.correctDays && typeof x.correctDays === "object") return Object.keys(x.correctDays).length;
  return (x.correct || 0) > 0 ? 1 : 0;
}

function recallDayCount(x) {
  if (x.recallDays && typeof x.recallDays === "object") return Object.keys(x.recallDays).length;
  return 0;
}

function isMasteredProgress(state, w) {
  const x = readP(state, w.id);
  if(x.routineLearning?.learned&&!x.routineLearning.relearning)return true;
  return (
    !isDue(state, w) &&
    !x.lapsed &&
    !x.needsRebuild &&
    (x.mastery || 0) >= 5.5 &&
    (x.prod || 0) >= 3 &&
    (x.recall || 0) >= 4 &&
    (x.recallStreak || 0) >= 2 &&
    (x.correct || 0) >= 8 &&
    (x.streak || 0) >= 5 &&
    getRecentRate(state, w) >= 85 &&
    correctDayCount(x) >= 4 &&
    recallDayCount(x) >= 3 &&
    dayDiff(x.firstCorrectDay, x.lastCorrectDay) >= 14
  );
}

function wordStatus(state, w) {
  const x = readP(state, w.id);
  if (!x.seen) return "Nouveau";
  if (x.relearning || x.lapsed || x.needsRebuild) return "Fragile";
  const recent=x.recentResults||[];
  if (recent.length>=5&&recent.filter(r=>r===false).length>=2&&getRecentRate(state,w)<70) return "Fragile";
  if (!recent.length&&x.lastWrongDay&&dayDiff(x.lastWrongDay,localDateKey())<=7&&x.lastWrongDay>=String(x.lastCorrectDay||"")&&(x.wrong||0)>=2) return "Fragile";
  if (isDue(state, w)) return "À revoir";
  if (isMasteredProgress(state, w)) return "Maîtrisé";
  return "En cours";
}

function observeRoutineProgress(x,previous,event,ok) {
  if(!previous.routineLearning)return;
  const options=dailyRoutineOptions();
  const actual=event.kind==='discover'?{kind:'exposure',ok:true}:{...event,ok};
  const recorded=AtelierRoutine.recordLearning({...x,routineLearning:previous.routineLearning},actual,options);
  x.routineLearning=recorded.routineLearning;x.next=recorded.next;
  x.learning={...x.learning,phase:recorded.routineLearning.learned?'consolidated':'active'};
}
function gradeWord(state, id, rating, mode = "recog", customXp, evidence = null) {
  // A neutral revelation is exposure, without a correct/wrong answer or reward.
  if (evidence?.neutral) {
    const previous=state.progress?.[id];
    if(!evidence.revealed||!previous?.routineLearning)return state;
    const ns={...state,progress:{...state.progress,[id]:AtelierRoutine.recordLearning(previous,{kind:'exposure',assisted:true},dailyRoutineOptions())}};
    saveProgress(ns);return ns;
  }
  const ns = { ...state, progress:{ ...(state.progress || {}) } };
  const x = migrateProgressEntry(readP(ns, id));
  const previous = { ...x };
  const event=evidence||{kind:mode==="discover"?"discover":mode==="context"?"context":
    ["prod","recall","guided"].includes(mode)?"recall":"meaning",assisted:mode==="guided"};
  if(event.assisted&&["prod","recall"].includes(mode))mode="guided";
  x.learning=AtelierLearning.record(previous,{...event,ok:rating!=="again"},localDateKey());
  ns.progress[id] = x;

  x.seen = (x.seen || 0) + 1;
  if (mode === "discover") {
    if (!x.next) x.next = addDays(1);
    observeRoutineProgress(x,previous,event,true);
    const meta = { ...DEFAULT_META, ...(ns.meta || {}) };
    meta.xp += typeof customXp === "number" ? customXp : 0;
    ns.meta = recordDailyPractice(meta,id);
    recordActivity(rating, mode, customXp);
    saveProgress(ns);
    return ns;
  }
  const wasMastered = (x.mastery || 0) >= 5.5 && (x.prod || 0) >= 3 && getRate(ns, { id }) >= 85;
  x.recentResults=[...(x.recentResults||[]).filter(r=>typeof r==="boolean"),rating!=="again"].slice(-10);

  if (rating === "again") {
    x.wrong = (x.wrong || 0) + 1;
    const loss = wasMastered ? (mode === "prod" || mode === "recall" ? 2.5 : 1.5) : 1;
    x.mastery = Math.max(0, (x.mastery || 0) - loss);
    x.streak = 0;
    if (mode === "prod" || mode === "recall") x.recallStreak = 0;
    // Scheduling is handled once below, independently of mastery counters.
    x.lastWrongDay = localDateKey();
    if (wasMastered) {
      x.lapsed = true;
      x.needsRebuild = true;
    }
  } else {
    x.correct = (x.correct || 0) + 1;
    x.streak = (x.streak || 0) + 1;
    const todayKey = localDateKey();
    x.firstCorrectDay = x.firstCorrectDay || todayKey;
    x.lastCorrectDay = todayKey;
    x.correctDays = { ...(x.correctDays && typeof x.correctDays === "object" ? x.correctDays : {}) };
    x.correctDays[todayKey] = (x.correctDays[todayKey] || 0) + 1;

    if (mode === "context") x.context = Math.min(6, (x.context || 0) + 1);
    else if (mode === "prod" || mode === "recall") {
      x.prod = Math.min(6, (x.prod || 0) + 1);
      x.recall = Math.min(99, (x.recall || 0) + 1);
      x.recallStreak = (x.recallStreak || 0) + 1;
      x.firstRecallDay = x.firstRecallDay || todayKey;
      x.lastRecallDay = todayKey;
      x.recallDays = { ...(x.recallDays && typeof x.recallDays === "object" ? x.recallDays : {}) };
      x.recallDays[todayKey] = (x.recallDays[todayKey] || 0) + 1;
      if ((x.recallStreak || 0) >= 2) x.needsRebuild = false;
    } else x.recog = Math.min(6, (x.recog || 0) + 1);

    if (rating === "hard") x.mastery = Math.min(6, (x.mastery || 0) + 0.5);
    if (rating === "good") x.mastery = Math.min(6, (x.mastery || 0) + 1);
    if (rating === "easy") x.mastery = Math.min(6, (x.mastery || 0) + 2);

    if (mode === "prod" || mode === "recall") {
      if ((x.recallStreak || 0) >= 2) { x.lapsed = false; x.needsRebuild = false; }
    }
  }

  const justConsolidated=previous.learning.phase!=="consolidated"&&x.learning.phase==="consolidated";
  const scheduled = justConsolidated ? scheduleReview({...previous,next:null,repetitions:0,intervalDays:0,lastScheduledDay:null},rating)
    : rating!=="again"&&(event.assisted||(evidence&&x.learning.phase==="active")) ? previous
    : scheduleReview(previous, rating);
  for (const key of ["easeFactor", "intervalDays", "repetitions", "next", "lastScheduledDay", "relearning"]) x[key] = scheduled[key];
  if(!x.next)x.next=addDays(1);
  observeRoutineProgress(x,previous,event,rating!=="again");

  const meta = { ...DEFAULT_META, ...(ns.meta || {}) };
  const _xpD = (typeof customXp === "number") ? customXp : (rating === "again" ? 0 : 10); meta.xp = (meta.xp || 0) + _xpD;
  ns.meta = recordDailyPractice(meta,id);
  recordActivity(rating, mode, customXp);
  saveProgress(ns);
  return ns;
}

function candidates(state, words, mode = "smart", n = 20, excludeIds = new Set()) {
  const usable = uniqueById(words).filter(w => !excludeIds.has(w.id));
  const unseen = shuffle(usable.filter(w => !readP(state, w.id).seen));
  if (mode === "new") return unseen.slice(0, n);
  const due = usable.filter(w => isDue(state, w)).sort((a,b) => {
    const ap = readP(state,a.id), bp = readP(state,b.id);
    const ad = Date.parse(ap.next), bd = Date.parse(bp.next);
    // Oldest due first; recent failures only break ties.
    return (Number.isFinite(ad) ? ad : 0) - (Number.isFinite(bd) ? bd : 0)
      || Number(!!bp.relearning) - Number(!!ap.relearning);
  });
  if (mode === "due") return due.slice(0,n);
  if (mode === "practice") {
    const picked = new Set([...due,...unseen].map(w=>w.id));
    return [...due,...unseen,...shuffle(usable.filter(w=>!picked.has(w.id)))].slice(0,n);
  }
  return [...due, ...unseen].slice(0, n);
}

function learningLoad(state, words) {
  return (words || []).reduce((acc, w) => {
    const p = readP(state, w.id);
    const status = wordStatus(state, w);
    if (p.seen > 0 && status === "Fragile") acc.fragile += 1;
    if (isDue(state, w)) acc.due += 1;
    if (p.needsRebuild || p.lapsed) acc.rebuild += 1;
    if (p.seen > 0 && status !== "Maîtrisé" && (p.recall || 0) < 4) acc.unconsolidated += 1;
    return acc;
  }, { fragile:0, due:0, rebuild:0, unconsolidated:0 });
}

function dailyNewWordLimit(state, words) {
  return AtelierRoutine.select(words,state.progress||{},dailyRoutineOptions()).discover.length;
}

function shuffleAwayFrom(items, reference = []) {
  if (!Array.isArray(items) || items.length <= 1) return [...(items || [])];
  const referenceIds = reference.map(w => w && w.id);
  for (let attempt = 0; attempt < 12; attempt++) {
    const candidate = shuffle(items);
    if (candidate.every((w, i) => !referenceIds[i] || referenceIds[i] !== w.id)) return candidate;
  }
  const rotated = [...items];
  rotated.push(rotated.shift());
  return rotated;
}

function insertRetryItem(list, index, item, retryRef, scope = "session") {
  if (!item || !Array.isArray(list)) return { list, inserted:false };
  const key = `${scope}:${item.id}`;
  const counts = retryRef.current || {};
  const currentCount = counts[key] || 0;
  const baseLength = Math.max(1, new Set(list.map(w => w && w.id).filter(Boolean)).size);
  const maxExtra = Math.max(1, Math.ceil(baseLength * 0.3));
  const totalKey = `${scope}:__total`;
  if (currentCount >= 2 || (counts[totalKey] || 0) >= maxExtra) return { list, inserted:false };
  retryRef.current = { ...counts, [key]: currentCount + 1, [totalKey]: (counts[totalKey] || 0) + 1 };
  const next = [...list];
  const insertAt = Math.min(next.length, index + 3);
  next.splice(insertAt, 0, item);
  return { list:next, inserted:true };
}

function buildDailyQueues(session) {
  return [
    session.discover || [],
    session.association || session.review || [],
    session.context || session.review || [],
    session.production || session.review || [],
    session.boss || []
  ].map(step => [...step]);
}

function insertDailyRetry(queues,step,index,word,ref) {
  if(ref.current[word.id]||(ref.current.total||0)>=2)return {queues,inserted:false};
  const next=queues.map(q=>[...q]);
  let target=step,at=Math.min(next[step].length,index+3);
  if(index+1>=next[step].length){
    target=next.findIndex((q,i)=>i>step&&q.some(w=>w.id!==word.id));
    if(target<0)return {queues,inserted:false};
    at=Math.min(2,next[target].length);
  }
  next[target].splice(at,0,word);
  ref.current={...ref.current,[word.id]:1,total:(ref.current.total||0)+1};
  return {queues:next,inserted:true};
}

function getMotDuJour(words) {
  if (!words.length) return null;
  const day = Math.floor(Date.now() / (1000 * 60 * 60 * 24));
  const pool = words.filter(w => w.hasRealExample);
  const src = pool.length > 0 ? pool : words;
  return src[day % src.length];
}

function buildDailySession(state, words, options=loadProfile().learningSettings) {
  const settings={...dailyRoutineOptions(),...options};
  const selected=AtelierRoutine.select(words,state.progress||{},settings);
  const review=uniqueById([...selected.discover,...selected.review]);
  const prepared=review.map(w=>({...w,routineLevel:AtelierRoutine.level(readP(state,w.id),settings.day)}));
  const plan=AtelierRoutine.createSession(prepared,selected,settings);
  const items=predicate=>plan.questions.filter(predicate).map(q=>q.word);
  return {...selected,review,active:selected.review.filter(w=>AtelierLearning.normalize(readP(state,w.id),settings.day).phase==='active'),
    due:selected.review.filter(w=>AtelierLearning.normalize(readP(state,w.id),settings.day).phase==='consolidated'),
    association:items(q=>q.kind==='meaning'&&!q.boss),context:items(q=>q.kind==='context'&&!q.boss),production:items(q=>q.kind==='recall'&&!q.boss),boss:items(q=>q.boss),
    levels:Object.fromEntries(prepared.map(w=>[w.id,w.routineLevel])),questionCount:plan.questions.length};
}

function buildCrosswordCandidates(state,words) {
  return words.flatMap(w=>{
    const clue=String(w.compact||w.definition||"").trim();
    if(w.kind==="figure"||!clue||textContainsAnswer(clue,w))return [];
    const p=readP(state,w.id);
    const role=isDue(state,w)?"due":wordStatus(state,w)==="Maîtrisé"?"known":"practice";
    return [{id:w.id,term:w.word,clue,definition:w.definition||clue,example:w.hasRealExample?getExampleByIndex(w,0):"",role,unseen:!p.seen,rate:getRate(state,w),next:p.next,fragile:!!(p.relearning||p.lapsed||p.needsRebuild)}];
  });
}
function recordCrosswordResult(state,words,puzzle,result,graded) {
  if(!result||!puzzle||graded.has(result.id)||!["good","again"].includes(result.rating))return state;
  const entry=puzzle.entries.find(e=>e.id===result.id),word=words.find(w=>w.id===result.id);
  if(!entry||entry.role!=="due"||!word||!isDue(state,word))return state;
  if(AtelierCrossword.letters(word.word)!==entry.answer||String(word.compact||word.definition||"").trim()!==entry.clue)return state;
  graded.add(result.id);
  return gradeWord(state,word.id,result.rating,"context",undefined,{kind:"context",assisted:true});
}

function validClozePrompt(word) {
  if(!word.hasRealExample)return null;
  for(let i=0;i<Math.max(1,word.examples?.length||0);i++) {
    const prompt=getExampleByIndex(word,i,true);
    if(/(________|\[…\])/.test(prompt)&&!textContainsAnswer(prompt,word))return prompt;
  }
  return null;
}
function contextAnswer(word,index=0) {
  if(!word.hasRealExample)return null;
  const prompt=getExampleByIndex(word,index,true),full=getExampleByIndex(word,index,false);
  const parts=prompt.split(/(?:_+|\[…\]|\[\.\.\.\])/);
  if(parts.length!==2||textContainsAnswer(prompt,word))return null;
  const match=full.match(new RegExp(`^${escapeRegExp(parts[0])}(.+?)${escapeRegExp(parts[1])}$`,"i"));
  if(!match||!match[1].trim()||match[1].length>70)return null;
  const answer=match[1].trim();
  // Reviewed forms whose stem differs from the lemma; still require exact source alignment.
  // Seoir: https://www.dictionnaire-academie.fr/article/A9S1259
  const irregular={seoir:["sied","sierait"]};
  if(!acceptedAnswers(word).some(a=>norm(answer).startsWith(a.slice(0,Math.min(3,a.length)))||irregular[a]?.includes(norm(answer))))return null;
  return {prompt,answer,full};
}
function guidedAnswerMatches(input,word,context=null) {
  return answerMatches(input,word)||!!(context&&norm(input)===norm(context.answer));
}
function recallPattern(answer,level) {
  const chars=[...String(answer)];const indices=chars.map((c,i)=>/\p{L}/u.test(c)?i:-1).filter(i=>i>=0);
  const first=level<=1?Math.min(2,Math.max(1,indices.length-2)):level===2?1:0;
  const last=level<=1&&indices.length>=5?2:0;
  const visible=new Set([...indices.slice(0,first),...(last?indices.slice(-last):[])]);
  return chars.map((c,i)=>/\p{L}/u.test(c)&&!visible.has(i)?"•":c).join("");
}
function chooseLearningFormat(word,progress,words) {
  if(!progress.seen||progress.relearning)return "flashcard";
  if((progress.repetitions||0)===0)return smartDistractors(word,words,2).length>=2?"qcm":"typing";
  if(progress.repetitions>=2&&validClozePrompt(word))return "cloze";
  return "typing";
}

function buildShortSession(state,words,now=new Date()) {
  const unique=[...new Map(words.map(w=>[w.id,w])).values()];
  const due=unique.filter(w=>isDue(state,w,now)).sort((a,b)=>new Date(readP(state,a.id).next||0)-new Date(readP(state,b.id).next||0));
  return [...due.slice(0,5),...unique.filter(w=>!readP(state,w.id).seen).slice(0,Math.min(2,Math.max(0,5-due.length)))];
}
function getNextDueAt(state,words) {
  const dates=words.filter(w=>readP(state,w.id).seen).map(w=>Date.parse(readP(state,w.id).next)).filter(Number.isFinite);
  return dates.length?new Date(Math.min(...dates)).toISOString():null;
}

function learningFeedbackContent(word,chosen=null) {
  return {definition:word.definition||word.compact||"", example:word.hasRealExample?getExampleText(word):"",
    memoryTip:word.memoryTip||"", etymology:word.etymology||"",
    difference:chosen?(normalizeConfusions(word.confusions).find(c=>norm(c.word)===norm(chosen.word))?.difference||(word.qcmDifferences||[]).find(c=>norm(c.word)===norm(chosen.word))?.difference||""):""};
}

function dailyRoutineOptions(profile=loadProfile()) {
  const zone=AtelierRoutine.zoneName(profile.routineZone);
  const now=Date.now();return {zone,now,day:AtelierRoutine.dayKey(now,zone),newPerDay:profile.learningSettings?.newPerDay??2};
}
function prepareRoutineWords(words,state,options,allWords=words) {
  return words.filter(AtelierRoutine.usable).map(word=>{
    const source=contextAnswer(word,0);
    return {...word,routineLevel:AtelierRoutine.level(readP(state,word.id),options.day),
      routineChoices:smartDistractors(word,allWords,2),
      routineContextChoices:source?smartDistractorsContext(word,allWords,2,source.prompt):[],routineContext:source};
  });
}
function routineReturn(profile,error=null) {return {session:profile.routineSession,state:{progress:profile.progress,meta:profile.meta},error};}
function loadOrCreateDailyRoutine(words,state) {
  const profile=loadProfile(),options=dailyRoutineOptions(profile);
  if(!localStorage.getItem(STORE_PROFILE)){profile.progress=state.progress||{};profile.meta={...DEFAULT_META,...state.meta};}
  const selected=AtelierRoutine.select(words,profile.progress,options);
  const ids=new Set([...selected.discover,...selected.review].map(w=>w.id));
  const prepared=prepareRoutineWords(words.filter(w=>ids.has(w.id)),profile,options,words);
  const restored=AtelierRoutine.restore(profile,prepared,selected,options);
  if(restored.session!==profile.routineSession){
    profile.routineSession=restored.session;profile.routineHistory=restored.history;profile.routineZone=options.zone;
    if(loadDailyDone()&&profile.dailyDone===options.day){profile.routineSession.status='completed';profile.routineSession.index=profile.routineSession.questions.length;profile.routineSession.questions=[];profile.routineSession.index=0;profile.routineSession.legacyComplete=true;}
    if(!saveProfile(profile))return routineReturn(profile,'La séance n’a pas pu être sauvegardée. Libère de l’espace puis réessaie.');
  }
  return routineReturn(profile);
}
function gradeRoutineProfile(profile,question,result,options) {
  if(result.neutral)return profile;
  const id=question.word.id,p={...migrateProgressEntry(profile.progress[id])};
  if(!p.seen&&!p.routineLearning)p.routineLearning={legacy:false,startedDay:options.day};
  p.seen=(p.seen||0)+1;
  if(result.evaluated){
    p.recentResults=[...(p.recentResults||[]),!!result.ok].slice(-10);
    if(result.ok){
      p.correct++;p.streak++;p.firstCorrectDay=p.firstCorrectDay||options.day;p.lastCorrectDay=options.day;
      p.correctDays={...p.correctDays,[options.day]:1};
      if(result.kind==='recall'&&!result.assisted){p.prod=Math.min(6,p.prod+1);p.recall++;p.recallStreak++;p.recallDays={...p.recallDays,[options.day]:1};p.firstRecallDay=p.firstRecallDay||options.day;p.lastRecallDay=options.day;}
      else p.recog=Math.min(6,p.recog+1);
      if(result.kind==='context')p.context=Math.min(6,p.context+1);
      p.mastery=Math.min(6,p.mastery+(result.assisted?.5:1));
    }else{p.wrong++;p.streak=0;p.recallStreak=0;p.lastWrongDay=options.day;p.mastery=Math.max(0,p.mastery-1);}
  }
  const recorded=AtelierRoutine.recordLearning(p,result,options);
  const l=recorded.routineLearning;
  recorded.learning={...recorded.learning,phase:l.learned||l.legacy&&l.stage>=2?'consolidated':'active',startedDay:l.startedDay,lastSeenDay:options.day,meaningDays:l.meaningDays,independentDays:l.independentDays};
  recorded.relearning=!!l.relearning;recorded.lapsed=false;recorded.needsRebuild=false;
  recorded.intervalDays=Math.max(1,AtelierRoutine.daysBetween(options.day,l.dueDay));recorded.lastScheduledDay=options.day;
  profile.progress={...profile.progress,[id]:recorded};
  const xp=result.evaluated&&result.ok?result.assisted?5:10:0;
  const meta=profile.meta||{},last=meta.lastDay;
  const streak=last===options.day?Math.max(1,meta.streak||1):last&&AtelierRoutine.daysBetween(last,options.day)===1?(meta.streak||0)+1:1;
  profile.meta={...meta,xp:(meta.xp||0)+xp,lastDay:options.day,streak,practiceDays:{...meta.practiceDays,[options.day]:[...new Set([...(meta.practiceDays?.[options.day]||[]),id])]}};
  const activity=profile.activity||{},day={answers:0,correct:0,xp:0,modes:{},...activity[options.day]};
  if(result.evaluated){day.answers++;if(result.ok)day.correct++;}day.xp+=xp;day.modes={...day.modes,daily:(day.modes?.daily||0)+1};
  profile.activity={...activity,[options.day]:day};return profile;
}
function transactDailyRoutine(expected,words,change) {
  const profile=loadProfile(),current=profile.routineSession,options=dailyRoutineOptions(profile);
  if(!current||current.day!==options.day)return loadOrCreateDailyRoutine(words,{progress:profile.progress,meta:profile.meta});
  if(current.id!==expected?.id||current.revision!==expected?.revision||current.createdAt!==expected.createdAt)return routineReturn(profile);
  const before=JSON.parse(JSON.stringify(profile));
  const changed=change(profile,current,options);
  if(!changed)return routineReturn(profile);
  if(!saveProfile(changed))return routineReturn(before,'Sauvegarde impossible. Ta réponse n’a pas été enregistrée ; réessaie.');
  return routineReturn(changed);
}
function commitDailyRoutine(session,questionId,result,words) {
  return transactDailyRoutine(session,words,(profile,current,options)=>{
    const question=current.questions[current.index];if(!question)return null;
    const stale=!AtelierRoutine.compatible(question,words)||question.options&&isReportedQcm(question.word);
    const next=AtelierRoutine.answer(current,questionId,result.reported?{...result,neutral:true}:stale?{ok:true,neutral:true,reason:'content-changed'}:result);
    if(!next.accepted)return null;
    gradeRoutineProfile(profile,question,next.result,options);
    profile.routineSession=question.format==='discover'&&!next.result.neutral?AtelierRoutine.advance(next.session):next.session;
    if(next.session.status==='stopped-errors')profile.dailyDone=options.day;
    return profile;
  });
}
function continueDailyRoutine(session,words,questionId=session.feedback?.questionId) {
  return transactDailyRoutine(session,words,(profile,current,options)=>{
    if(current.feedback?.questionId!==questionId)return null;
    const next=AtelierRoutine.advance(current);if(next===current)return null;
    if(next.status==='completed'){
      profile.dailyDone=options.day;
      if(!next.bonusAwarded&&next.results.some(r=>r.evaluated&&!r.neutral)){
        const bonus=ROUTINE_COMPLETION_BONUS;profile.meta={...profile.meta,xp:(profile.meta.xp||0)+bonus};
        const a=profile.activity[options.day]||{answers:0,correct:0,xp:0,modes:{}};
        profile.activity={...profile.activity,[options.day]:{...a,xp:(a.xp||0)+bonus}};next.bonusAwarded=true;
      }
    }
    profile.routineSession=next;return profile;
  });
}
function saveDailyRoutineDraft(session,draft,words,questionId=session.questions[session.index]?.id) {
  return transactDailyRoutine(session,words,(profile,current,options)=>{
    const q=current.questions[current.index];if(!q||q.id!==questionId)return null;
    const next=AtelierRoutine.edit(current,q.id,draft);if(next===current)return null;
    if(draft.hinted&&!current.draft?.hinted&&q.expectedIndependent&&AtelierRoutine.compatible(q,words)&&profile.progress[q.word.id]){
      profile.progress={...profile.progress,[q.word.id]:AtelierRoutine.recordLearning(profile.progress[q.word.id],{kind:'exposure',assisted:true},options)};
    }
    profile.routineSession=next;return profile;
  });
}
function saveDailyRoutineTime(session,elapsedMs,words,finish=false) {
  return transactDailyRoutine(session,words,(profile,current,options)=>{
    const next=AtelierRoutine.tick(current,elapsedMs);if(finish){next.status='stopped-time';profile.dailyDone=options.day;}next.revision++;profile.routineSession=next;return profile;
  });
}

function routineSummary(log,state) {
  const words=uniqueById(log.map(e=>e.word));
  return {assisted:log.filter(e=>e.ok&&e.kind==="recall"&&e.assisted&&!e.neutral).length,
    independent:log.filter(e=>e.ok&&e.kind==="recall"&&!e.assisted&&!e.neutral).length,
    tomorrow:words.filter(w=>AtelierLearning.normalize(readP(state,w.id),localDateKey()).phase==="active"),
    difficulties:words.filter(w=>log.some(e=>e.word.id===w.id&&!e.ok&&!e.neutral))};
}

const MILESTONES = [
  { key:"streak3",    check:(s,_)=>s.meta.streak>=3,   icon:"🔥", text:"3 jours de suite !" },
  { key:"streak7",    check:(s,_)=>s.meta.streak>=7,   icon:"🔥🔥", text:"7 jours de suite !" },
  { key:"streak30",   check:(s,_)=>s.meta.streak>=30,  icon:"💥", text:"30 jours d'affilée !" },
  { key:"mastered10", check:(s,w)=>w.filter(x=>wordStatus(s,x)==="Maîtrisé").length>=10,  icon:"🎓", text:"10 mots maîtrisés !" },
  { key:"mastered50", check:(s,w)=>w.filter(x=>wordStatus(s,x)==="Maîtrisé").length>=50,  icon:"🏆", text:"50 mots maîtrisés !" },
  { key:"mastered100",check:(s,w)=>w.filter(x=>wordStatus(s,x)==="Maîtrisé").length>=100, icon:"🌟", text:"100 mots maîtrisés !" },
  { key:"xp500",  check:(s,_)=>s.meta.xp>=500,  icon:"⚡", text:"500 XP gagnés !" },
  { key:"xp2000", check:(s,_)=>s.meta.xp>=2000, icon:"⚡⚡", text:"2000 XP !" }
];

function checkMilestones(state, words) {
  const seen = loadSeenMilestones();
  for (const m of MILESTONES) {
    if (!seen.includes(m.key) && m.check(state, words)) {
      saveSeenMilestone(m.key);
      return m;
    }
  }
  return null;
}

// ─── DESIGN TOKENS ────────────────────────────────────────────────────────────
const C = {
  bg:"#F2F2F7", surface:"rgba(255,255,255,0.88)", solid:"#FFFFFF",
  border:"rgba(0,0,0,0.08)", text:"#1C1C1E", sub:"#6E6E73", ter:"#AEAEB2",
  blue:"#007AFF", green:"#34C759", orange:"#FF9500", red:"#FF3B30",
  purple:"#AF52DE", indigo:"#5856D6", teal:"#5AC8FA"
};
const THEME_COLOR = {
  Argumentation:C.orange, "Littérature":C.purple, "Spiritualité":C.indigo,
  "Écologie":C.green, "Droit & Politique":C.red, Psychologie:C.teal,
  Philosophie:C.blue, Vocabulaire:C.sub,
  "Figures de style":C.indigo, "Figures d'image":C.purple, Substitution:C.teal, Intensité:C.orange,
  "Atténuation":C.green, "Ironie & implicite":C.red, Opposition:C.indigo, Construction:C.blue,
  "Répétition":C.purple, "Sonorités":C.teal, "Rythme & syntaxe":C.orange
};
const STATUS_COLOR = {
  Nouveau:C.blue, "En cours":C.orange, "À revoir":C.red, Fragile:C.orange, "Maîtrisé":C.green
};

// ─── UI ATOMS ─────────────────────────────────────────────────────────────────
const Pill = ({label, color}) => (
  <span style={{display:"inline-flex",alignItems:"center",padding:"3px 10px",borderRadius:20,fontSize:11,fontWeight:600,letterSpacing:0.3,background:(color||C.blue)+"18",color:color||C.blue,border:`1px solid ${(color||C.blue)}30`,whiteSpace:"nowrap"}}>{label}</span>
);

const Card = ({children, style, className}) => (
  <div className={className} style={{background:C.surface,backdropFilter:"blur(20px)",WebkitBackdropFilter:"blur(20px)",border:`1px solid ${C.border}`,borderRadius:18,boxShadow:"0 2px 20px rgba(0,0,0,0.06)",padding:"20px 22px",...style}}>{children}</div>
);

const Btn = ({label, variant="default", onClick, disabled, full, small, icon}) => {
  const s = {
    default:{background:"rgba(0,0,0,0.06)",color:C.text},
    primary:{background:C.blue,color:"#fff"},
    success:{background:C.green,color:"#fff"},
    danger: {background:C.red, color:"#fff"},
    ghost:  {background:"transparent",color:C.blue,border:`1.5px solid ${C.blue}40`}
  }[variant] || {};
  return (
    <button onClick={onClick} disabled={disabled} style={{
      ...s,padding:small?"7px 14px":"11px 20px",borderRadius:12,border:s.border||"none",
      fontSize:small?13:15,fontWeight:600,cursor:disabled?"not-allowed":"pointer",
      opacity:disabled?0.45:1,transition:"all 0.12s ease",width:full?"100%":"auto",
      display:"flex",alignItems:"center",justifyContent:"center",gap:6
    }}>{icon&&<span>{icon}</span>}{label}</button>
  );
};

const Bar = ({value, color}) => (
  <div style={{height:6,background:"rgba(0,0,0,0.07)",borderRadius:99,overflow:"hidden"}}>
    <div style={{height:"100%",borderRadius:99,background:color||C.blue,width:`${Math.min(100,Math.max(0,value))}%`,transition:"width 0.4s ease"}}/>
  </div>
);

function ProgressMeter({value,max,label,color=C.blue}) {
  const limit=Math.max(1,Number(max)||1);
  const current=Math.min(limit,Math.max(0,Number(value)||0));
  return <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={limit} aria-valuenow={current}
    style={{width:"100%",height:10,borderRadius:99,background:"#E5E5EA",overflow:"hidden"}}>
    <div style={{height:"100%",width:`${current/limit*100}%`,background:color,borderRadius:99,transition:"width 0.2s ease"}}/>
  </div>;
}

const ExampleBlock = ({word, showLabel=true, fontSize=15, cloze=false, exampleIndex=null}) => {
  // Si exampleIndex est fourni, on fixe l'exemple à cet index (0 ou 1) plutôt que de le tirer au sort.
  const text = useMemo(() => {
    if (exampleIndex !== null) return getExampleByIndex(word, exampleIndex, cloze);
    return getExampleText(word, cloze);
  }, [word.id, cloze, exampleIndex]);

  return (
    <div style={{background:`${C.blue}07`,borderLeft:`4px solid ${C.blue}`,borderRadius:"0 14px 14px 0",padding:"14px 16px",margin:"12px 0"}}>

      {showLabel && <p style={{fontSize:11,fontWeight:700,color:C.blue,textTransform:"uppercase",letterSpacing:0.8,margin:"0 0 6px"}}>Exemple en contexte</p>}

      <p style={{fontSize,color:C.text,fontStyle:"italic",lineHeight:1.7,margin:0}}>{text}</p>

    </div>
  );
};
function WordTitle({children, size=38}) {
  return <div className="word-title" style={{fontSize:size,fontWeight:800,color:C.text,letterSpacing:-1.3,marginBottom:14,lineHeight:1.05}}>{children}</div>;
}

function ConfusionBlock({word, words, compact=false}) {
  const items = useMemo(()=>getConfusionItems(word, words || [], compact ? 2 : 3), [word, words, compact]);
  if (!items.length) return null;
  return (
    <div style={{background:`${C.orange}08`,border:`1px solid ${C.orange}24`,borderRadius:14,padding:compact?"10px 12px":"12px 14px",margin:"12px 0"}}>
      <p style={{fontSize:11,fontWeight:800,color:C.orange,textTransform:"uppercase",letterSpacing:0.8,margin:"0 0 8px"}}>À comparer</p>
      <div style={{display:"flex",flexDirection:"column",gap:8}}>
        {items.map((item,i)=>{
          const mainInfo = item.difference || item.compact || item.definition;
          const secondaryInfo = !compact && item.definition && item.definition !== mainInfo ? item.definition : "";
          if (!mainInfo) return null;
          return (
            <div key={`${item.word}-${i}`} style={{fontSize:13,color:C.sub,lineHeight:1.45}}>
              <p style={{margin:0}}><strong style={{color:C.text}}>{item.word}</strong> — {mainInfo}</p>
              {secondaryInfo && <p style={{fontSize:12,color:C.ter,margin:"3px 0 0",lineHeight:1.45}}>{secondaryInfo}</p>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ActivityHeatmap({days=21}) {
  const items = recentActivityDays(days);
  const maxAnswers = Math.max(1, ...items.map(d=>d.answers || 0));
  return (
    <div style={{display:"grid",gridTemplateColumns:`repeat(${days}, 1fr)`,gap:4,alignItems:"end"}}>
      {items.map(d=>{
        const active = (d.answers || 0) > 0;
        const alpha = active ? 0.18 + 0.52 * ((d.answers || 0) / maxAnswers) : 0.07;
        return (
          <div key={d.key} title={`${d.key} · ${d.answers||0} réponse(s)`} style={{height:18,borderRadius:5,background:active?`rgba(52,199,89,${alpha})`:"rgba(0,0,0,0.06)",border:`1px solid ${active?"rgba(52,199,89,0.28)":"rgba(0,0,0,0.04)"}`}} />
        );
      })}
    </div>
  );
}

function SessionButton({title, subtitle, icon, color=C.blue, onClick}) {
  return (
    <button onClick={onClick} style={{textAlign:"left",background:C.solid,border:`1.5px solid ${color}30`,borderRadius:16,padding:"14px 15px",cursor:"pointer",boxShadow:"0 1px 10px rgba(0,0,0,0.04)"}}>
      <div style={{display:"flex",gap:10,alignItems:"flex-start"}}>
        <span style={{fontSize:22,background:`${color}12`,color,borderRadius:12,width:36,height:36,display:"inline-flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>{icon}</span>
        <div>
          <p style={{fontSize:15,fontWeight:800,color:C.text,margin:"0 0 3px"}}>{title}</p>
          <p style={{fontSize:12,color:C.sub,lineHeight:1.45,margin:0}}>{subtitle}</p>
        </div>
      </div>
    </button>
  );
}

// ─── MILESTONE TOAST ──────────────────────────────────────────────────────────
function MilestoneToast({milestone, onDone}) {
  useEffect(() => {
    const t = setTimeout(onDone, 3200);
    return () => clearTimeout(t);
  }, [onDone]);
  return (
    <div style={{position:"fixed",top:"calc(24px + env(safe-area-inset-top))",left:"50%",transform:"translateX(-50%)",zIndex:200,
      background:C.solid,borderRadius:20,padding:"16px 28px",boxShadow:"0 8px 40px rgba(0,0,0,0.18)",
      display:"flex",alignItems:"center",gap:14,animation:"fadeSlideIn 0.4s ease",minWidth:260,
      border:`1px solid ${C.border}`}}>
      <span style={{fontSize:36,animation:"pop 0.4s ease"}}>{milestone.icon}</span>
      <div>
        <p style={{fontSize:13,fontWeight:700,color:C.sub,margin:"0 0 2px"}}>Objectif atteint</p>
        <p style={{fontSize:16,fontWeight:800,color:C.text,margin:0}}>{milestone.text}</p>
      </div>
    </div>
  );
}

// ─── MOT DU JOUR ──────────────────────────────────────────────────────────────
function MotDuJour({word, state}) {
  const [expanded, setExpanded] = useState(false);
  if (!word) return null;
  const status = wordStatus(state, word);
  return (
    <div style={{background:`linear-gradient(135deg, ${C.blue}14 0%, ${C.purple}10 100%)`,border:`1px solid ${C.blue}25`,borderRadius:18,padding:"18px 20px",marginBottom:4,cursor:"pointer"}} onClick={()=>setExpanded(e=>!e)}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:14}}>
        <div style={{minWidth:0}}>
          <p style={{fontSize:11,fontWeight:700,color:C.blue,textTransform:"uppercase",letterSpacing:1.2,margin:"0 0 4px"}}>Mot du jour</p>
          <p className="word-title" style={{fontSize:26,fontWeight:800,color:C.text,letterSpacing:-0.8,margin:"0 0 2px",lineHeight:1.1}}>{word.word}</p>
          <p style={{fontSize:13,color:C.sub,margin:0,lineHeight:1.45}}>{word.compact}</p>
        </div>
        <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:6,flexShrink:0}}>
          <Pill label={status} color={STATUS_COLOR[status]}/>
          <span style={{fontSize:18,color:C.sub}}>{expanded?"▲":"▼"}</span>
        </div>
      </div>
      {expanded && (
        <div style={{marginTop:12,animation:"fadeSlideIn 0.25s ease"}}>
          <ExampleBlock word={word} />
        </div>
      )}
    </div>
  );
}

// ─── MODALS ───────────────────────────────────────────────────────────────────
function ImportModal({open, onClose, onImport, currentCount}) {
  const [text,setText] = useState("");
  const [feedback,setFeedback] = useState(null);
  if (!open) return null;

  const requestClose = () => {
    if (text.trim() && !window.confirm("Fermer l'import ? Le contenu saisi sera perdu.")) return;
    onClose();
    setText("");
    setFeedback(null);
  };

  const handleFile = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = ev => setText(String(ev.target.result || ""));
    r.readAsText(f, "UTF-8");
  };

  const handleImport = () => {
    try {
      const parsed = JSON.parse(text);
      if (extractProfilePayload(parsed)) {
        setFeedback({type:"error",msg:"Ce fichier est un profil de progression. Utilise plutot Stats -> Importer profil."});
        return;
      }
      const error = validateVocabArray(parsed);
      if (error) { setFeedback({type:"error",msg:error}); return; }
      const ok = saveImportedWords(parsed);
      if (!ok) { setFeedback({type:"error",msg:"Erreur de sauvegarde. Le stockage local est peut-être plein."}); return; }
      setFeedback({type:"ok",msg:`${parsed.length} mots importés.`});
      setTimeout(()=>{ onImport(parsed); onClose(); setText(""); setFeedback(null); }, 500);
    } catch(e) { setFeedback({type:"error",msg:`JSON invalide : ${e.message}`}); }
  };

  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.5)",backdropFilter:"blur(8px)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:100,padding:16}} onClick={requestClose}>
      <div style={{background:C.solid,borderRadius:20,padding:24,maxWidth:520,width:"100%",maxHeight:"85vh",overflowY:"auto",boxShadow:"0 24px 64px rgba(0,0,0,0.25)"}} onClick={e=>e.stopPropagation()}>
        <h2 style={{fontSize:22,fontWeight:800,color:C.text,margin:"0 0 6px"}}>Importer mon vocabulaire</h2>
        <p style={{fontSize:14,color:C.sub,lineHeight:1.5,margin:"0 0 16px"}}>Actuellement : <strong>{currentCount} mots</strong>.<br/><span style={{color:C.green,fontWeight:600}}>Les mots importés s'ajoutent à ta liste et restent sauvegardés. Un mot déjà présent garde sa fiche actuelle.</span></p>
        <label style={{display:"flex",alignItems:"center",gap:10,padding:"10px 14px",borderRadius:12,border:`1.5px dashed ${C.blue}60`,cursor:"pointer",marginBottom:12,background:`${C.blue}06`,color:C.blue,fontWeight:600,fontSize:14}}>
          Charger le fichier .json directement
          <input type="file" accept=".json,application/json" onChange={handleFile} style={{display:"none"}}/>
        </label>
        <p style={{fontSize:12,color:C.ter,textAlign:"center",marginBottom:8}}>— ou coller le contenu JSON —</p>
        <textarea value={text} onChange={e=>setText(e.target.value)} placeholder='[{"word":"...","definition":"...","definition_compacte":"...","example":"..."}, ...]'
          style={{width:"100%",minHeight:140,padding:"12px 14px",borderRadius:12,border:`1.5px solid ${C.border}`,fontSize:16,color:C.text,fontFamily:"ui-monospace,Menlo,monospace",resize:"vertical",outline:"none",background:"#F8F8FA"}}/>
        {feedback&&<p style={{fontSize:14,fontWeight:600,color:feedback.type==="ok"?C.green:C.red,marginTop:10}}>{feedback.msg}</p>}
        <div style={{display:"flex",gap:10,marginTop:16,justifyContent:"flex-end"}}>
          <Btn label="Annuler" variant="ghost" onClick={requestClose}/>
          <Btn label="Importer" variant="primary" onClick={handleImport} disabled={!text.trim()}/>
        </div>
        <div style={{marginTop:16,padding:"12px 14px",background:`${C.blue}08`,borderRadius:12,fontSize:12,color:C.sub,lineHeight:1.6}}>
          Format attendu : tableau JSON contenant au minimum un champ <code>word</code> par entrée. Champs recommandés : <code>definition_courte</code>, <code>definition</code>, <code>example_1</code>, <code>example_cloze_1</code>, <code>example_2</code>, <code>example_cloze_2</code>, <code>confusions</code>, <code>memory_tip</code>, <code>etymology</code>.
        </div>
      </div>
    </div>
  );
}

function SyncModal({open,onClose,onImportProgress}) {
  const [text,setText] = useState("");
  const [feedback,setFeedback] = useState(null);
  if (!open) return null;

  const requestClose = () => {
    if (text.trim() && !window.confirm("Fermer l'import ? Le contenu chargé sera perdu.")) return;
    onClose(); setText(""); setFeedback(null);
  };

  const handleFile = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = ev => setText(String(ev.target.result || ""));
    r.readAsText(f,"UTF-8");
  };

  const handleImport = () => {
    try {
      const parsed = JSON.parse(text);
      if (!extractProfilePayload(parsed)) { setFeedback({type:"error",msg:"Fichier de profil invalide : progression ou metadonnees introuvables."}); return; }
      onImportProgress(parsed);
      setFeedback({type:"ok",msg:"Profil importé."});
      setTimeout(()=>{ onClose(); setText(""); setFeedback(null); }, 500);
    } catch(e) { setFeedback({type:"error",msg:`JSON invalide : ${e.message}`}); }
  };

  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.5)",backdropFilter:"blur(8px)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:100,padding:16}} onClick={requestClose}>
      <div style={{background:C.solid,borderRadius:20,padding:24,maxWidth:500,width:"100%",boxShadow:"0 24px 64px rgba(0,0,0,0.25)"}} onClick={e=>e.stopPropagation()}>
        <h2 style={{fontSize:20,fontWeight:800,color:C.text,marginBottom:8}}>Synchroniser le profil</h2>
        <p style={{fontSize:14,color:C.sub,lineHeight:1.6,marginBottom:16}}>
          Sur cet appareil : Stats → Exporter profil. Sur l'autre appareil : importer le fichier ci-dessous. Le profil contient la progression complète, les compteurs de reconnaissance/rappel, les sources ajoutées et l'activité récente.
        </p>
        <label style={{display:"flex",alignItems:"center",gap:10,padding:"10px 14px",borderRadius:12,border:`1.5px dashed ${C.blue}60`,cursor:"pointer",marginBottom:12,background:`${C.blue}06`,color:C.blue,fontWeight:600,fontSize:14}}>
          Charger le fichier de profil
          <input type="file" accept=".json,application/json" onChange={handleFile} style={{display:"none"}}/>
        </label>
        {text&&<p style={{fontSize:12,color:C.green,marginBottom:8}}>Fichier chargé</p>}
        {feedback&&<p style={{fontSize:14,fontWeight:600,color:feedback.type==="ok"?C.green:C.red,marginBottom:8}}>{feedback.msg}</p>}
        <div style={{display:"flex",gap:10,justifyContent:"flex-end",marginTop:8}}>
          <Btn label="Annuler" variant="ghost" onClick={requestClose}/>
          <Btn label="Importer le profil" variant="primary" onClick={handleImport} disabled={!text.trim()}/>
        </div>
      </div>
    </div>
  );
}

function SourcesModal({open,onClose,sources,onAddSource,onRemoveSource,onToggleSource,onReloadSources,status,duplicateCount}) {
  const [url,setUrl] = useState("");
  const [label,setLabel] = useState("");
  const [feedback,setFeedback] = useState(null);
  if (!open) return null;

  const reset = () => { setUrl(""); setLabel(""); setFeedback(null); };
  const requestClose = () => { reset(); onClose(); };

  const handleAdd = () => {
    const cleanUrl = normalizeRawGistUrl(url);
    if (!cleanUrl || !/^https?:\/\//i.test(cleanUrl)) {
      setFeedback({type:"error", msg:"Entre une URL raw valide commençant par https://."});
      return;
    }
    if ((sources || []).some(s => normalizeRawGistUrl(s.url) === cleanUrl)) {
      setFeedback({type:"error", msg:"Cette source est déjà ajoutée."});
      return;
    }
    const src = normalizeVocabSource({ url: cleanUrl, label: label || "Vocabulaire additionnel", enabled: true });
    onAddSource(src);
    setFeedback({type:"ok", msg:"Source ajoutée. Elle va être chargée automatiquement."});
    setUrl(""); setLabel("");
  };

  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.5)",backdropFilter:"blur(8px)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:100,padding:16}} onClick={requestClose}>
      <div style={{background:C.solid,borderRadius:20,padding:24,maxWidth:640,width:"100%",maxHeight:"86vh",overflowY:"auto",boxShadow:"0 24px 64px rgba(0,0,0,0.25)"}} onClick={e=>e.stopPropagation()}>
        <h2 style={{fontSize:21,fontWeight:850,color:C.text,margin:"0 0 8px"}}>Sources de vocabulaire</h2>
        <p style={{fontSize:14,color:C.sub,lineHeight:1.55,margin:"0 0 16px"}}>
          Ajoute une URL raw de Gist ou de fichier JSON. Les sources sont fusionnées dans l'ordre : corpus principal d'abord, puis sources additionnelles. En cas de doublon, la première entrée est conservée et la suivante est ignorée.
        </p>

        <div style={{display:"grid",gridTemplateColumns:"1fr",gap:8,marginBottom:14}}>
          <input value={label} onChange={e=>setLabel(e.target.value)} placeholder="Nom de la source, ex. Philosophie" style={{padding:"11px 13px",borderRadius:12,border:`1.5px solid ${C.border}`,fontSize:16,outline:"none",background:C.solid,color:C.text}} />
          <input value={url} onChange={e=>setUrl(e.target.value)} placeholder="URL raw du Gist, ex. https://gist.githubusercontent.com/.../raw/" style={{padding:"11px 13px",borderRadius:12,border:`1.5px solid ${C.border}`,fontSize:16,outline:"none",background:C.solid,color:C.text}} />
          <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
            <Btn label="Ajouter la source" variant="primary" onClick={handleAdd} disabled={!url.trim()} />
            <Btn label={status==="loading"?"Chargement…":"Recharger les sources"} variant="ghost" onClick={onReloadSources} disabled={status==="loading" || !(sources||[]).length} />
          </div>
          {feedback && <p style={{fontSize:13,fontWeight:700,color:feedback.type==="ok"?C.green:C.red,margin:0}}>{feedback.msg}</p>}
        </div>

        <div style={{display:"flex",flexDirection:"column",gap:8}}>
          {(sources || []).length === 0 ? (
            <div style={{padding:"14px 16px",borderRadius:14,background:"rgba(0,0,0,0.035)",color:C.sub,fontSize:13,lineHeight:1.5}}>Aucune source additionnelle pour l'instant. Le vocabulaire principal reste chargé depuis l'URL configurée dans l'app.</div>
          ) : sources.map(src => (
            <div key={src.id} style={{padding:"12px 14px",borderRadius:14,border:`1px solid ${C.border}`,background:C.surface}}>
              <div style={{display:"flex",justifyContent:"space-between",gap:12,alignItems:"flex-start"}}>
                <div style={{minWidth:0}}>
                  <p style={{fontSize:14,fontWeight:800,color:C.text,margin:"0 0 3px"}}>{src.label}</p>
                  <p style={{fontSize:12,color:C.sub,margin:0,lineHeight:1.45,overflowWrap:"anywhere"}}>{src.url}</p>
                  <p style={{fontSize:11,color:src.lastError?C.red:C.ter,margin:"5px 0 0",lineHeight:1.4}}>
                    {src.lastError ? `Erreur : ${src.lastError}` : src.lastLoadedAt ? `Dernier chargement : ${new Date(src.lastLoadedAt).toLocaleString("fr-FR")}` : "Pas encore chargée"}
                  </p>
                </div>
                <div style={{display:"flex",gap:6,flexShrink:0,flexWrap:"wrap",justifyContent:"flex-end"}}>
                  <Btn label={src.enabled?"Désactiver":"Activer"} variant="ghost" small onClick={()=>onToggleSource(src.id)} />
                  <Btn label="Supprimer" variant="ghost" small onClick={()=>onRemoveSource(src.id)} />
                </div>
              </div>
            </div>
          ))}
        </div>

        {duplicateCount > 0 && (
          <p style={{fontSize:12,color:C.orange,lineHeight:1.45,margin:"12px 0 0"}}>{duplicateCount} doublon{duplicateCount>1?"s":""} ignoré{duplicateCount>1?"s":""} : seule la première entrée est comptabilisée.</p>
        )}
        <div style={{display:"flex",justifyContent:"flex-end",marginTop:16}}>
          <Btn label="Fermer" variant="primary" onClick={requestClose}/>
        </div>
      </div>
    </div>
  );
}

function ResetModal({open,onClose,onConfirm}) {
  if (!open) return null;
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.5)",backdropFilter:"blur(8px)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:100,padding:16}} onClick={onClose}>
      <div style={{background:C.solid,borderRadius:20,padding:28,maxWidth:380,width:"100%",boxShadow:"0 24px 64px rgba(0,0,0,0.25)"}} onClick={e=>e.stopPropagation()}>
        <h2 style={{fontSize:20,fontWeight:800,color:C.red,marginBottom:10}}>Réinitialiser la progression ?</h2>
        <p style={{fontSize:14,color:C.sub,lineHeight:1.6,marginBottom:20}}>Cela supprimera XP, maîtrise, dates, objectifs déjà affichés et statut de routine du jour. Le vocabulaire importé sera conservé.</p>
        <div style={{display:"flex",gap:10,justifyContent:"flex-end"}}>
          <Btn label="Annuler" variant="ghost" onClick={onClose}/>
          <Btn label="Réinitialiser" variant="danger" onClick={onConfirm}/>
        </div>
      </div>
    </div>
  );
}

// ─── TAB BAR ──────────────────────────────────────────────────────────────────
const TABS = [
  {id:"home",icon:"⌂",label:"Accueil"},
  {id:"daily",icon:"☀️",label:"Routine"},
  {id:"learn",icon:"📚",label:"Révision"},
  {id:"quiz",icon:"⚡️",label:"Quiz"},
  {id:"figures",icon:"✒️",label:"Figures"},
  {id:"library",icon:"🗂",label:"Mots"},
  {id:"stats",icon:"📊",label:"Stats"}
];

function TabBar({active,onSelect,dueCount}) {
  return (
    <div className="app-tabs" role="tablist" aria-label="Navigation principale" style={{display:"flex",gap:2,background:"rgba(255,255,255,0.75)",backdropFilter:"blur(20px)",border:`1px solid ${C.border}`,borderRadius:18,padding:"5px",marginBottom:20}}>
      {TABS.map(t=>(
        <button key={t.id} role="tab" aria-selected={active===t.id} onClick={()=>onSelect(t.id)} style={{
          flex:1,padding:"8px 4px",borderRadius:13,border:"none",
          background:active===t.id?C.blue:"transparent",color:active===t.id?"#fff":C.sub,
          fontSize:11,fontWeight:600,cursor:"pointer",transition:"all 0.18s ease",
          display:"flex",flexDirection:"column",alignItems:"center",gap:2,position:"relative"
        }}>
          <span style={{fontSize:18}}>{t.icon}</span>{t.label}
          {t.id==="learn" && dueCount>0 && (
            <span style={{position:"absolute",top:4,right:6,background:C.red,color:"#fff",borderRadius:10,fontSize:9,fontWeight:800,padding:"1px 5px",lineHeight:"14px"}}>{dueCount}</span>
          )}
        </button>
      ))}
    </div>
  );
}

// ─── DASHBOARD ────────────────────────────────────────────────────────────────
function DailyGoal({meta,goal=5,now=new Date()}) {
  const status = dailyGoalStatus(meta,goal,now);
  return <Card style={{marginBottom:2}}>
    <p style={{fontSize:15,fontWeight:800,color:C.text,marginBottom:8}}>Ton objectif du jour</p>
    <ProgressMeter value={status.count} max={goal} label="Mots travaillés aujourd'hui" color={C.green}/>
    <p aria-live="polite" style={{fontSize:13,color:C.sub,marginTop:8}}>{Math.min(status.count,goal)}/{goal} mots distincts travaillés · {status.completed ? "Objectif atteint !" : "Les erreurs comptent aussi : chaque essai aide à apprendre."}</p>
  </Card>;
}

function Dashboard({words,figures,state,settings=loadProfile().learningSettings,onSettingsChange,now=new Date(),onStartCrossword,onStartShort,onStartDaily,onStartReview,onStartFragile,onStartDue,onStartQuiz,onStartNuance,onStartFigures}) {
  const total = words.length;
  const figuresTotal = figures.length;
  const figuresSeen = figures.filter(w=>readP(state,w.id).seen>0).length;
  const seen = words.filter(w=>readP(state,w.id).seen>0).length;
  const due = words.filter(w=>isDue(state,w)&&readP(state,w.id).seen>0).length;
  const fragile = words.filter(w=>wordStatus(state,w)==="Fragile").length;
  const newCount = words.filter(w=>!readP(state,w.id).seen).length;
  const newToday = Math.min(newCount, dailyNewWordLimit(state, words));
  const mastered = words.filter(w=>wordStatus(state,w)==="Maîtrisé").length;
  const today = loadActivity()[localDateKey()] || {answers:0,correct:0,xp:0};
  const routineDone = loadDailyDone();
  const planned=buildDailySession(state,words,settings);
  const storedRoutine=loadProfile().routineSession;
  const savedRoutine=storedRoutine?.day===dailyRoutineOptions().day?storedRoutine:null;
  const savedWordIds=Array.isArray(savedRoutine?.questions)?savedRoutine.questions.map(q=>q?.word?.id).filter(Boolean):[];
  const plannedCount=savedWordIds.length?new Set(savedWordIds).size:planned.review.length;
  const recommended = fragile > 0 ? "Réviser les mots fragiles" : due > 0 ? "Revoir les mots dus" : routineDone ? "Faire un quiz court" : "Lancer la routine";

  return (
    <div style={{display:"flex",flexDirection:"column",gap:14,animation:"fadeSlideIn 0.25s ease"}}>
      <DailyGoal meta={state.meta} goal={Math.max(1,Math.min(5,plannedCount))} now={now}/>
      <Btn label={routineDone ? "Voir le bilan du jour" : savedRoutine?.results?.length ? "Reprendre ma routine" : "Ma routine du jour"} variant="primary" full onClick={onStartDaily} />
      <Card>
        <p style={{fontSize:16,fontWeight:800,margin:"0 0 8px"}}>Ton rythme · 5 à 10 minutes</p>
        <label style={{fontSize:15,lineHeight:1.5}}>Nouveaux mots par jour
          <select aria-label="Nouveaux mots par jour" value={settings.newPerDay} onChange={e=>onSettingsChange?.(normalizeLearningSettings({newPerDay:e.target.value}))} style={{fontSize:16,padding:10,marginLeft:10,borderRadius:10,border:`1px solid ${C.border}`,background:C.solid}}>
            {[1,2].map(n=><option key={n} value={n}>{n}</option>)}
          </select>
        </label>
        <p style={{fontSize:14,color:C.sub,lineHeight:1.5,margin:"10px 0 0"}}>{savedRoutine?.status==='active'?`Ta séance est préparée : ${plannedCount} mots au total, ${3-savedRoutine.errors} vie${3-savedRoutine.errors>1?'s':''} restante${3-savedRoutine.errors>1?'s':''}. Reprends exactement où tu en étais.`:routineDone?'Ta séance du jour est sauvegardée. Le bilan reste accessible ; les prochaines échéances sont conservées.':`${planned.active.length} mots en apprentissage · ${planned.discover.length} nouveautés · ${planned.due.length} anciennes révisions. Jusqu’à dix mots distincts, sans révision avant son échéance.`}</p>
        {planned.waiting>0&&<p style={{fontSize:13,color:C.sub}}>{planned.waiting} autres mots en cours seront repris à tour de rôle pour garder une séance courte.</p>}
      </Card>
      <Card style={{background:`${C.indigo}08`}}><h3 style={{fontSize:18,margin:"0 0 6px"}}>🧩 Mots croisés</h3><p style={{fontSize:14,color:C.sub,lineHeight:1.5,margin:"0 0 12px"}}>Retrouve tes mots dans une petite grille. Une découverte guidée est proposée si les mots sont nouveaux.</p><Btn label="Jouer aux mots croisés" full onClick={onStartCrossword}/></Card>
      <Card style={{background:`linear-gradient(135deg, ${C.blue}12 0%, ${C.purple}09 100%)`}}>
        <p style={{fontSize:11,fontWeight:800,color:C.blue,textTransform:"uppercase",letterSpacing:1,margin:"0 0 6px"}}>Aujourd'hui</p>
        <h2 style={{fontSize:24,fontWeight:850,color:C.text,letterSpacing:-0.8,margin:"0 0 8px"}}>{recommended}</h2>
        <p style={{fontSize:14,color:C.sub,lineHeight:1.55,margin:"0 0 16px"}}>
          {due} mot{due>1?"s":""} à revoir · {fragile} fragile{fragile>1?"s":""} · {newToday} nouveau{newToday>1?"x":""} prévu{newToday>1?"s":""} aujourd'hui.
        </p>
        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8,marginBottom:16}}>
          <div><p style={{fontSize:20,fontWeight:850,color:C.text,margin:0}}>{seen}</p><p style={{fontSize:11,color:C.sub,margin:0}}>vus</p></div>
          <div><p style={{fontSize:20,fontWeight:850,color:C.green,margin:0}}>{mastered}</p><p style={{fontSize:11,color:C.sub,margin:0}}>maîtrisés</p></div>
          <div><p style={{fontSize:20,fontWeight:850,color:C.orange,margin:0}}>{today.answers||0}</p><p style={{fontSize:11,color:C.sub,margin:0}}>réponses</p></div>
          <div><p style={{fontSize:20,fontWeight:850,color:C.blue,margin:0}}>{today.xp||0}</p><p style={{fontSize:11,color:C.sub,margin:0}}>XP jour</p></div>
        </div>
        <Btn label={routineDone ? "Routine déjà faite" : "Commencer la routine"} variant="primary" full onClick={onStartDaily} disabled={routineDone}/>
      </Card>

      <Card style={{border:`1px solid ${C.indigo}24`,background:`linear-gradient(135deg, ${C.indigo}10 0%, ${C.purple}08 100%)`}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,flexWrap:"wrap"}}>
          <div style={{minWidth:0}}>
            <p style={{fontSize:11,fontWeight:800,color:C.indigo,textTransform:"uppercase",letterSpacing:1,margin:"0 0 4px"}}>Nouveau corpus</p>
            <h3 style={{fontSize:19,fontWeight:850,color:C.text,margin:"0 0 4px"}}>Figures de style</h3>
            <p style={{fontSize:13,color:C.sub,lineHeight:1.5,margin:0}}>Apprends à reconnaître les procédés dans des exemples, puis à les distinguer par leur effet.</p>
          </div>
          <Btn label="Ouvrir" variant="primary" onClick={onStartFigures}/>
        </div>
      </Card>

      <Card>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,marginBottom:12}}>
          <div>
            <h3 style={{fontSize:16,fontWeight:800,color:C.text,margin:"0 0 3px"}}>Choisir une session</h3>
            <p style={{fontSize:13,color:C.sub,margin:0,lineHeight:1.45}}>Adapte la séance au temps disponible.</p>
          </div>
          <div style={{display:"flex",gap:6,flexWrap:"wrap",justifyContent:"flex-end"}}><Pill label={`${total} mots`} color={C.blue}/><Pill label={`${figuresTotal} figures`} color={C.indigo}/></div>
        </div>
        <div className="choice-grid">
          <SessionButton title="Routine complète" subtitle="Découverte, exercices progressifs et trois vies." icon="☀️" color={C.blue} onClick={onStartDaily}/>
          <SessionButton title="Séance courte" subtitle="Flashcards et rappel de quelques mots." icon="⏱" color={C.blue} onClick={onStartShort}/>
          <SessionButton title="Révision rapide" subtitle="Revoir les mots déjà rencontrés." icon="📚" color={C.purple} onClick={onStartReview}/>
          <SessionButton title="Mots fragiles" subtitle="Priorité aux erreurs récurrentes." icon="⚠" color={C.orange} onClick={onStartFragile}/>
          <SessionButton title="À revoir" subtitle="Répétition espacée des mots dus." icon="↻" color={C.red} onClick={onStartDue}/>
          <SessionButton title="Quiz rapide" subtitle="Association mot-définition." icon="⚡" color={C.green} onClick={onStartQuiz}/>
          <SessionButton title="Mode nuance" subtitle="Distinguer les mots proches." icon="🎯" color={C.indigo} onClick={onStartNuance}/>
          <SessionButton title="Figures de style" subtitle={`${figuresSeen}/${figuresTotal} vues · exemples à identifier.`} icon="✒️" color={C.purple} onClick={onStartFigures}/>
        </div>
      </Card>

      <Card>
        <h3 style={{fontSize:16,fontWeight:800,color:C.text,margin:"0 0 10px"}}>Régularité</h3>
        <ActivityHeatmap days={21}/>
        <p style={{fontSize:12,color:C.ter,lineHeight:1.45,margin:"10px 0 0"}}>Chaque carré représente un jour. Plus il est marqué, plus tu as travaillé ce jour-là.</p>
      </Card>
    </div>
  );
}

// ─── DAILY TAB ────────────────────────────────────────────────────────────────
const STEPS = ["Découverte", "Association", "Contexte", "Rappel actif", "Boss"];
const ROUTINE_COMPLETION_BONUS = 15;

function LearningFeedback({word,chosen=null}) {
  const f=learningFeedbackContent(word,chosen);
  return <aside aria-live="polite" style={{padding:14,borderRadius:14,background:`${C.blue}08`,marginBottom:12}}>
    <p style={{fontWeight:800,margin:"0 0 8px"}}>Réponse : {word.word}</p>
    <p style={{fontSize:14,lineHeight:1.6}}>{f.definition}</p>
    {f.example&&<p style={{fontStyle:"italic",lineHeight:1.6}}>Exemple : {f.example}</p>}
    {f.difference&&<p><strong>À distinguer de {chosen.word} : </strong>{f.difference}</p>}
    {f.memoryTip&&<p><strong>Pour retenir : </strong>{f.memoryTip}</p>}
    {f.etymology&&<p style={{fontSize:13,color:C.sub}}>Origine : {f.etymology}</p>}
  </aside>;
}

function StepDiscover({word,words,shown,setShown,onNext}) {
  return (
    <div>
      <div style={{display:"flex",gap:6,marginBottom:12,flexWrap:"wrap"}}>
        <Pill label={word.nature} color={C.purple}/>
        <Pill label={word.theme} color={THEME_COLOR[word.theme]}/>
        <Pill label={word.level} color={C.sub}/>
      </div>
      <WordTitle>{word.word}</WordTitle>
        <>
          <p style={{fontSize:18,color:C.text,fontWeight:700,marginBottom:6}}>{word.compact}</p>
          <p style={{fontSize:14,color:C.sub,lineHeight:1.65,marginBottom:12}}>{word.definition}</p>
          <ExampleBlock word={word} exampleIndex={0}/>
          {normalizeConfusions(word.confusions).length>0&&<ConfusionBlock word={word} words={words} compact />}
          <Btn label="J'ai compris · continuer" variant="success" full onClick={onNext}/>
        </>
    </div>
  );
}

function GuidedRecall({word,level=1,context=false,exampleIndex=0,kind="recall",onAnswer}) {
  const [value,setValue]=useState("");
  const [hinted,setHinted]=useState(false);
  const [result,setResult]=useState(null);
  const source=context?(contextAnswer(word,exampleIndex)||word.examples.map((_,i)=>contextAnswer(word,i)).find(Boolean)||null):null;
  const expected=source?.answer||word.word;
  const guided=context?Math.min(2,level):level;
  const effective=hinted?Math.min(1,guided):guided;
  const assisted=guided<3||hinted||context;
  const submit=()=>{if(result||!value.trim())return;const ok=guidedAnswerMatches(value,word,source);setResult({ok,assisted,kind:source?"context":kind});haptic(ok?"correct":"wrong");};
  return <div>
    <p style={{fontSize:13,color:C.sub,lineHeight:1.5,margin:"0 0 12px"}}>{source?"Retrouve le mot étudié dans cette phrase. Le sens et les lettres te guident.":guided<3?"Complète le mot étudié. Tu peux t’aider des lettres.":"Retrouve le mot étudié à partir de son sens. Un indice reste disponible."}</p>
    <p style={{fontSize:18,fontWeight:700,lineHeight:1.5,margin:"0 0 12px"}}>{word.definition||word.compact}</p>
    {source&&<p style={{fontSize:18,lineHeight:1.65,padding:14,borderRadius:14,background:`${C.blue}08`}}>{source.prompt}</p>}
    <p aria-label="Lettres du mot" style={{fontSize:24,fontWeight:800,letterSpacing:2,overflowWrap:"anywhere",margin:"12px 0"}}>{recallPattern(expected,effective)}</p>
    {source&&<p style={{fontSize:13,color:C.sub}}>Le mot de base ou sa forme dans la phrase sont acceptés.</p>}
    <input aria-label="Ta réponse" value={value} onChange={e=>setValue(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.nativeEvent?.isComposing)submit();}} disabled={!!result}
      autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck={false} placeholder="Écris le mot…"
      style={{width:"100%",boxSizing:"border-box",padding:"13px 14px",fontSize:18,border:`1.5px solid ${C.border}`,borderRadius:13,marginBottom:12,background:C.solid,color:C.text}}/>
    {!result?<>
      <Btn label="Valider" variant="primary" full onClick={submit} disabled={!value.trim()}/>
      <div style={{display:"flex",gap:8,flexWrap:"wrap",marginTop:10}}>
        <Btn label="Indice" small variant="ghost" onClick={()=>setHinted(true)} disabled={hinted}/>
        <Btn label="Revoir le mot" small variant="ghost" onClick={()=>setResult({ok:true,assisted:true,neutral:true,revealed:true,kind:context?"context":kind})}/>
        {guided>=3&&<Btn label="Autre réponse possible" small variant="ghost" onClick={()=>setResult({ok:true,assisted:true,neutral:true,revealed:true,kind})}/>}
      </div>
    </>:<div aria-live="polite">
      <p style={{fontSize:16,fontWeight:800,color:result.neutral?C.blue:result.ok?C.green:C.orange}}>{result.neutral?"Reprenons le mot ensemble.":result.ok?result.assisted?"Bien retrouvé avec de l’aide ✓":"Retrouvé sans aide ✓":"Ce mot mérite une nouvelle rencontre."}</p>
      {source&&<p style={{fontSize:17,lineHeight:1.6}}>{source.full}</p>}
      <LearningFeedback word={word}/>
      <Btn label="Continuer" variant="primary" full onClick={()=>onAnswer(result)}/>
    </div>}
  </div>;
}

function SafeRecallFallback({word, onAnswer}) {
  return <LearningCard word={word} onAnswer={onAnswer}/>;
}
function LearningCard({word,onAnswer}) {
  const [revealed,setRevealed]=useState(false);
  const [practice,setPractice]=useState(false);
  if(practice)return <GuidedRecall word={word} level={1} kind="meaning" onAnswer={r=>onAnswer(r.ok,"guided",r)}/>;
  return <div>
    <p style={{fontSize:13,color:C.sub}}>Revois le sens du mot. Aucun mot à saisir ici.</p>
    <h2 style={{fontSize:28,overflowWrap:"anywhere"}}>{word.word}</h2>
    {!revealed?<Btn label="Voir le sens et l’exemple" variant="primary" full onClick={()=>setRevealed(true)}/>:<>
      <LearningFeedback word={word}/>
      <Btn label="Je comprends le sens" variant="primary" full onClick={()=>onAnswer(true,"recog",{kind:"meaning",assisted:true})}/>
      <Btn label="À revoir tranquillement" variant="ghost" full onClick={()=>onAnswer(true,"discover",{kind:"discover",assisted:true})}/>
      <Btn label="Essayer avec un indice" variant="ghost" full onClick={()=>setPractice(true)}/>
    </>}
  </div>;
}
function RoutineContext({word,words,level=1,exampleIndex=0,answerIndex=0,onAnswer}) {
  const source=contextAnswer(word,exampleIndex);
  if(level>=3&&source)return <GuidedRecall word={word} level={2} context exampleIndex={exampleIndex} onAnswer={r=>onAnswer(r.ok,r.kind==="context"?"context":"guided",r)}/>;
  // A sentence alone rarely identifies a unique word. Use reviewed contextual
  // choices only; otherwise practise recognition with the definition as clue.
  if(source&&smartDistractorsContext(word,words,3,source.prompt).length>=2)
    return <StepContext word={word} words={words} exampleIndex={exampleIndex} answerIndex={answerIndex} onAmbiguous={()=>onAnswer(true,"context",{neutral:true,kind:"context",assisted:true})} onAnswer={(ok,mode,e)=>onAnswer(ok,mode||"context",e||{kind:"context",assisted:true})}/>;
  return <div>
    <p style={{fontSize:17,lineHeight:1.6}}>{source?.prompt||getExampleByIndex(word,exampleIndex,false)}</p>
    <p style={{fontSize:13,color:C.sub}}>Le sens ci-dessous précise le mot recherché.</p>
    <StepChoice word={word} words={words} mode="definitionToTerm" answerIndex={answerIndex} onAmbiguous={()=>onAnswer(true,"context",{neutral:true,kind:"context",assisted:true})} onAnswer={(ok,mode,e)=>onAnswer(ok,mode||"context",e||{kind:source?"context":"meaning",assisted:true})}/>
  </div>;
}
function RoutineRecall({word,words,level=1,boss=false,answerIndex=0,onAnswer}) {
  return <div>
    {boss&&<p style={{fontWeight:800,color:C.purple}}>Boss · dernière rencontre avec le mot</p>}
    {level<3?<StepChoice word={word} words={words} mode="definitionToTerm" answerIndex={answerIndex} onAmbiguous={()=>onAnswer(true,"recog",{neutral:true,kind:"meaning",assisted:true})} onAnswer={(ok,mode,e)=>onAnswer(ok,mode||"recog",e||{kind:"meaning",assisted:true})}/>
      :<RecallChallenge word={word} onAnswer={onAnswer}/>}
  </div>;
}
function RecallChallenge({word,onAnswer}) {
  const [help,setHelp]=useState(null);
  if(help!==null)return <GuidedRecall word={word} level={help?1:3} onAnswer={r=>onAnswer(r.ok,r.assisted?"guided":"prod",r)}/>;
  return <div>
    <p style={{fontSize:18,lineHeight:1.5}}>{word.definition||word.compact}</p>
    <p>Tu as déjà rencontré ce mot. Choisis l’aide qui te convient.</p>
    <Btn label="Retrouver avec un indice" variant="primary" full onClick={()=>setHelp(true)}/>
    <Btn label="Essayer sans indice" variant="ghost" full onClick={()=>setHelp(false)}/>
  </div>;
}
function StepChoice({word,words,mode,onAnswer,onAmbiguous=null,answerIndex=0}) {
  const [selected,setSelected] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    setSelected(null);
    if (timerRef.current) clearTimeout(timerRef.current);
  }, [word.id]);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  const pool = useMemo(
    ()=>smartDistractors(word, words, 3),
    [word.id, words]
  );
  const options = useMemo(()=>placeAnswerAt(word, pool, answerIndex),[word,pool,answerIndex]);
  const showTerm = useMemo(
    ()=>mode==="termToDefinition" || (mode==="mixed" && Math.random()>0.5),
    [mode, word.id]
  );

  const handleClick = (o) => {
    if (selected) return;
    setSelected(o.id);
    const ok = o.id === word.id;
    haptic(ok ? "correct" : "wrong");
    if (ok) timerRef.current = setTimeout(()=>onAnswer(true), 650);
  };

  const getBtnStyle = (o) => {
    if (!selected) return {bg:C.solid,border:C.border,color:C.text,weight:500};
    if (o.id === word.id) return {bg:`${C.green}22`,border:C.green,color:C.text,weight:700};
    if (o.id === selected) return {bg:`${C.red}18`,border:C.red,color:C.sub,weight:500};
    return {bg:C.solid,border:C.border,color:C.ter,weight:500};
  };

  const wrong = selected && selected !== word.id;

  if (options.length < 3) return <SafeRecallFallback key={word.id} word={word} onAnswer={onAnswer}/>;

  return (
    <div>
      <p style={{fontSize:12,color:C.sub,fontWeight:700,textTransform:"uppercase",letterSpacing:0.8,marginBottom:12}}>
        {showTerm?"Quelle est la définition ?":"Quel est le mot ?"}
      </p>
      <div className="word-title" style={{fontSize:showTerm?36:18,fontWeight:showTerm?800:500,color:C.text,marginBottom:18,letterSpacing:showTerm?-1.2:0,lineHeight:1.18}}>
        {showTerm?word.word:word.compact}
      </div>
      <div className="choice-grid">
        {options.map(o=>{
          const s = getBtnStyle(o);
          return (
            <button key={o.id} onClick={()=>handleClick(o)} disabled={!!selected} style={{
              padding:"13px 12px",borderRadius:14,border:`1.5px solid ${s.border}`,
              background:s.bg,textAlign:"left",cursor:selected?"default":"pointer",
              fontSize:13,fontWeight:s.weight,color:s.color,lineHeight:1.45,
              transition:"all 0.25s ease"
            }}>
              {showTerm?o.compact:o.word}{o.id===word.id&&selected?" ✓":""}
            </button>
          );
        })}
      </div>
      {wrong && (
        <div style={{marginTop:14,animation:"fadeSlideIn 0.3s ease"}}>
          <LearningFeedback word={word} chosen={options.find(o=>o.id===selected)}/>
          <Btn label="J'ai compris" variant="primary" full onClick={()=>onAnswer(false)}/>
        </div>
      )}
      {onAmbiguous&&<Btn label="Ces réponses me semblent ambiguës" variant="ghost" small onClick={()=>{if(timerRef.current)clearTimeout(timerRef.current);reportAmbiguousQcm(word);onAmbiguous();}}/>}
    </div>
  );
}

function ReviewQuizChoice({word, words, questionIndex=0, onAnswer}) {
  const [selected,setSelected] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    setSelected(null);
    if (timerRef.current) clearTimeout(timerRef.current);
  }, [word.id, questionIndex]);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  const answerIndex = answerPosition(questionIndex);
  const mode = ["definition", "example", "term"][questionIndex % 3];
  const prompt = useMemo(() => (
    mode === "definition"
      ? (word.compact || word.definition)
      : mode === "example"
        ? getReviewExamplePrompt(word)
        : word.word
  ), [mode, word.id]);
  const options = useMemo(
    ()=>placeAnswerAt(word, mode === "example"
      ? smartDistractorsContext(word, words, 3, prompt)
      : smartDistractors(word, words, 3), answerIndex),
    [word.id, words, answerIndex, mode, prompt]
  );
  const label = mode === "definition" ? "Définition → mot" : mode === "example" ? "Exemple masqué → mot" : "Mot → définition";
  const helper = mode === "term" ? "Quelle définition correspond à ce mot ?" : "Quel mot correspond à cet indice ?";
  const renderOption = (o) => mode === "term" ? o.compact : o.word;

  const handleClick = (o) => {
    if (selected) return;
    setSelected(o.id);
    const ok = o.id === word.id;
    haptic(ok ? "correct" : "wrong");
    if (ok) timerRef.current = setTimeout(()=>onAnswer(true), 650);
  };

  const wrong = selected && selected !== word.id;

  if (options.length < 3) return <SafeRecallFallback key={word.id} word={word} onAnswer={onAnswer}/>;

  return (
    <div>
      <p style={{fontSize:12,color:C.sub,fontWeight:800,textTransform:"uppercase",letterSpacing:0.8,marginBottom:10}}>{label}</p>
      <div style={{background:`${C.blue}08`,borderLeft:`4px solid ${C.blue}`,borderRadius:"0 14px 14px 0",padding:"14px 16px",margin:"0 0 12px"}}>
        <p className="word-title" style={{fontSize:mode==="term"?28:15,fontWeight:mode==="term"?850:650,color:C.text,fontStyle:mode==="example"?"italic":"normal",lineHeight:1.55,margin:0}}>{prompt}</p>
      </div>
      <p style={{fontSize:13,color:C.sub,lineHeight:1.5,margin:"0 0 12px"}}>{helper}</p>
      <div className="choice-grid">
        {options.map(o=>{
          let bg=C.solid,border=C.border,color=C.text,weight=650;
          if(selected) {
            if(o.id===word.id) {bg=`${C.green}22`;border=C.green;color=C.green;weight=850;}
            else if(o.id===selected) {bg=`${C.red}18`;border=C.red;color=C.red;}
            else color=C.ter;
          }
          return <button key={o.id} onClick={()=>handleClick(o)} disabled={!!selected} style={{padding:"13px 12px",borderRadius:14,border:`1.5px solid ${border}`,background:bg,textAlign:"left",cursor:selected?"default":"pointer",fontSize:13,fontWeight:weight,color,lineHeight:1.45,transition:"all 0.25s ease"}}>{renderOption(o)}{o.id===word.id&&selected?" ✓":""}</button>;
        })}
      </div>
      {wrong && (
        <div style={{marginTop:14,animation:"fadeSlideIn 0.3s ease"}}>
          <LearningFeedback word={word} chosen={options.find(o=>o.id===selected)}/>
          <Btn label="J'ai compris" variant="primary" full onClick={()=>onAnswer(false)}/>
        </div>
      )}
    </div>
  );
}

function StepContext({word,words,onAnswer,onAmbiguous=null,exampleIndex=0,answerIndex=0}) {
  const [selected,setSelected] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    setSelected(null);
    if (timerRef.current) clearTimeout(timerRef.current);
  }, [word.id]);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  const prompt=useMemo(()=>getExampleByIndex(word,exampleIndex,true),[word.id,exampleIndex]);
  // Validate the exact displayed sentence.
  const pool = useMemo(
    ()=>smartDistractorsContext(word, words, 3, prompt),
    [word.id, words, prompt]
  );
  const options = useMemo(()=>placeAnswerAt(word, pool, answerIndex),[word,pool,answerIndex]);

  // L'index de l'exemple alternatif pour le feedback : si on a montré l'ex index 0,
  // on montre l'ex index 1 dans le feedback, et vice versa.
  const altIndex = exampleIndex === 0 ? 1 : 0;

  const handleClick = (o) => {
    if (selected) return;
    setSelected(o.id);
    const ok = o.id === word.id;
    haptic(ok ? "correct" : "wrong");
    if (ok) timerRef.current = setTimeout(()=>onAnswer(true),650);
  };

  const wrong = selected && selected !== word.id;

  if (options.length < 3) return <SafeRecallFallback key={word.id} word={word} onAnswer={onAnswer}/>;

  return (
    <div>
      <p style={{fontSize:12,color:C.sub,fontWeight:700,textTransform:"uppercase",letterSpacing:0.8,marginBottom:12}}>Complète la phrase</p>
      {/* Phrase à trou avec l'exemple à l'index choisi */}
      <p style={{fontSize:16,fontStyle:"italic",lineHeight:1.6}}>{prompt}</p>
      <div className="choice-grid">
        {options.map(o=>{
          let bg=C.solid,border=C.border,color=C.blue;
          if(selected) {
            if(o.id===word.id) {bg=`${C.green}22`;border=C.green;color=C.green;}
            else if(o.id===selected) {bg=`${C.red}18`; border=C.red; color=C.red;}
            else color=C.ter;
          }
          return (
            <button key={o.id} onClick={()=>handleClick(o)} disabled={!!selected} style={{
              padding:"12px 14px",borderRadius:14,border:`1.5px solid ${border}`,
              background:bg,cursor:selected?"default":"pointer",fontSize:14,fontWeight:700,color,
              transition:"all 0.25s ease"
            }}>
              {o.word}{o.id===word.id&&selected?" ✓":""}
            </button>
          );
        })}
      </div>
      {wrong&&(
        <div style={{marginTop:14,animation:"fadeSlideIn 0.3s ease"}}>
          <LearningFeedback word={word} chosen={options.find(o=>o.id===selected)}/>
          <Btn label="J'ai compris" variant="primary" full onClick={()=>onAnswer(false)}/>
        </div>
      )}
      {onAmbiguous&&<Btn label="Ces réponses me semblent ambiguës" variant="ghost" small onClick={()=>{if(timerRef.current)clearTimeout(timerRef.current);reportAmbiguousQcm(word);onAmbiguous();}}/>}
    </div>
  );
}

function StepProd({word,inputVal,setInputVal,onAnswer,exampleIndex=1,hideExample=false}) {
  const [result,setResult] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    setResult(null);
    if (timerRef.current) clearTimeout(timerRef.current);
  }, [word.id]);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  const submit = () => {
    if (result) return;
    const ok = answerMatches(inputVal, word);
    haptic(ok ? "correct" : "wrong");
    if (ok) {
      setResult("ok");
      timerRef.current = setTimeout(()=>onAnswer(true), 650);
    } else {
      setResult("wrong");
    }
  };

  return (
    <div>
      <p style={{fontSize:12,color:C.sub,fontWeight:700,textTransform:"uppercase",letterSpacing:0.8,marginBottom:12}}>Retrouve le mot</p>
      <div style={{background:`${C.blue}10`,borderRadius:14,padding:"13px 16px",marginBottom:12}}>
        <p style={{fontSize:15,color:C.text,margin:0,lineHeight:1.5}}>{word.compact}</p>
      </div>
      {/* Utilise l'exemple alternatif (index 1 par défaut) pour ne pas répéter l'exemple de l'étape Contexte */}
      {!hideExample && <ExampleBlock word={word} showLabel={false} fontSize={13} cloze exampleIndex={exampleIndex} />}
      <input value={inputVal} onChange={e=>setInputVal(e.target.value)}
        onKeyDown={e=>e.key==="Enter"&&submit()}
        placeholder="Écris le mot…" autoFocus disabled={!!result}
        style={{width:"100%",padding:"12px 16px",borderRadius:13,fontSize:16,border:`1.5px solid ${result==="wrong"?C.red:C.border}`,background:C.solid,color:C.text,outline:"none",marginBottom:12}}/>

      {result === "wrong" && (
        <div style={{padding:"12px 14px",borderRadius:14,background:`${C.red}08`,border:`1px solid ${C.red}25`,marginBottom:12,animation:"fadeSlideIn 0.25s ease"}}>
          <LearningFeedback word={word}/>
        </div>
      )}

      {result === "ok" && (
        <div style={{padding:"10px 12px",borderRadius:14,background:`${C.green}10`,border:`1px solid ${C.green}25`,marginBottom:12,color:C.green,fontSize:14,fontWeight:700}}>Correct ✓</div>
      )}

      <div style={{display:"flex",gap:10}}>
        {!result ? (
          <>
            <Btn label="Valider" variant="primary" full onClick={submit} disabled={!inputVal.trim()}/>
            <Btn label="Passer" variant="ghost" onClick={()=>setResult("wrong")}/>
          </>
        ) : result === "wrong" ? (
          <Btn label="J'ai compris" variant="primary" full onClick={()=>onAnswer(false)}/>
        ) : (
          <Btn label="Suite" variant="success" full disabled />
        )}
      </div>
    </div>
  );
}

// ─── QUIZ TAB ─────────────────────────────────────────────────────────────────
const QUIZ_SIZES = [5,10,15,20];

function buildNuanceQuestion(word, words) {
  const prompt = getExampleText(word, true);
  return { prompt, answer: word, options: shuffle([word, ...smartDistractorsContext(word, words, 3, prompt)]) };
}

function NuanceQuiz({words,state,setState,onMilestone,onBackToQuick}) {
  const [count,setCount] = useState(0);
  const [score,setScore] = useState(0);
  const [done,setDone] = useState(false);
  const [current,setCurrent] = useState(null);
  const [selected,setSelected] = useState(null);
  const askedRef = useRef(new Set());
  const stateRef = useRef(state);

  useEffect(() => { stateRef.current = state; }, [state]);

  const getNext = useCallback(() => {
    const base = candidates(stateRef.current, words, "practice", words.length, askedRef.current);
    return base.find(w => getNearbyWords(w, words, 3).length > 0) || base[0] || null;
  }, [words]);

  useEffect(()=>{ setCurrent(getNext()); setSelected(null); }, [getNext]);

  const q = useMemo(()=>current ? buildNuanceQuestion(current, words) : null, [current, words]);
  const [maxQ, setMaxQ] = useState(8);

  const continueNext = () => {
    const next = count + 1;
    if (next >= maxQ) { setDone(true); return; }
    setCount(next);
    setSelected(null);
    const nextWord = getNext();
    if (!nextWord) { setMaxQ(next); setDone(true); }
    else setCurrent(nextWord);
  };

  const answer = (o,responseMode="nuance",evidence=null) => {
    if (selected || !current) return;
    setSelected(o.id);
    askedRef.current.add(current.id);
    const ok = o.id === current.id;
    const ns = gradeWord(stateRef.current, current.id, ok ? "good" : "again", responseMode,undefined,evidence);
    stateRef.current = ns;
    setState(ns);
    const m = checkMilestones(ns, words);
    if (m) onMilestone(m);
    if (ok&&!evidence?.neutral) setScore(s=>s+1);
  };

  if (!current || !q) return <Card style={{textAlign:"center",padding:"40px 24px",color:C.sub}}>Aucun mot disponible pour le mode nuance.</Card>;

  if (done) return (
    <Card style={{textAlign:"center",padding:"36px 24px"}}>
      <div style={{fontSize:52,marginBottom:12}}>{score>=6?"🎯":"🧭"}</div>
      <h2 style={{fontSize:24,fontWeight:850,color:C.text,marginBottom:8}}>Nuance : {score} / {maxQ}</h2>
      <p style={{fontSize:14,color:C.sub,lineHeight:1.55,margin:"0 0 20px"}}>Ce mode entraîne surtout le choix du mot juste parmi des termes proches.</p>
      <div style={{display:"flex",gap:10,justifyContent:"center",flexWrap:"wrap"}}>
        <Btn label="Rejouer" variant="primary" onClick={()=>{askedRef.current=new Set();setCount(0);setScore(0);setDone(false);setSelected(null);setCurrent(getNext());}}/>
        <Btn label="Quiz classique" variant="ghost" onClick={onBackToQuick}/>
      </div>
    </Card>
  );

  const wrong = selected && selected !== current.id;
  if (q.options.length < 3) return <Card><SafeRecallFallback key={current.id} word={current}
    onAnswer={(ok,responseMode,evidence)=>{answer({id:ok?current.id:"__wrong__"},responseMode||"guided",evidence);continueNext();}}/></Card>;
  return (
    <div style={{display:"flex",flexDirection:"column",gap:12,animation:"fadeSlideIn 0.25s ease"}}>
      <div style={{display:"flex",alignItems:"center",gap:12}}>
        <div style={{flex:1}}><Bar value={(count/maxQ)*100} color={C.indigo}/></div>
        <span style={{fontSize:13,color:C.sub,fontWeight:600,minWidth:50,textAlign:"right"}}>{count+1} / {maxQ}</span>
        <span style={{fontSize:13,color:C.green,fontWeight:700}}>✓ {score}</span>
      </div>
      <Card>
        <p style={{fontSize:12,color:C.indigo,fontWeight:800,textTransform:"uppercase",letterSpacing:0.8,margin:"0 0 10px"}}>Mode nuance</p>
        <div style={{background:`${C.indigo}08`,borderLeft:`4px solid ${C.indigo}`,borderRadius:"0 14px 14px 0",padding:"14px 16px",margin:"0 0 16px"}}>
          <p style={{fontSize:16,color:C.text,fontStyle:"italic",lineHeight:1.7,margin:0}}>{q.prompt}</p>
        </div>
        <p style={{fontSize:13,color:C.sub,lineHeight:1.5,margin:"0 0 12px"}}>Quel mot est le plus précis dans ce contexte ?</p>
        <div className="choice-grid">
          {q.options.map(o=>{
            let bg=C.solid,border=C.border,color=C.text,weight=650;
            if(selected) {
              if(o.id===current.id) {bg=`${C.green}22`;border=C.green;color=C.green;weight=800;}
              else if(o.id===selected) {bg=`${C.red}18`;border=C.red;color=C.red;}
              else color=C.ter;
            }
            return <button key={o.id} disabled={!!selected} onClick={()=>answer(o)} style={{padding:"13px 12px",borderRadius:14,border:`1.5px solid ${border}`,background:bg,textAlign:"left",cursor:selected?"default":"pointer",fontSize:14,fontWeight:weight,color,lineHeight:1.35,transition:"all 0.2s"}}>{o.word}</button>;
          })}
        </div>
        {selected && (
          <div style={{marginTop:14,animation:"fadeSlideIn 0.25s ease"}}>
            <p style={{fontSize:13,color:wrong?C.red:C.green,fontWeight:800,margin:"0 0 8px"}}>{wrong ? "À corriger" : "Correct"}</p>
            <LearningFeedback word={current} chosen={q.options.find(o=>o.id===selected)}/>

            <Btn label="Continuer" variant="primary" full onClick={continueNext}/>
          </div>
        )}
      </Card>
    </div>
  );
}

// ─── FIGURES DE STYLE TAB ────────────────────────────────────────────────────
function FigureExampleBlock({figure, masked=false}) {
  const text = masked && figure.cloze ? figure.cloze : figure.example;
  return (
    <div style={{background:`${C.indigo}07`,borderLeft:`4px solid ${C.indigo}`,borderRadius:"0 14px 14px 0",padding:"14px 16px",margin:"12px 0"}}>
      <p style={{fontSize:11,fontWeight:800,color:C.indigo,textTransform:"uppercase",letterSpacing:0.8,margin:"0 0 6px"}}>{masked ? "Exemple masqué" : "Exemple"}</p>
      <p style={{fontSize:15,color:C.text,fontStyle:"italic",lineHeight:1.7,margin:0}}>{text}</p>
      {figure.exampleType && <p style={{fontSize:11,color:C.ter,margin:"7px 0 0"}}>{figure.exampleType}</p>}
    </div>
  );
}

function FigureDetail({figure, figures, state, onBack}) {
  const st = wordStatus(state, figure);
  return (
    <Card>
      <button onClick={onBack} style={{background:"none",border:"none",color:C.blue,fontSize:14,cursor:"pointer",padding:0,marginBottom:10,fontWeight:600}}>← Retour</button>
      <div className="word-title" style={{fontSize:30,fontWeight:850,color:C.text,letterSpacing:-0.9,marginBottom:10}}>{figure.word}</div>
      <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:12}}>
        <Pill label={figure.theme} color={THEME_COLOR[figure.theme] || C.indigo}/>
        <Pill label={figure.nature} color={C.purple}/>
        <Pill label={st} color={STATUS_COLOR[st]}/>
      </div>
      <p style={{fontSize:17,fontWeight:800,color:C.text,margin:"0 0 6px"}}>{figure.compact}</p>
      <p style={{fontSize:14,color:C.sub,lineHeight:1.65,margin:"0 0 10px"}}>{figure.definition}</p>
      <FigureExampleBlock figure={figure}/>
      {figure.cloze && <FigureExampleBlock figure={figure} masked/>}
      <ConfusionBlock word={figure} words={figures}/>
      {figure.memoryTip && <p style={{fontSize:13,color:C.sub,lineHeight:1.5,margin:"10px 0 0"}}><strong style={{color:C.text}}>Astuce :</strong> {figure.memoryTip}</p>}
      {figure.etymology && <p style={{fontSize:13,color:C.sub,lineHeight:1.5,margin:"8px 0 0"}}><strong style={{color:C.text}}>Étymologie :</strong> {figure.etymology}</p>}
    </Card>
  );
}

function buildFigureQuestion(figure, figures, mode) {
  const pool = mode === "definition" ? smartDistractors(figure, figures, 3)
    : smartDistractorsContext(figure, figures, 3, figure.example);
  const options = shuffle([figure, ...pool]);
  if (mode === "definition") {
    return {
      label: "Définition → figure",
      prompt: figure.compact || figure.definition,
      helper: "Quelle figure correspond à cette définition ?",
      options,
      renderOption: f => f.word
    };
  }
  return {
    label: "Exemple → figure",
    prompt: figure.example,
    cloze: figure.cloze,
    helper: "Quelle figure est illustrée par cet exemple complet ?",
    options,
    renderOption: f => f.word
  };
}

function buildFigureRoutine(state, figures, variant = "full") {
  const discoverCount = variant === "short" ? 2 : 3;
  const reviewCount = variant === "short" ? 5 : 6;
  const discover = candidates(state, figures, "new", discoverCount);
  const discoverIds = new Set(discover.map(f => f.id));
  let review = uniqueById([...candidates(state, figures, "due", reviewCount, discoverIds), ...discover]).slice(0,reviewCount);
  if (!review.length) review = [...discover];
  return { discover, review, boss: uniqueById([...review,...discover]).slice(0,reviewCount) };
}

function FigureRoutine({figures,state,setState,onMilestone,onBack,variant="full"}) {
  const steps = variant === "short" ? ["Découverte", "Exemples"] : ["Découverte", "Exemples", "Définitions", "Boss"];
  const figuresSignature = useMemo(()=>figures.map(f=>f.id).join("|"),[figures]);
  const [session,setSession] = useState(()=>buildFigureRoutine(state,figures,variant));
  const [step,setStep] = useState(0);
  const [idx,setIdx] = useState(0);
  const [xpSession,setXpSession] = useState(0);
  const [shown,setShown] = useState(false);
  const [selected,setSelected] = useState(null);
  const [done,setDone] = useState(false);
  const [log,setLog] = useState([]);
  const timerRef = useRef(null);
  const advancingRef = useRef(false);

  useEffect(() => {
    setSession(buildFigureRoutine(state,figures,variant));
    setStep(0); setIdx(0);  setXpSession(0); setShown(false); setSelected(null); setDone(false); setLog([]);
    advancingRef.current = false;
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [figuresSignature, variant]);

  const sources = useMemo(() => {
    if (steps[step] === "Découverte") return session.discover;
    if (steps[step] === "Boss") return session.boss;
    return session.review;
  }, [step, steps, session]);
  const current = sources[idx];
  const questionMode = steps[step] === "Définitions" ? "definition" : "identify";
  const q = useMemo(()=>current ? buildFigureQuestion(current, figures, questionMode) : null, [current, figures, questionMode]);
  useEffect(()=>{
    if(current||done)return;
    const next=steps.findIndex((name,i)=>i>step&&(name==="Découverte"?session.discover:name==="Boss"?session.boss:session.review).length);
    if(next>=0){setStep(next);setIdx(0);}
    else if(log.length)setDone(true);
  },[current,done,step,session,log.length]);

  const restart = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setSession(buildFigureRoutine(state,figures,variant));
    setStep(0); setIdx(0);  setXpSession(0); setShown(false); setSelected(null); setDone(false); setLog([]);
    advancingRef.current = false;
  }, [state, figures, variant]);

  const advance = useCallback((ok, mode="prod",evidence=null) => {
    if (!current || advancingRef.current) return;
    advancingRef.current = true;
    const xpMode = steps[step] === "Découverte" ? "discover" : steps[step] === "Boss" ? "prod" : mode;
    const xp = ok&&!evidence?.neutral ? calcXP(state, current, xpMode) : 0;
    const ns = gradeWord(state, current.id, ok ? "good" : "again", steps[step] === "Découverte" ? "discover" : mode, xp,evidence);
    setState(ns);
    if (ok) setXpSession(x=>x+xp);
    setLog(l=>[...l,{figure:current,ok,neutral:!!evidence?.neutral,step:steps[step]}]);
    const m = checkMilestones(ns, figures);
    if (m) onMilestone(m);
    timerRef.current = setTimeout(() => {
      setSelected(null); setShown(false); advancingRef.current = false;
      if (idx + 1 >= sources.length) {
        if (step + 1 >= steps.length) setDone(true);
        else { setStep(s=>s+1); setIdx(0); }
      } else setIdx(i=>i+1);
    }, ok ? 650 : 0);
  }, [current, state, setState, step, steps, idx, sources.length, figures, onMilestone]);

  const answer = (o) => {
    if (selected || !current) return;
    setSelected(o.id);
    const ok = o.id === current.id;
    if (ok) advance(true, questionMode === "definition" ? "recog" : "prod");
  };

  if (done) {
    const nOk = log.filter(e=>e.ok&&!e.neutral).length;
    const nWrong = log.filter(e=>!e.ok).length;
    const wrong = log.filter(e=>!e.ok).map(e=>e.figure);
    return (
      <div style={{display:"flex",flexDirection:"column",gap:14,animation:"fadeSlideIn 0.3s ease"}}>
        <div style={{textAlign:"center",padding:"28px 0 12px"}}>
          <div style={{fontSize:58,marginBottom:10}}>🎭</div>
          <h2 style={{fontSize:25,fontWeight:850,color:C.text,marginBottom:6}}>{variant==="short" ? "Routine courte terminée" : "Routine figures terminée"}</h2>
          <p style={{color:C.sub,fontSize:15}}>+{xpSession} XP · {nOk} ✓ · {nWrong} ✗</p>
        </div>
        {wrong.length > 0 && (
          <Card style={{padding:"14px 18px"}}>
            <p style={{fontSize:12,fontWeight:800,color:C.orange,textTransform:"uppercase",letterSpacing:0.8,margin:"0 0 10px"}}>À retravailler ({wrong.length})</p>
            <div style={{display:"flex",flexDirection:"column",gap:8}}>
              {wrong.map(f=><div key={f.id} style={{padding:"10px 12px",borderRadius:12,background:`${C.orange}08`,border:`1px solid ${C.orange}30`}}><p style={{fontWeight:800,color:C.text,fontSize:14,margin:"0 0 2px"}}>{f.word}</p><p style={{color:C.sub,fontSize:13,margin:0}}>{f.compact}</p></div>)}
            </div>
          </Card>
        )}
        <div style={{display:"flex",gap:10,justifyContent:"center",flexWrap:"wrap"}}>
          <Btn label="Rejouer" variant="primary" onClick={restart}/>
          <Btn label="Retour aux figures" variant="ghost" onClick={onBack}/>
        </div>
      </div>
    );
  }


  if (!current) return <Card style={{textAlign:"center",padding:"40px 24px",color:C.sub}}>Aucune figure disponible pour cette routine.</Card>;

  const isDiscover = steps[step] === "Découverte";
  const wrong = selected && selected !== current.id;

  if (current && q && steps[step] !== "Découverte" && q.options.length < 3)
    return <Card><SafeRecallFallback key={current.id + ":" + step} word={current}
      onAnswer={(ok,responseMode,evidence)=>advance(ok,responseMode||"guided",evidence)}/></Card>;
  return (
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      <div style={{display:"flex",gap:8,alignItems:"center"}}>
        <div style={{flex:1,display:"flex",gap:4}}>
          {steps.map((s,i)=><div key={s} style={{flex:1,height:5,borderRadius:99,background:i<step?C.green:i===step?C.indigo:"rgba(0,0,0,0.1)",transition:"background 0.3s"}}/>)}
        </div>
        <span style={{fontSize:14,color:C.orange,fontWeight:800}}>+{xpSession}</span>
      </div>
      <div style={{fontSize:12,color:C.sub,fontWeight:750,letterSpacing:0.8,textTransform:"uppercase"}}>{steps[step]} · {idx+1} / {sources.length}</div>
      <Card className={`question-card ${selected ? (wrong ? "feedback-wrong" : "feedback-correct") : ""}`}>
        {isDiscover ? (
          <>
            <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:12}}><Pill label={current.theme} color={THEME_COLOR[current.theme] || C.indigo}/><Pill label={wordStatus(state,current)} color={STATUS_COLOR[wordStatus(state,current)]}/></div>
            <WordTitle>{current.word}</WordTitle>
            {!shown ? (
              <><FigureExampleBlock figure={current}/><Btn label="Voir la définition" variant="primary" full onClick={()=>setShown(true)}/></>
            ) : (
              <><p style={{fontSize:17,fontWeight:800,color:C.text,margin:"0 0 6px"}}>{current.compact}</p><p style={{fontSize:14,color:C.sub,lineHeight:1.65,margin:"0 0 10px"}}>{current.definition}</p>{current.cloze && <FigureExampleBlock figure={current} masked/>}<Btn label="J'ai compris" variant="success" full onClick={()=>advance(true,"recog")}/></>
            )}
          </>
        ) : (
          <>
            <p style={{fontSize:12,color:C.indigo,fontWeight:850,textTransform:"uppercase",letterSpacing:0.8,margin:"0 0 10px"}}>{q.label}</p>
            <div style={{background:`${C.indigo}08`,borderLeft:`4px solid ${C.indigo}`,borderRadius:"0 14px 14px 0",padding:"14px 16px",margin:"0 0 16px"}}>
              <p style={{fontSize:16,color:C.text,fontStyle:questionMode==="definition"?"normal":"italic",fontWeight:questionMode==="definition"?750:500,lineHeight:1.7,margin:0}}>{q.prompt}</p>
            </div>
            <p style={{fontSize:13,color:C.sub,lineHeight:1.5,margin:"0 0 12px"}}>{q.helper}</p>
            <div className="choice-grid">
              {q.options.map(o=>{
                let bg=C.solid,border=C.border,color=C.text,weight=650;
                if(selected) {
                  if(o.id===current.id) {bg=`${C.green}22`;border=C.green;color=C.green;weight=850;}
                  else if(o.id===selected) {bg=`${C.red}18`;border=C.red;color=C.red;}
                  else color=C.ter;
                }
                return <button key={o.id} disabled={!!selected} onClick={()=>answer(o)} style={{padding:"13px 12px",borderRadius:14,border:`1.5px solid ${border}`,background:bg,textAlign:"left",cursor:selected?"default":"pointer",fontSize:14,fontWeight:weight,color,lineHeight:1.35,transition:"all 0.2s"}}>{q.renderOption(o)}{o.id===current.id&&selected?" ✓":""}</button>;
              })}
            </div>
            {selected && (
              <div style={{marginTop:14,animation:"fadeSlideIn 0.25s ease"}}>
                <p style={{fontSize:13,color:wrong?C.red:C.green,fontWeight:850,margin:"0 0 8px"}}>{wrong ? "À corriger" : "Correct"}</p>
                <LearningFeedback word={current} chosen={q.options.find(o=>o.id===selected)}/>
            {wrong && <Btn label="J'ai compris" variant="primary" full onClick={()=>advance(false, questionMode === "definition" ? "recog" : "prod")}/>}
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  );
}

function FigurePractice({figures,state,setState,onMilestone,mode="identify",onBack}) {
  const [maxQ,setMaxQ] = useState(10);
  const [started,setStarted] = useState(false);
  const [count,setCount] = useState(0);
  const [score,setScore] = useState(0);
  const [done,setDone] = useState(false);
  const [current,setCurrent] = useState(null);
  const [selected,setSelected] = useState(null);
  const askedRef = useRef(new Set());
  const stateRef = useRef(state);
  const timerRef = useRef(null);

  useEffect(()=>{ stateRef.current = state; },[state]);
  useEffect(()=>()=>{ if(timerRef.current) clearTimeout(timerRef.current); },[]);

  const getNext = useCallback(() => {
    const next = candidates(stateRef.current, figures, "practice", 1, askedRef.current)[0];
    return next || null;
  }, [figures]);

  const start = () => {
    askedRef.current = new Set();
    setCount(0); setScore(0); setDone(false); setSelected(null);
    const eligible = candidates(stateRef.current, figures, "practice", figures.length).length;
    if (!eligible) return;
    setMaxQ(Math.min(maxQ, eligible));
    setCurrent(getNext());
    setStarted(true);
  };

  const moveNext = (nextCount) => {
    setCount(nextCount);
    if (nextCount >= maxQ) { setDone(true); setStarted(false); }
    else {
      const next = getNext();
      if (!next) { setMaxQ(nextCount); setDone(true); setStarted(false); }
      else { setSelected(null); setCurrent(next); }
    }
  };

  const answer = (o,responseMode=null,evidence=null) => {
    if (selected || !current) return;
    setSelected(o.id);
    askedRef.current.add(current.id);
    const ok = o.id === current.id;
    const ns = gradeWord(stateRef.current, current.id, ok ? "good" : "again", responseMode||(mode === "definition" ? "recog" : "prod"),undefined,evidence);
    stateRef.current = ns;
    setState(ns);
    const m = checkMilestones(ns, figures);
    if (m) onMilestone(m);
    if (ok&&!evidence?.neutral) setScore(s => s + 1);
    const next = count + 1;
    if (ok) timerRef.current = setTimeout(()=>moveNext(next), 650);
  };

  const q = useMemo(()=>current ? buildFigureQuestion(current, figures, mode) : null, [current, figures, mode]);

  if (!started && !done) return (
    <Card style={{textAlign:"center",padding:"36px 24px"}}>
      <div style={{fontSize:48,marginBottom:14}}>✒️</div>
      <h2 style={{fontSize:23,fontWeight:850,color:C.text,marginBottom:8}}>{mode === "definition" ? "Figures : définitions" : "Figures : exemples"}</h2>
      <p style={{fontSize:14,color:C.sub,margin:"0 auto 22px",lineHeight:1.6,maxWidth:460}}>
        {mode === "definition" ? "Associe chaque définition courte à la bonne figure de style." : "Observe l'exemple complet et identifie le procédé utilisé. Les exemples masqués restent réservés aux fiches de révision."}
      </p>
      <div style={{display:"flex",gap:10,justifyContent:"center",marginBottom:24,flexWrap:"wrap"}}>
        {[5,10,15,20].map(n=>(
          <button key={n} onClick={()=>setMaxQ(n)} style={{padding:"10px 20px",borderRadius:14,fontWeight:750,fontSize:15,border:`2px solid ${maxQ===n?C.indigo:C.border}`,background:maxQ===n?`${C.indigo}14`:C.solid,color:maxQ===n?C.indigo:C.sub,cursor:"pointer"}}>{n}</button>
        ))}
      </div>
      <div style={{display:"flex",gap:10,justifyContent:"center",flexWrap:"wrap"}}>
        <Btn label={`Démarrer — ${maxQ} questions`} variant="primary" onClick={start}/>
        <Btn label="Retour" variant="ghost" onClick={onBack}/>
      </div>
    </Card>
  );

  if (done) return (
    <Card style={{textAlign:"center",padding:"36px 24px"}}>
      <div style={{fontSize:54,marginBottom:12}}>{score>=maxQ*0.8?"🏆":score>=maxQ*0.5?"👍":"💪"}</div>
      <h2 style={{fontSize:24,fontWeight:850,color:C.text,marginBottom:8}}>{score} / {maxQ}</h2>
      <p style={{fontSize:15,color:C.sub,marginBottom:22}}>Les figures mal identifiées reviendront plus vite.</p>
      <div style={{display:"flex",gap:10,justifyContent:"center",flexWrap:"wrap"}}>
        <Btn label="Rejouer" variant="primary" onClick={start}/>
        <Btn label="Retour aux figures" variant="ghost" onClick={onBack}/>
      </div>
    </Card>
  );

  if (!current || !q) return <div style={{color:C.sub,textAlign:"center",padding:48}}>Chargement…</div>;
  const wrong = selected && selected !== current.id;

  if (current && q && q.options.length < 3) return <Card><SafeRecallFallback key={current.id} word={current}
    onAnswer={(ok,responseMode,evidence)=>{answer({id:ok?current.id:"__wrong__"},responseMode||"guided",evidence);if(!ok)moveNext(count+1);}}/></Card>;
  return (
    <div style={{display:"flex",flexDirection:"column",gap:12}}>
      <div style={{display:"flex",alignItems:"center",gap:12}}>
        <div style={{flex:1}}><Bar value={(count/maxQ)*100} color={C.indigo}/></div>
        <span style={{fontSize:13,color:C.sub,fontWeight:650,minWidth:54,textAlign:"right"}}>{count+1} / {maxQ}</span>
        <span style={{fontSize:13,color:C.green,fontWeight:800}}>✓ {score}</span>
      </div>
      <Card className={`question-card ${selected ? (wrong ? "feedback-wrong" : "feedback-correct") : ""}`}>
        <p style={{fontSize:12,color:C.indigo,fontWeight:850,textTransform:"uppercase",letterSpacing:0.8,margin:"0 0 10px"}}>{q.label}</p>
        <div style={{background:`${C.indigo}08`,borderLeft:`4px solid ${C.indigo}`,borderRadius:"0 14px 14px 0",padding:"14px 16px",margin:"0 0 16px"}}>
          <p style={{fontSize:16,color:C.text,fontStyle:mode==="definition"?"normal":"italic",fontWeight:mode==="definition"?750:500,lineHeight:1.7,margin:0}}>{q.prompt}</p>
        </div>
        <p style={{fontSize:13,color:C.sub,lineHeight:1.5,margin:"0 0 12px"}}>{q.helper}</p>
        <div className="choice-grid">
          {q.options.map(o=>{
            let bg=C.solid,border=C.border,color=C.text,weight=650;
            if(selected) {
              if(o.id===current.id) {bg=`${C.green}22`;border=C.green;color=C.green;weight=850;}
              else if(o.id===selected) {bg=`${C.red}18`;border=C.red;color=C.red;}
              else color=C.ter;
            }
            return <button key={o.id} disabled={!!selected} onClick={()=>answer(o)} style={{padding:"13px 12px",borderRadius:14,border:`1.5px solid ${border}`,background:bg,textAlign:"left",cursor:selected?"default":"pointer",fontSize:14,fontWeight:weight,color,lineHeight:1.35,transition:"all 0.2s"}}>{q.renderOption(o)}{o.id===current.id&&selected?" ✓":""}</button>;
          })}
        </div>
        {selected && (
          <div style={{marginTop:14,animation:"fadeSlideIn 0.25s ease"}}>
            <p style={{fontSize:13,color:wrong?C.red:C.green,fontWeight:850,margin:"0 0 8px"}}>{wrong ? "À corriger" : "Correct"}</p>
            <LearningFeedback word={current} chosen={q.options.find(o=>o.id===selected)}/>
            {wrong && <Btn label="Continuer" variant="primary" full onClick={()=>moveNext(count+1)}/>}
          </div>
        )}
      </Card>
    </div>
  );
}

function FiguresTab({figures,state,setState,onMilestone,onReloadFigures,figuresStatus}) {
  const [mode,setMode] = useState("home");
  const [selected,setSelected] = useState(null);
  const [query,setQuery] = useState("");
  const [filter,setFilter] = useState("Tous");

  const total = figures.length;
  const seen = figures.filter(f=>readP(state,f.id).seen>0).length;
  const mastered = figures.filter(f=>wordStatus(state,f)==="Maîtrisé").length;
  const due = figures.filter(f=>isDue(state,f)&&readP(state,f.id).seen>0).length;
  const families = useMemo(()=>["Tous",...Array.from(new Set(figures.map(f=>f.theme))).sort()],[figures]);
  const visible = useMemo(()=>{
    const q = norm(query);
    return figures.filter(f=>{
      const hay = norm([f.word,f.compact,f.definition,f.example,f.theme].join(" "));
      return (!q || hay.includes(q)) && (filter === "Tous" || f.theme === filter);
    }).sort((a,b)=>a.word.localeCompare(b.word,"fr"));
  },[figures,query,filter]);
  const sel = selected ? figures.find(f=>f.id===selected) : null;

  if (mode === "routine-full") return <FigureRoutine figures={figures} state={state} setState={setState} onMilestone={onMilestone} variant="full" onBack={()=>setMode("home")}/>;
  if (mode === "routine-short") return <FigureRoutine figures={figures} state={state} setState={setState} onMilestone={onMilestone} variant="short" onBack={()=>setMode("home")}/>;
  if (mode === "identify") return <FigurePractice figures={figures} state={state} setState={setState} onMilestone={onMilestone} mode="identify" onBack={()=>setMode("home")}/>;
  if (mode === "definition") return <FigurePractice figures={figures} state={state} setState={setState} onMilestone={onMilestone} mode="definition" onBack={()=>setMode("home")}/>;
  if (sel) return <FigureDetail figure={sel} figures={figures} state={state} onBack={()=>setSelected(null)}/>;

  if (!figures.length) return (
    <Card style={{textAlign:"center",padding:"42px 24px"}}>
      <div style={{fontSize:46,marginBottom:12}}>✒️</div>
      <h2 style={{fontSize:22,fontWeight:850,color:C.text,marginBottom:8}}>Aucune figure chargée</h2>
      <p style={{fontSize:14,color:C.sub,lineHeight:1.6,margin:"0 0 18px"}}>Le corpus des figures de style n'est pas encore disponible.</p>
      <Btn label="Recharger depuis GitHub" variant="primary" onClick={onReloadFigures}/>
    </Card>
  );

  return (
    <div style={{display:"flex",flexDirection:"column",gap:14,animation:"fadeSlideIn 0.25s ease"}}>
      <Card style={{background:`linear-gradient(135deg, ${C.indigo}12 0%, ${C.purple}09 100%)`}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:12,flexWrap:"wrap"}}>
          <div>
            <p style={{fontSize:11,fontWeight:850,color:C.indigo,textTransform:"uppercase",letterSpacing:1,margin:"0 0 6px"}}>Figures de style</p>
            <h2 style={{fontSize:25,fontWeight:850,color:C.text,letterSpacing:-0.8,margin:"0 0 6px"}}>Reconnaître les procédés</h2>
            <p style={{fontSize:14,color:C.sub,lineHeight:1.55,margin:0}}>Travaille les exemples, les définitions courtes et les familles de figures.</p>
          </div>
          <Pill label={`${seen}/${total} vues`} color={C.indigo}/>
        </div>
        <div className="stats-grid" style={{marginTop:16}}>
          <div><p style={{fontSize:22,fontWeight:850,color:C.text,margin:0}}>{total}</p><p style={{fontSize:11,color:C.sub,margin:0}}>figures</p></div>
          <div><p style={{fontSize:22,fontWeight:850,color:C.green,margin:0}}>{mastered}</p><p style={{fontSize:11,color:C.sub,margin:0}}>maîtrisées</p></div>
          <div><p style={{fontSize:22,fontWeight:850,color:C.red,margin:0}}>{due}</p><p style={{fontSize:11,color:C.sub,margin:0}}>à revoir</p></div>
        </div>
      </Card>

      <Card>
        <h3 style={{fontSize:16,fontWeight:850,color:C.text,margin:"0 0 10px"}}>Sessions figures</h3>
        <div className="choice-grid">
          <SessionButton title="Routine figures" subtitle="Découverte, exemples, définitions et boss." icon="🎭" color={C.indigo} onClick={()=>setMode("routine-full")}/>
          <SessionButton title="Routine courte" subtitle="Facultatif : 2 découvertes puis 5 exemples." icon="⏱️" color={C.green} onClick={()=>setMode("routine-short")}/>
          <SessionButton title="Identifier par l'exemple" subtitle="Trouver la figure illustrée dans une phrase complète." icon="🔎" color={C.indigo} onClick={()=>setMode("identify")}/>
          <SessionButton title="Associer la définition" subtitle="Retrouver le procédé à partir du sens." icon="📘" color={C.blue} onClick={()=>setMode("definition")}/>
        </div>
      </Card>

      <Card>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10,marginBottom:12,flexWrap:"wrap"}}>
          <div>
            <h3 style={{fontSize:16,fontWeight:850,color:C.text,margin:"0 0 3px"}}>Explorer les figures</h3>
            <p style={{fontSize:13,color:C.sub,margin:0}}>Ouvre une fiche pour voir l'exemple complet. L'exemple masqué sert seulement de support de rappel, pas d'identification.</p>
          </div>
          {onReloadFigures && <Btn label={figuresStatus==="loading"?"Chargement…":"Recharger"} variant="ghost" small onClick={onReloadFigures} disabled={figuresStatus==="loading"}/>}
        </div>
        <div style={{display:"flex",gap:8,alignItems:"stretch",marginBottom:10}}>
          <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Rechercher une figure…" style={{flex:1,minWidth:0,padding:"10px 14px",borderRadius:12,fontSize:16,border:`1.5px solid ${C.border}`,background:C.solid,color:C.text,outline:"none"}}/>
          <select value={filter} onChange={e=>setFilter(e.target.value)} style={{padding:"10px 12px",borderRadius:12,fontSize:16,border:`1.5px solid ${C.border}`,background:C.solid,color:C.text,outline:"none",maxWidth:190}}>
            {families.map(t=><option key={t}>{t}</option>)}
          </select>
        </div>
        <div className="scroll-list">
          {visible.map(f=>{
            const st = wordStatus(state,f);
            return (
              <div key={f.id} onClick={()=>setSelected(f.id)} style={{padding:"12px 14px",borderRadius:14,cursor:"pointer",background:C.surface,border:`1.5px solid ${C.border}`}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10,marginBottom:3}}>
                  <span className="word-title" style={{fontWeight:800,fontSize:15,color:C.text,minWidth:0}}>{f.word}</span>
                  <Pill label={st} color={STATUS_COLOR[st]}/>
                </div>
                <div style={{fontSize:13,color:C.sub,lineHeight:1.45}}>{f.compact}</div>
                <div style={{fontSize:12,color:C.ter,marginTop:3}}>{f.theme}</div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

// ─── LIBRARY TAB ──────────────────────────────────────────────────────────────
function LibraryTab({words, state, initialFilter="Tous"}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState(initialFilter);
  const [selected,setSelected] = useState(null);

  const themes = useMemo(()=>["Tous","Nouveau","À revoir","Maîtrisé","Fragile",...Array.from(new Set(words.map(w=>w.theme))).sort()],[words]);
  const visible = useMemo(()=>{
    const q = norm(query);
    return words.filter(w=>{
      const hay = norm([w.word,w.compact,w.definition,w.theme,w.nature].join(" "));
      return (!q||hay.includes(q))&&(filter==="Tous"||w.theme===filter||wordStatus(state,w)===filter);
    }).sort((a,b)=>a.word.localeCompare(b.word,"fr"));
  },[query,filter,state,words]);

  const sel = selected?words.find(w=>w.id===selected):null;

  return (
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      <div style={{display:"flex",gap:8,alignItems:"stretch"}}>
        <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Rechercher…"
          style={{flex:1,minWidth:0,padding:"10px 14px",borderRadius:12,fontSize:16,border:`1.5px solid ${C.border}`,background:C.solid,color:C.text,outline:"none"}}/>
        <select value={filter} onChange={e=>setFilter(e.target.value)}
          style={{padding:"10px 12px",borderRadius:12,fontSize:16,border:`1.5px solid ${C.border}`,background:C.solid,color:C.text,outline:"none",maxWidth:180}}>
          {themes.map(t=><option key={t}>{t}</option>)}
        </select>
      </div>
      <p style={{fontSize:12,color:C.ter,margin:0}}>{visible.length} mots</p>

      {sel ? (
        <Card>
          <button onClick={()=>setSelected(null)} style={{background:"none",border:"none",color:C.blue,fontSize:14,cursor:"pointer",padding:0,marginBottom:10,fontWeight:500}}>← Retour</button>
          <div className="word-title" style={{fontSize:28,fontWeight:800,color:C.text,letterSpacing:-0.8,marginBottom:10}}>{sel.word}</div>
          <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:12}}>
            <Pill label={sel.nature} color={C.purple}/>
            <Pill label={sel.theme} color={THEME_COLOR[sel.theme]}/>
            <Pill label={wordStatus(state,sel)} color={STATUS_COLOR[wordStatus(state,sel)]}/>
          </div>
          <p style={{fontSize:16,fontWeight:700,color:C.text,marginBottom:6}}>{sel.compact}</p>
          <p style={{fontSize:14,color:C.sub,lineHeight:1.65,marginBottom:10}}>{sel.definition}</p>
          <ExampleBlock word={sel}/>
          <ConfusionBlock word={sel} words={words} />
          {sel.memoryTip && <p style={{fontSize:13,color:C.sub,lineHeight:1.5,margin:"10px 0 0"}}><strong style={{color:C.text}}>Astuce :</strong> {sel.memoryTip}</p>}
          {sel.etymology && <p style={{fontSize:13,color:C.sub,lineHeight:1.5,margin:"8px 0 0"}}><strong style={{color:C.text}}>Étymologie :</strong> {sel.etymology}</p>}
        </Card>
      ) : (
        <div className="scroll-list">
          {visible.map(w=>{
            const st = wordStatus(state,w);
            return (
              <div key={w.id} onClick={()=>setSelected(w.id)} style={{padding:"12px 14px",borderRadius:14,cursor:"pointer",background:C.surface,border:`1.5px solid ${C.border}`}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10,marginBottom:3}}>
                  <span className="word-title" style={{fontWeight:700,fontSize:15,color:C.text,minWidth:0}}>{w.word}</span>
                  <Pill label={st} color={STATUS_COLOR[st]}/>
                </div>
                <div style={{fontSize:13,color:C.sub,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{w.compact}</div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── STATS TAB ────────────────────────────────────────────────────────────────
function StatsTab({words,figures=[],state,onOpenImport,onReset,onExport,onSync,onReloadRemote,canReloadRemote,onReloadFigures,canReloadFigures,onOpenSources,extraSources=[],duplicateCount=0,sourcesStatus,onNavigateLibrary}) {
  const total = words.length;
  const mastered = words.filter(w=>wordStatus(state,w)==="Maîtrisé").length;
  const dueN = words.filter(w=>isDue(state,w)).length;
  const fragile = words.filter(w=>wordStatus(state,w)==="Fragile").length;
  const seen = words.filter(w=>readP(state,w.id).seen>0).length;
  const figureTotal = figures.length;
  const figureSeen = figures.filter(w=>readP(state,w.id).seen>0).length;
  const figureMastered = figures.filter(w=>wordStatus(state,w)==="Maîtrisé").length;
  const newCount = words.filter(w=>!readP(state,w.id).seen).length;

  const themeStats = useMemo(()=>{
    const map = {};
    words.forEach(w=>{
      if(!map[w.theme]) map[w.theme]={total:0,mastered:0};
      map[w.theme].total++;
      if(wordStatus(state,w)==="Maîtrisé") map[w.theme].mastered++;
    });
    return Object.entries(map).sort((a,b)=>b[1].total-a[1].total);
  },[words,state]);

  // Tuile de stat cliquable si onNavigateLibrary est fourni et filterKey est défini
  const StatCard = ({icon,label,value,color,sub,filterKey}) => {
    const clickable = !!onNavigateLibrary && !!filterKey;
    return (
      <div
        onClick={clickable ? ()=>onNavigateLibrary(filterKey) : undefined}
        title={clickable ? `Voir les mots : ${label}` : undefined}
        style={{
          background:C.surface,backdropFilter:"blur(20px)",border:`1px solid ${clickable?"transparent":C.border}`,
          borderRadius:18,padding:"14px 16px",boxShadow:"0 1px 8px rgba(0,0,0,0.05)",
          cursor:clickable?"pointer":"default",
          transition:"box-shadow 0.18s, border-color 0.18s",
          outline:"none",
          ...(clickable ? {border:`1.5px solid ${color}30`} : {})
        }}
        onMouseEnter={e=>{ if(clickable){ e.currentTarget.style.boxShadow=`0 4px 18px ${color}28`; e.currentTarget.style.borderColor=`${color}70`; }}}
        onMouseLeave={e=>{ if(clickable){ e.currentTarget.style.boxShadow="0 1px 8px rgba(0,0,0,0.05)"; e.currentTarget.style.borderColor=`${color}30`; }}}
      >
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
          <div style={{fontSize:20,marginBottom:4}}>{icon}</div>
          {clickable && <span style={{fontSize:10,color,fontWeight:700,opacity:0.7,letterSpacing:0.5}}>VOIR →</span>}
        </div>
        <div style={{fontSize:24,fontWeight:800,color:color||C.text,fontVariantNumeric:"tabular-nums"}}>{value}</div>
        <div style={{fontSize:12,color:C.sub,marginTop:2,fontWeight:500}}>{label}</div>
        {sub&&<div style={{fontSize:11,color:C.ter,marginTop:2,lineHeight:1.4}}>{sub}</div>}
      </div>
    );
  };

  return (
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      <div className="stats-grid">
        <StatCard icon="📖" label="Total" value={total} color={C.blue} filterKey="Tous"/>
        <StatCard icon="✅" label="Maîtrisés" value={mastered} color={C.green} sub="Rappels espacés confirmés" filterKey="Maîtrisé"/>
        <StatCard icon="🔄" label="À revoir" value={dueN} color={C.red} filterKey="À revoir"/>
        <StatCard icon="⚠️" label="Fragiles" value={fragile} color={C.orange} sub="Difficultés récentes" filterKey="Fragile"/>
        <StatCard icon="👁" label="Vus" value={seen} color={C.purple} filterKey="En cours"/>
        <StatCard icon="✨" label="Nouveaux" value={newCount} color={C.blue} filterKey="Nouveau"/>
        <StatCard icon="🔥" label="Série" value={`${visibleDailyStreak(state.meta)}j`} color={C.orange}/>
        <StatCard icon="✒️" label="Figures" value={figureTotal} color={C.indigo} sub={`${figureSeen} vues · ${figureMastered} maîtrisées`}/>
      </div>

      <Card>
        <h3 style={{fontSize:16,fontWeight:700,color:C.text,marginTop:0,marginBottom:12}}>Progression globale</h3>
        <Bar value={total?(mastered/total)*100:0} color={C.green}/>
        <p style={{fontSize:13,color:C.sub,marginTop:8,marginBottom:0}}>{mastered} / {total} mots maîtrisés · {seen} vus · {state.meta.xp||0} XP</p>
      </Card>

      <Card>
        <h3 style={{fontSize:16,fontWeight:700,color:C.text,marginTop:0,marginBottom:10}}>Régularité récente</h3>
        <ActivityHeatmap days={28}/>
        <p style={{fontSize:12,color:C.ter,margin:"10px 0 0",lineHeight:1.45}}>28 derniers jours d'activité.</p>
      </Card>

      <Card>
        <h3 style={{fontSize:16,fontWeight:700,color:C.text,marginTop:0,marginBottom:14}}>Par thème</h3>
        <div style={{display:"flex",flexDirection:"column",gap:12}}>
          {themeStats.map(([theme,{total:t,mastered:m}])=>(
            <div key={theme}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:4,gap:10}}>
                <span style={{fontSize:13,fontWeight:600,color:C.text}}>{theme}</span>
                <span style={{fontSize:12,color:C.sub}}>{m}/{t}</span>
              </div>
              <Bar value={t?(m/t)*100:0} color={THEME_COLOR[theme]||C.blue}/>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h3 style={{fontSize:16,fontWeight:700,color:C.text,marginTop:0,marginBottom:8}}>Sources de vocabulaire</h3>
        <p style={{fontSize:13,color:C.sub,marginTop:0,marginBottom:12,lineHeight:1.5}}>
          Corpus principal + <strong>{extraSources.length}</strong> source{extraSources.length>1?"s":""} additionnelle{extraSources.length>1?"s":""}. {duplicateCount>0 ? `${duplicateCount} doublon${duplicateCount>1?"s":""} ignoré${duplicateCount>1?"s":""}.` : "Aucun doublon ignoré."}
        </p>
        <Btn label={sourcesStatus==="loading"?"Chargement des sources…":"Gérer les sources JSON"} variant="primary" full onClick={onOpenSources}/>
      </Card>

      <Card>
        <h3 style={{fontSize:16,fontWeight:700,color:C.text,marginTop:0,marginBottom:8}}>Mes données</h3>
        <p style={{fontSize:13,color:C.sub,marginTop:0,marginBottom:12,lineHeight:1.5}}>
          <strong>{total} mots</strong> chargés · progression sauvegardée dans un profil local stable.
        </p>
        <div style={{display:"flex",flexDirection:"column",gap:8}}>
          <Btn label="Mettre à jour le vocabulaire" variant="primary" full onClick={onOpenImport}/>
          {canReloadRemote && <Btn label="Recharger vocabulaire depuis GitHub" variant="ghost" full onClick={onReloadRemote}/>}
          {canReloadFigures && <Btn label="Recharger figures depuis GitHub" variant="ghost" full onClick={onReloadFigures}/>}
          <div style={{display:"flex",gap:8}}>
            <Btn label="Exporter profil" variant="ghost" full onClick={onExport}/>
            <Btn label="Importer profil" variant="ghost" full onClick={onSync}/>
          </div>
          <Btn label="Réinitialiser la progression" variant="ghost" full onClick={onReset}/>
        </div>
        <p style={{fontSize:12,color:C.ter,marginTop:10,lineHeight:1.5}}>
          Le profil conserve progression, sources ajoutées et activité. Une mise à jour de l'app ne doit pas l'effacer.
        </p>
      </Card>
    </div>
  );
}

// ─── ROOT ─────────────────────────────────────────────────────────────────────

// ─── XP HELPERS ──────────────────────────────────────────────────────────────
function calcXP(state, word, mode, sessionStreak = 0) {
  let xp = mode === "discover" ? 3 : mode === "prod" ? 10 : 5;
  const wp = readP(state, word.id);
  if ((wp.wrong || 0) > 0) xp = Math.max(xp, 10);
  else if (wordStatus(state, word) === "Maîtrisé") xp = Math.min(xp, 3);
  // Bonus de série dans la session : +2 à 3 consécutives, +5 à 5, +10 à 10
  if (sessionStreak >= 10) xp += 10;
  else if (sessionStreak >= 5) xp += 5;
  else if (sessionStreak >= 3) xp += 2;
  return xp;
}
function calcStreakBonus(prev, next) {
  for (const m of [3, 5, 10]) {
    if (prev < m && next >= m) return m === 3 ? 2 : m === 5 ? 5 : 10;
  }
  return 0;
}

// ─── HAPTIC FEEDBACK ──────────────────────────────────────────────────────────
// Vibration légère sur bonne réponse, double impulsion sur erreur.
// Silencieux si navigator.vibrate n'est pas supporté (iOS, desktop).
function haptic(type) {
  if (!navigator || !navigator.vibrate) return;
  try {
    if (type === "correct") navigator.vibrate(40);
    else if (type === "wrong") navigator.vibrate([60, 40, 60]);
    else if (type === "milestone") navigator.vibrate([30, 20, 30, 20, 80]);
  } catch {}
}

// ─── QUIZ SESSION (cœurs + XP) ────────────────────────────────────────────────
function QuizSession({words, state, setState, onMilestone, onBack, title, color, filterFn}) {
  const SIZES = [1,5,10,15,20];
  const availableWords = useMemo(() => {
    const base = filterFn ? words.filter(filterFn) : words;
    return base;
  }, [words, state, filterFn]);
  const availableCount = availableWords.length;
  const enabledSizes = SIZES.filter(n => availableCount >= n);
  const defaultSize = enabledSizes.includes(10) ? 10 : (enabledSizes[0] || 5);
  const [maxQ, setMaxQ] = useState(defaultSize);
  const [started, setStarted] = useState(false);
  const [pool, setPool] = useState([]);
  const [idx, setIdx] = useState(0);
  const [streak, setStreak] = useState(0);
  const [xpSession, setXpSession] = useState(0);
  const [log, setLog] = useState([]);
  const [done, setDone] = useState(false);
  const [bonusAwarded, setBonusAwarded] = useState(false);
  const timerRef = useRef(null);
  const retryRef = useRef({});
  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);
  const current = pool[idx];
  const total = pool.length;
  const resetSession = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setIdx(0);  setStreak(0); setXpSession(0); setLog([]); setDone(false); setBonusAwarded(false);
    retryRef.current = {};
  }, []);
  const startSession = useCallback(() => {
    resetSession();
    setPool(shuffle(availableWords).slice(0, maxQ));
    setStarted(true);
  }, [availableWords, maxQ, resetSession]);
  const restartSession = useCallback(() => {
    resetSession();
    setPool(shuffle(availableWords).slice(0, maxQ));
    setStarted(true);
  }, [availableWords, maxQ, resetSession]);
  const perfectSession = done && log.length > 0 && log.every(e => e.ok&&!e.neutral);
  useEffect(() => {
    if (!perfectSession || bonusAwarded) return;
    const ns = awardXpBonus(state, 20, "perfect");
    setState(ns);
    const m = checkMilestones(ns, words);
    if (m) onMilestone(m);
    setBonusAwarded(true);
  }, [perfectSession, bonusAwarded, state, setState, words, onMilestone]);
  const advance = useCallback((ok, responseMode="recog",evidence=null) => {
    if (!current) return;
    haptic(ok ? "correct" : "wrong");
    const newStreak = evidence?.neutral?streak:ok ? streak + 1 : 0;
    let xp = 0;
    if (ok&&!evidence?.neutral) { xp = calcXP(state, current, "recog"); xp += calcStreakBonus(streak, newStreak); }
    const ns = gradeWord(state, current.id, ok ? "good" : "again", responseMode, xp,evidence);
    setState(ns); setStreak(newStreak);
    setXpSession(x => x + xp);
    const newLog = [...log, {word: current, ok,neutral:!!evidence?.neutral}]; setLog(newLog);
    const m = checkMilestones(ns, words); if (m) onMilestone(m);
    let effectiveTotal = total;
    if (!ok) {
      const retry = insertRetryItem(pool, idx, current, retryRef, "review-quiz");
      effectiveTotal = retry.list.length;
      if (retry.inserted) setPool(retry.list);
    }
    timerRef.current = setTimeout(() => { if (idx + 1 >= effectiveTotal) setDone(true); else setIdx(i => i + 1); }, ok ? 600 : 0);
  }, [current, state, setState, streak, idx, total, words, onMilestone, log, pool]);

  if (!started) return (
    <Card style={{display:"flex",flexDirection:"column",gap:16,animation:"fadeSlideIn 0.25s ease"}}>
      <div>
        <button onClick={onBack} style={{background:"none",border:"none",color:C.blue,fontSize:14,cursor:"pointer",padding:0,marginBottom:12,fontWeight:650}}>← Retour</button>
        <h2 style={{fontSize:22,fontWeight:850,color:C.text,margin:"0 0 6px"}}>{title}</h2>
        <p style={{fontSize:14,color:C.sub,lineHeight:1.55,margin:0}}>
          Choisis la durée de ta session selon le temps disponible. Les mots sont tirés parmi ceux disponibles pour ce mode.
        </p>
      </div>
      <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
        {SIZES.map(n => {
          const disabled = availableCount < n;
          return (
            <button key={n} onClick={()=>!disabled&&setMaxQ(n)} disabled={disabled} style={{
              padding:"10px 20px",borderRadius:14,fontWeight:750,fontSize:15,
              border:`2px solid ${maxQ===n?color||C.blue:C.border}`,
              background:maxQ===n?`${color||C.blue}14`:C.solid,
              color:disabled?C.ter:maxQ===n?color||C.blue:C.sub,
              cursor:disabled?"not-allowed":"pointer",
              opacity:disabled?0.5:1
            }}>{n}</button>
          );
        })}
      </div>
      <p style={{fontSize:13,color:C.sub,lineHeight:1.5,margin:0}}>
        {availableCount ? `${availableCount} mots disponibles pour ce quiz.` : "Toutes les révisions sont à jour."}
      </p>
      <Btn label={`Démarrer — ${Math.min(maxQ,availableCount)} mots`} variant="primary" onClick={startSession} disabled={availableCount < 1}/>
    </Card>
  );


  if (done || !current) {
    const nOk = log.filter(e => e.ok&&!e.neutral).length; const nWrong = log.filter(e => !e.ok&&!e.neutral).length;
    const perfect = perfectSession; const totalXp = xpSession + (perfect ? 20 : 0);
    return (
      <div style={{display:"flex",flexDirection:"column",gap:14,animation:"fadeSlideIn 0.3s ease"}}>
        <div style={{textAlign:"center",padding:"24px 0 12px"}}>
          <div style={{fontSize:52,marginBottom:10}}>{perfect ? "🏆" : "🎉"}</div>
          <h2 style={{fontSize:22,fontWeight:800,color:C.text,marginBottom:6}}>{perfect ? "Session parfaite !" : "Session terminée"}</h2>
          <p style={{color:C.sub,fontSize:14}}>+{totalXp} XP · {nOk} ✓ · {nWrong} ✗</p>
          {perfect && <p style={{color:C.orange,fontWeight:700,fontSize:13,marginTop:4}}>+20 XP bonus !</p>}
        </div>
        <Btn label="Retour" variant="primary" full onClick={onBack}/>
      </div>
    );
  }

  return (
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      <div style={{display:"flex",gap:8,alignItems:"center"}}>
        <div style={{flex:1,background:"rgba(0,0,0,0.08)",borderRadius:99,height:5,overflow:"hidden"}}>
          <div style={{height:"100%",borderRadius:99,background:color||C.blue,width:(Math.round(idx/Math.max(total,1)*100))+"%",transition:"width 0.3s"}}/>
        </div>
        <span style={{fontSize:14,color:C.orange,fontWeight:700}}>+{xpSession}</span>
      </div>
      <div style={{fontSize:12,color:C.sub,fontWeight:600,letterSpacing:0.8,textTransform:"uppercase"}}>{title} · {idx+1}/{total}</div>
      <ReviewQuizChoice key={"qs-"+current.id+"-"+idx} word={current} words={words} questionIndex={idx} onAnswer={advance}/>
    </div>
  );
}

function ActiveRecallSession({words, allWords=words, state, setState, onMilestone, onBack}) {
  const SIZES = [5,10,15,20];
  const availableWords = useMemo(() => {
    const seen = words.filter(w => readP(state, w.id).seen > 0);
    const base = seen.length ? seen : words;
    return [...base].sort((a, b) => {
      const ap = readP(state, a.id);
      const bp = readP(state, b.id);
      const scoreA = (ap.needsRebuild ? 1000 : 0) + (isDue(state, a) ? 500 : 0) + Math.max(0, 4 - (ap.recall || 0)) * 80 + Math.max(0, 3 - (ap.prod || 0)) * 60 + (ap.wrong || 0) * 30;
      const scoreB = (bp.needsRebuild ? 1000 : 0) + (isDue(state, b) ? 500 : 0) + Math.max(0, 4 - (bp.recall || 0)) * 80 + Math.max(0, 3 - (bp.prod || 0)) * 60 + (bp.wrong || 0) * 30;
      return scoreB - scoreA;
    });
  }, [words, state]);
  const availableCount = availableWords.length;
  const enabledSizes = SIZES.filter(n => availableCount >= n);
  const defaultSize = enabledSizes.includes(10) ? 10 : (enabledSizes[0] || 5);
  const [maxQ, setMaxQ] = useState(defaultSize);
  const [started, setStarted] = useState(false);
  const [pool, setPool] = useState([]);
  const [idx, setIdx] = useState(0);
  const [inputVal, setInputVal] = useState("");
  const [streak, setStreak] = useState(0);
  const [xpSession, setXpSession] = useState(0);
  const [log, setLog] = useState([]);
  const [done, setDone] = useState(false);
  const timerRef = useRef(null);
  const retryRef = useRef({});

  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);

  const total = pool.length;
  const current = pool[idx];

  const resetSession = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setIdx(0); setInputVal(""); setStreak(0); setXpSession(0); setLog([]); setDone(false);
    retryRef.current = {};
  }, []);

  const startSession = useCallback(() => {
    resetSession();
    const priority = availableWords.slice(0, maxQ);
    setPool(priority);
    setStarted(true);
  }, [availableWords, maxQ, resetSession]);

  const restartSession = useCallback(() => {
    resetSession();
    setPool(availableWords.slice(0, maxQ));
    setStarted(true);
  }, [availableWords, maxQ, resetSession]);

  const advance = useCallback((ok) => {
    if (!current) return;
    const newStreak = ok ? streak + 1 : 0;
    let xp = 0;
    if (ok) { xp = calcXP(state, current, "prod", newStreak); xp += calcStreakBonus(streak, newStreak); }
    const ns = gradeWord(state, current.id, ok ? "good" : "again", "prod", xp);
    setState(ns);
    setStreak(newStreak);
    setXpSession(x => x + xp);
    setLog(l => [...l, { word:current, ok }]);
    const m = checkMilestones(ns, allWords); if (m) onMilestone(m);
    let effectiveTotal = total;
    if (!ok) {
      const retry = insertRetryItem(pool, idx, current, retryRef, "active-recall");
      effectiveTotal = retry.list.length;
      if (retry.inserted) setPool(retry.list);
    }
    timerRef.current = setTimeout(() => {
      setInputVal("");
      if (idx + 1 >= effectiveTotal) setDone(true);
      else setIdx(i => i + 1);
    }, ok ? 650 : 0);
  }, [current, streak, state, setState, allWords, onMilestone, total, pool, idx]);

  if (!started) return (
    <Card style={{display:"flex",flexDirection:"column",gap:16,animation:"fadeSlideIn 0.25s ease"}}>
      <div>
        <button onClick={onBack} style={{background:"none",border:"none",color:C.blue,fontSize:14,cursor:"pointer",padding:0,marginBottom:12,fontWeight:650}}>← Retour</button>
        <h2 style={{fontSize:22,fontWeight:850,color:C.text,margin:"0 0 6px"}}>Rappel actif</h2>
        <p style={{fontSize:14,color:C.sub,lineHeight:1.55,margin:0}}>
          Lis la définition puis retrouve le mot sans choix. Les erreurs reviennent quelques questions plus tard.
        </p>
      </div>
      <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
        {SIZES.map(n => {
          const disabled = availableCount < n;
          return (
            <button key={n} onClick={()=>!disabled&&setMaxQ(n)} disabled={disabled} style={{
              padding:"10px 20px",borderRadius:14,fontWeight:750,fontSize:15,
              border:`2px solid ${maxQ===n?C.green:C.border}`,
              background:maxQ===n?`${C.green}14`:C.solid,
              color:disabled?C.ter:maxQ===n?C.green:C.sub,
              cursor:disabled?"not-allowed":"pointer",
              opacity:disabled?0.5:1
            }}>{n}</button>
          );
        })}
      </div>
      <p style={{fontSize:13,color:C.sub,lineHeight:1.5,margin:0}}>
        {availableCount >= 5 ? `${availableCount} mots disponibles, priorité aux rappels faibles.` : `Actuellement : ${availableCount} mot${availableCount>1?"s":""} disponible${availableCount>1?"s":""}.`}
      </p>
      <Btn label={`Démarrer — ${Math.min(maxQ, availableCount)} mots`} variant="primary" onClick={startSession} disabled={availableCount < 1}/>
    </Card>
  );

  if (done || !current) {
    const nOk = log.filter(e => e.ok).length;
    const nWrong = log.filter(e => !e.ok).length;
    return (
      <div style={{display:"flex",flexDirection:"column",gap:14,animation:"fadeSlideIn 0.3s ease"}}>
        <div style={{textAlign:"center",padding:"24px 0 12px"}}>
          <div style={{fontSize:52,marginBottom:10}}>{nWrong ? "🧠" : "🏆"}</div>
          <h2 style={{fontSize:22,fontWeight:800,color:C.text,marginBottom:6}}>Rappel terminé</h2>
          <p style={{color:C.sub,fontSize:14}}>+{xpSession} XP · {nOk} ✓ · {nWrong} ✗</p>
        </div>
        <div style={{display:"flex",gap:10,justifyContent:"center",flexWrap:"wrap"}}>
          <Btn label="Rejouer" variant="primary" onClick={restartSession}/>
          <Btn label="Retour" variant="ghost" onClick={onBack}/>
        </div>
      </div>
    );
  }

  return (
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      <div style={{display:"flex",gap:8,alignItems:"center"}}>
        <div style={{flex:1,background:"rgba(0,0,0,0.08)",borderRadius:99,height:5,overflow:"hidden"}}>
          <div style={{height:"100%",borderRadius:99,background:C.green,width:(Math.round(idx/Math.max(total,1)*100))+"%",transition:"width 0.3s"}}/>
        </div>
        {streak >= 3 && <span style={{fontSize:13,color:C.orange,fontWeight:800}}>🔥{streak}</span>}
        <span style={{fontSize:14,color:C.orange,fontWeight:700}}>+{xpSession}</span>
      </div>
      <div style={{fontSize:12,color:C.sub,fontWeight:600,letterSpacing:0.8,textTransform:"uppercase"}}>Rappel actif · {idx+1}/{total}</div>
      <div className="question-card" style={{background:C.surface,backdropFilter:"blur(20px)",border:`1px solid ${C.border}`,borderRadius:22,padding:"26px 22px",boxShadow:"0 4px 24px rgba(0,0,0,0.07)"}}>
        <StepProd key={`active-recall-${current.id}-${idx}`} word={current} inputVal={inputVal} setInputVal={setInputVal} exampleIndex={idx % 2} onAnswer={advance}/>
      </div>
    </div>
  );
}

// ─── FLASHCARD SESSION ────────────────────────────────────────────────────────
function FlashcardSession({words, state, setState, onMilestone, onBack}) {
  const SIZES = [5, 10, 15, 20];
  const [maxQ, setMaxQ] = useState(null);
  const [batchOffset, setBatchOffset] = useState(0);

  const shuffledAll = useMemo(() => {
    const seen = words.filter(w => readP(state, w.id).seen > 0);
    return shuffle(seen.length ? seen : words);
  }, [maxQ]);

  const pool = useMemo(() => {
    if (!maxQ) return [];
    return shuffledAll.slice(batchOffset, batchOffset + maxQ);
  }, [shuffledAll, batchOffset, maxQ]);

  const [idx, setIdx] = useState(0);
  const [shown, setShown] = useState(false);
  const [batchDone, setBatchDone] = useState(false);

  const availableCount = useMemo(() => {
    const seen = words.filter(w => readP(state, w.id).seen > 0);
    return (seen.length ? seen : words).length;
  }, [words, state]);

  const startSession = (size) => { setMaxQ(size); setBatchOffset(0); setIdx(0); setShown(false); setBatchDone(false); };

  if (!maxQ) {
    return (
      <Card style={{display:"flex",flexDirection:"column",gap:18,animation:"fadeSlideIn 0.25s ease"}}>
        <div>
          <button onClick={onBack} style={{background:"none",border:"none",color:C.blue,fontSize:14,cursor:"pointer",padding:0,marginBottom:12,fontWeight:650}}>← Retour</button>
          <h2 style={{fontSize:22,fontWeight:850,color:C.text,margin:"0 0 6px"}}>Révision Définitions</h2>
          <p style={{fontSize:14,color:C.sub,lineHeight:1.55,margin:"0 0 16px"}}>
            Retourne les cartes, rappelle la définition mentalement, puis auto-évalue. Choisis le nombre de mots.
          </p>
        </div>
        <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
          {SIZES.map(n => {
            const disabled = availableCount < n;
            return (
              <button key={n} onClick={()=>!disabled&&startSession(n)} disabled={disabled} style={{
                padding:"10px 22px",borderRadius:14,fontWeight:750,fontSize:15,
                border:"2px solid "+(disabled?C.border:C.purple),
                background:disabled?C.solid:`${C.purple}10`,
                color:disabled?C.ter:C.purple,
                cursor:disabled?"not-allowed":"pointer",
                opacity:disabled?0.5:1
              }}>{n}</button>
            );
          })}
        </div>
        <p style={{fontSize:13,color:C.sub,margin:0}}>
          {availableCount} mots disponibles (vus au moins une fois).
        </p>
      </Card>
    );
  }

  if (!pool.length) return (
    <Card style={{textAlign:"center",padding:"40px 24px"}}>
      <p style={{color:C.sub,marginBottom:16}}>Aucun mot vu. Lance d'abord la routine !</p>
      <Btn label="Retour" variant="primary" onClick={onBack}/>
    </Card>
  );

  const current = pool[idx];

  if (batchDone) {
    const hasMore = batchOffset + maxQ < shuffledAll.length;
    return (
      <div style={{textAlign:"center",padding:"32px 0",display:"flex",flexDirection:"column",gap:14,alignItems:"center"}}>
        <div style={{fontSize:48}}>✅</div>
        <h2 style={{fontSize:20,fontWeight:800,color:C.text}}>Lot de {pool.length} mots revu !</h2>
        {hasMore ? <Btn label="Continuer avec d'autres mots" variant="primary" onClick={()=>{setBatchOffset(b=>b+maxQ);setIdx(0);setShown(false);setBatchDone(false);}}/> : <Btn label="Tout revu !" variant="default" disabled/>}
        <Btn label="Changer le nombre" variant="ghost" onClick={()=>setMaxQ(null)}/>
        <Btn label="Retour" variant="ghost" onClick={onBack}/>
      </div>
    );
  }
  if (!current) return null;
  const cx = readP(state, current.id);

  const grade = (rating) => {
    haptic(rating === "again" ? "wrong" : "correct");
    const xp = rating === "again" ? 0 : rating === "easy" ? 8 : rating === "good" ? 10 : 15;
    const ns = gradeWord(state, current.id, rating, "recog", xp);
    setState(ns); const m = checkMilestones(ns, words); if (m) onMilestone(m);
    setShown(false);
    if (idx + 1 >= pool.length) setBatchDone(true); else setIdx(i => i + 1);
  };

  return (
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <span style={{fontSize:12,color:C.sub,fontWeight:600,textTransform:"uppercase",letterSpacing:0.8}}>Carte {idx+1}/{pool.length}</span>
        <div style={{display:"flex",gap:3}}>{pool.map((_,i)=><div key={i} style={{width:16,height:5,borderRadius:99,background:i<idx?C.green:i===idx?C.blue:"rgba(0,0,0,0.1)"}}/>)}</div>
      </div>
      <Card>
        <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:12}}><Pill label={current.nature} color={C.purple}/><Pill label={current.theme} color={THEME_COLOR[current.theme]}/></div>
        <WordTitle>{current.word}</WordTitle>
        {!shown ? (
          <><p style={{fontSize:14,color:C.ter,marginBottom:12}}>Retrouve mentalement la définition, puis révèle.</p><ExampleBlock word={current} showLabel={false} fontSize={14}/><Btn label="Révéler la définition" variant="primary" full onClick={()=>setShown(true)}/></>
        ) : (
          <>
            <p style={{fontSize:17,fontWeight:700,color:C.text,marginBottom:6}}>{current.compact}</p>
            <p style={{fontSize:14,color:C.sub,lineHeight:1.65,marginBottom:10}}>{current.definition}</p>
            <ExampleBlock word={current}/><ConfusionBlock word={current} words={words} compact/>
            <div style={{background:"rgba(0,0,0,0.04)",borderRadius:12,padding:"10px 14px",marginBottom:14}}>
              <div style={{fontSize:12,color:C.sub,display:"flex",gap:16,marginBottom:6,flexWrap:"wrap"}}><span>Recog. {cx.recog}/6</span><span>Contexte {cx.context||0}/6</span><span>Prod. {cx.prod}/6</span><span>Rappel {cx.recall||0}</span><span>{getRate(state,current)}%</span></div>
              <Bar value={(cx.mastery/6)*100} color={C.blue}/>
            </div>
            <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
              {[["Oublié","again",C.red],["Difficile","hard",C.orange],["Bien","good",C.blue],["Facile","easy",C.green]].map(([l,r,c])=>(
                <button key={r} onClick={()=>grade(r)} style={{flex:1,minWidth:86,padding:"9px 4px",borderRadius:12,border:"1.5px solid "+c+"30",background:c+"12",color:c,fontWeight:700,fontSize:13,cursor:"pointer"}}>{l}</button>
              ))}
            </div>
          </>
        )}
      </Card>
    </div>
  );
}

// ─── LEARN TAB NEW ────────────────────────────────────────────────────────────
function LearnTabNew({words, state, setState, onMilestone, initialMode=null, onStartNuance}) {
  const [mode, setMode] = useState(initialMode);
  const seenWords = useMemo(() => words.filter(w => readP(state, w.id).seen > 0), [state, words]);
  const errorWords = useMemo(() => words.filter(w => isDue(state,w) && wordStatus(state,w)==="Fragile"), [state, words]);
  const dueWords = useMemo(() => words.filter(w => isDue(state, w) && readP(state, w.id).seen > 0), [state, words]);
  const recallWords = useMemo(() => {
    const seen = seenWords.length ? seenWords : words;
    return seen.filter(w => {
      const p = readP(state, w.id);
      return (p.recall || 0) < 4 || (p.prod || 0) < 3 || p.needsRebuild || isDue(state, w);
    });
  }, [state, words, seenWords]);

  if (mode === "cards") return <FlashcardSession words={words} state={state} setState={setState} onMilestone={onMilestone} onBack={()=>setMode(null)}/>;
  if (mode === "active-recall") return <ActiveRecallSession words={recallWords.length ? recallWords : words} allWords={words} state={state} setState={setState} onMilestone={onMilestone} onBack={()=>setMode(null)}/>;
  if (mode === "quiz-review") return <QuizSession words={words} state={state} setState={setState} onMilestone={onMilestone} onBack={()=>setMode(null)} title="Quiz de révision" color={C.purple} filterFn={w=>readP(state,w.id).seen>0}/>;
  if (mode === "quiz-due") return <QuizSession words={words} state={state} setState={setState} onMilestone={onMilestone} onBack={()=>setMode(null)} title="À revoir" color={C.orange} filterFn={w=>isDue(state,w)&&readP(state,w.id).seen>0}/>;
  if (mode === "quiz-errors") return <QuizSession words={words} state={state} setState={setState} onMilestone={onMilestone} onBack={()=>setMode(null)} title="Quiz erreurs" color={C.red} filterFn={w=>isDue(state,w)&&wordStatus(state,w)==="Fragile"}/>;

  const card = (col, disabled, onClick, icon, title, desc, badge) => (
    <button onClick={disabled ? undefined : onClick} style={{textAlign:"left",background:C.solid,border:"1.5px solid "+col+"30",borderRadius:18,padding:"18px 20px",cursor:disabled?"not-allowed":"pointer",opacity:disabled?0.55:1,boxShadow:"0 1px 10px rgba(0,0,0,0.04)",width:"100%"}}>
      <div style={{display:"flex",gap:12,alignItems:"flex-start"}}>
        <span style={{fontSize:26,background:col+"12",color:col,borderRadius:12,width:44,height:44,display:"inline-flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>{icon}</span>
        <div style={{minWidth:0}}>
          <p style={{fontSize:16,fontWeight:800,color:C.text,margin:"0 0 4px"}}>{title}</p>
          <p style={{fontSize:13,color:C.sub,lineHeight:1.5,margin:"0 0 6px"}}>{desc}</p>
          <span style={{fontSize:12,color:col,fontWeight:600}}>{badge}</span>
        </div>
      </div>
    </button>
  );

  return (
    <div style={{display:"flex",flexDirection:"column",gap:14,animation:"fadeSlideIn 0.25s ease"}}>
      <div style={{marginBottom:4}}>
        <h2 style={{fontSize:22,fontWeight:800,color:C.text,margin:"0 0 4px",letterSpacing:-0.5}}>Révision ciblée</h2>
        <p style={{fontSize:13,color:C.sub,margin:0}}>Sessions guidées par ta progression : mots vus, dus, fragiles ou erreurs.</p>
      </div>
      {card(C.purple, false, ()=>setMode("cards"), "📚", "Définitions", "Revois les mots par lot de 20. Retourne la carte pour voir la définition.", seenWords.length+" mots vus disponibles")}
      {card(C.green, recallWords.length<1, ()=>setMode("active-recall"), "⌨️", "Rappel actif", "Retrouve le mot à partir de sa définition, sans choix. Les erreurs reviennent dans la session.", recallWords.length+" mots prioritaires")}
      {card(C.orange, dueWords.length<1, ()=>setMode("quiz-due"), "↻", "À revoir", "Révision des mots arrivés à échéance.", dueWords.length+" mots à revoir")}
      {card(C.blue, seenWords.length<5, ()=>setMode("quiz-review"), "⚡", "Quiz des mots vus", "QCM ciblé sur les mots déjà rencontrés, sans inclure les mots totalement nouveaux.", seenWords.length>=5 ? seenWords.length+" mots disponibles" : "Il faut au moins 5 mots vus")}
      {card(C.red, errorWords.length<1, ()=>setMode("quiz-errors"), "🎯", "Quiz erreurs", "Révision des mots fragiles arrivés à échéance.", errorWords.length+" mots fragiles à revoir")}
      {card(C.indigo, words.length<4, onStartNuance, "🎯", "Nuance", "Distingue les mots proches et choisis le terme le plus precis dans un contexte.", words.length>=4 ? "Mode precision" : "Il faut au moins 4 mots")}
    </div>
  );
}

// ─── QUIZ TAB NEW (cœurs + XP sur quick) ─────────────────────────────────────
function QuizTabNew({words, state, setState, onMilestone, mode="quick", onModeChange}) {
  if (mode === "nuance") return <NuanceQuiz words={words} state={state} setState={setState} onMilestone={onMilestone} onBackToQuick={()=>onModeChange&&onModeChange("quick")}/>;

  const SIZES = [5,10,15,20];
  const [maxQ, setMaxQ] = useState(10);
  const [started, setStarted] = useState(false);
  const [streak, setStreak] = useState(0);
  const [xpSession, setXpSession] = useState(0);
  const [count, setCount] = useState(0);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [bonusAwarded, setBonusAwarded] = useState(false);
  const [w, setW] = useState(null);
  const [selected, setSelected] = useState(null);
  const stateRef = useRef(state);
  const askedRef = useRef(new Set());
  const timerRef = useRef(null);

  useEffect(() => { stateRef.current = state; }, [state]);
  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);
  const perfectSession = done && score === maxQ;
  useEffect(() => {
    if (!perfectSession || bonusAwarded) return;
    const ns = awardXpBonus(stateRef.current, 20, "perfect");
    stateRef.current = ns;
    setState(ns);
    const m = checkMilestones(ns, words);
    if (m) onMilestone(m);
    setBonusAwarded(true);
  }, [perfectSession, bonusAwarded, setState, words, onMilestone]);

  const quiz = useMemo(() => w ? {w, options: shuffle([w,...smartDistractors(w, words, 3)])} : null, [w, words]);

  const getNext = useCallback(() => {
    const next = candidates(stateRef.current, words, "practice", 1, askedRef.current)[0];
    return next || null;
  }, [words]);

  const startQuiz = () => {
    askedRef.current = new Set();
    setCount(0); setScore(0); setDone(false); setSelected(null);
     setStreak(0); setXpSession(0); setBonusAwarded(false);
    const eligible = candidates(stateRef.current, words, "practice", words.length).length;
    if (!eligible) return;
    setMaxQ(Math.min(maxQ, eligible));
    setW(getNext()); setStarted(true);
  };

  const moveNext = (nextCount) => {
    setCount(nextCount);
    if (nextCount >= maxQ) { setDone(true); setStarted(false); }
    else {
      const next = getNext();
      if (!next) { setMaxQ(nextCount); setDone(true); setStarted(false); }
      else { setSelected(null); setW(next); }
    }
  };

  const handleAnswer = (o, responseMode="recog",evidence=null) => {
    if (selected || !w) return;
    setSelected(o.id);
    askedRef.current.add(w.id);
    const ok = o.id === w.id;
    haptic(ok ? "correct" : "wrong");
    const newStreak = evidence?.neutral?streak:ok ? streak + 1 : 0;
    let xp = 0;
    if (ok&&!evidence?.neutral) { xp = calcXP(stateRef.current, w, "recog"); xp += calcStreakBonus(streak, newStreak); }
    const ns = gradeWord(stateRef.current, w.id, ok ? "good" : "again", responseMode, xp,evidence);
    stateRef.current = ns; setState(ns); setStreak(newStreak);
    setXpSession(x => x + xp);
    const m = checkMilestones(ns, words); if (m) onMilestone(m);
    if (ok&&!evidence?.neutral) setScore(s => s+1);
    const next = count + 1;
    if (ok) timerRef.current = setTimeout(() => moveNext(next), 650);
  };


  if (!started && !done) return (
    <Card style={{textAlign:"center",padding:"36px 24px"}}>
      <div style={{fontSize:48,marginBottom:14}}>⚡️</div>
      <h2 style={{fontSize:22,fontWeight:800,color:C.text,marginBottom:8}}>Quiz libres</h2>
      <p style={{fontSize:14,color:C.sub,marginBottom:24,lineHeight:1.6}}>Exercices courts à lancer quand tu veux, sans priorité de révision imposée.</p>
      <div style={{display:"flex",gap:10,justifyContent:"center",marginBottom:28,flexWrap:"wrap"}}>
        {SIZES.map(n=><button key={n} onClick={()=>setMaxQ(n)} style={{padding:"10px 22px",borderRadius:14,fontWeight:700,fontSize:15,border:"2px solid "+(maxQ===n?C.blue:C.border),background:maxQ===n?C.blue+"14":C.solid,color:maxQ===n?C.blue:C.sub,cursor:"pointer"}}>{n}</button>)}
      </div>
      <Btn label={"Démarrer le quiz rapide — "+maxQ+" questions"} variant="primary" onClick={startQuiz}/>
      <div style={{marginTop:16,paddingTop:16,borderTop:`1px solid ${C.border}`}}>
        <SessionButton title="Mode nuance" subtitle="Distinguer les mots proches dans un contexte." icon="🎯" color={C.indigo} onClick={()=>onModeChange&&onModeChange("nuance")}/>
      </div>
    </Card>
  );

  if (done) {
    const perfect = score === maxQ; const totalXp = xpSession + (perfect ? 20 : 0);
    return (
      <Card style={{textAlign:"center",padding:"36px 24px"}}>
        <div style={{fontSize:56,marginBottom:12}}>{perfect?"🏆":score>=maxQ*0.8?"👍":"💪"}</div>
        <h2 style={{fontSize:24,fontWeight:800,color:C.text,marginBottom:8}}>{score} / {maxQ}</h2>
        <p style={{fontSize:15,color:C.sub,marginBottom:8}}>+{totalXp} XP{perfect?" · Session parfaite !":""}</p>
        <div style={{display:"flex",gap:10,justifyContent:"center",flexWrap:"wrap",marginTop:16}}>
          <Btn label="Rejouer" variant="primary" onClick={startQuiz}/>
          <Btn label="Changer le nombre" variant="ghost" onClick={()=>{setDone(false);setStarted(false);}}/>
        </div>
      </Card>
    );
  }

  if (!w || !quiz) return <div style={{color:C.sub,textAlign:"center",padding:48}}>Chargement…</div>;
  if (quiz.options.length < 3) return <Card>
    <p style={{color:C.sub,marginBottom:8}}>Question {count+1}/{maxQ} · +{xpSession} XP</p>
    <Bar value={(count/maxQ)*100} color={C.blue}/>
    <SafeRecallFallback key={w.id} word={w}
    onAnswer={(ok,responseMode,evidence)=>{handleAnswer({id:ok?w.id:"__wrong__"},responseMode||"guided",evidence);if(!ok)moveNext(count+1);}}/></Card>;
  const wrong = selected && selected !== w.id;

  return (
    <div style={{display:"flex",flexDirection:"column",gap:12}}>
      <div style={{display:"flex",alignItems:"center",gap:10}}>
        <div style={{flex:1}}><Bar value={(count/maxQ)*100} color={C.blue}/></div>
        <span style={{fontSize:13,color:C.sub,fontWeight:600}}>{count+1}/{maxQ}</span>
        <span style={{fontSize:13,color:C.orange,fontWeight:700}}>+{xpSession}</span>
      </div>
      <Card>
        <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:10}}><Pill label={w.nature} color={C.purple}/><Pill label={w.theme} color={THEME_COLOR[w.theme]}/></div>
        <WordTitle>{w.word}</WordTitle>
        <div className="choice-grid">
          {quiz.options.map(o => {
            let bg=C.solid,border=C.border,color=C.text,weight=500;
            if (selected) { if(o.id===w.id){bg=C.green+"22";border=C.green;weight=700;} else if(o.id===selected){bg=C.red+"18";border=C.red;color=C.sub;} else color=C.ter; }
            return <button key={o.id} onClick={()=>handleAnswer(o)} disabled={!!selected} style={{padding:"13px 12px",borderRadius:14,border:"1.5px solid "+border,background:bg,textAlign:"left",cursor:selected?"default":"pointer",fontSize:13,fontWeight:weight,color,lineHeight:1.45,transition:"all 0.25s"}}>{o.compact}{o.id===w.id&&selected?" ✓":""}</button>;
          })}
        </div>
        {wrong && (
          <div style={{marginTop:14,animation:"fadeSlideIn 0.3s ease"}}>
            <LearningFeedback word={w} chosen={quiz.options.find(o=>o.id===selected)}/>
            <Btn label="J'ai compris" variant="primary" full onClick={()=>moveNext(count+1)}/>
          </div>
        )}
      </Card>
    </div>
  );
}

function ShortExercise({word,progress,words,onAnswer}) {
  const [format]=useState(()=>chooseLearningFormat(word,progress,words));
  const [answerIndex]=useState(()=>Math.floor(Math.random()*4));
  const [clozePrompt]=useState(()=>validClozePrompt(word));
  const [shown,setShown]=useState(false);
  const [input,setInput]=useState("");
  const [result,setResult]=useState(null);
  if(!progress.seen)return <StepDiscover word={word} words={words} onNext={()=>onAnswer("good","discover")}/>;
  if(format==="flashcard")return <div>
    <p>Flashcard · retrouve le sens du mot</p><h2>{word.word}</h2>
    {!shown?<Btn label="Afficher la réponse" full onClick={()=>setShown(true)}/>:<>
      <LearningFeedback word={word}/><p>Comment l'avais-tu retrouvé avant de retourner la carte ?</p>
      <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>{[["again","À revoir"],["hard","Difficile"],["good","Retrouvé"],["easy","Facile"]].map(([r,label])=><Btn key={r} label={label} onClick={()=>onAnswer(r,"recog")}/>)}</div>
    </>}
  </div>;
  if(format==="qcm")return <StepChoice word={word} words={words} mode="term" answerIndex={answerIndex} onAnswer={(ok,mode,evidence)=>onAnswer(ok?"good":"again",mode||"recog",evidence)}/>;
  return <GuidedRecall word={word} level={AtelierLearning.level(progress,localDateKey())} context={format==="cloze"&&AtelierLearning.normalize(progress,localDateKey()).phase!=="consolidated"} onAnswer={r=>onAnswer(r.neutral?"good":r.ok?"good":"again",r.neutral?"discover":r.kind==="context"?"context":r.assisted?"guided":"prod",r)}/>;
}

function ShortSession({words,state,setState,onBack}) {
  const [queue,setQueue]=useState(()=>buildShortSession(state,words));
  const [freePractice,setFreePractice]=useState(false);
  const [index,setIndex]=useState(0);

  const answered=useRef(false);
  const retries=useRef({});
  const [finished,setFinished]=useState([]);
  const initialCount=useRef(queue.length);
  const word=queue[index];
  const answer=(rating,mode="prod",evidence=null)=>{
    if(answered.current||!word)return;
    answered.current=true;
    const next=gradeWord(state,word.id,rating,mode,freePractice?0:undefined,evidence);
    setState(next);
    setFinished(ids=>[...new Set([...ids,word.id])]);
    if(rating==="again")setQueue(q=>insertRetryItem(q,index,word,retries,"short").list);
    setIndex(i=>i+1);
  };
  useEffect(()=>{answered.current=false;},[index]);
  if(!word)return <Card>
    <h2>{initialCount.current?"Séance terminée":"Tout est à jour"}</h2>
    <p>{finished.length} mot{finished.length>1?"s":""} travaillé{finished.length>1?"s":""}.</p>
    {!initialCount.current&&<p>Prochaine révision : {getNextDueAt(state,words)?new Date(getNextDueAt(state,words)).toLocaleString("fr-FR"):"aucune prévue"}.</p>}
    {!initialCount.current&&<Btn label="Entraînement libre · sans XP" disabled={!words.length} onClick={()=>{const list=words.slice(0,5);setFreePractice(true);setQueue(list);setIndex(0);setFinished([]);initialCount.current=list.length;answered.current=false;}}/>}
    <Btn label="Retour à l'accueil" onClick={onBack}/>
  </Card>;
  return <Card>
    <Btn label="Retour" variant="ghost" onClick={onBack}/>
    <h2>Séance courte</h2>
    <p>{finished.length}/{initialCount.current} mots travaillés · les erreurs font partie de l'apprentissage</p>
    <ProgressMeter label="Progression de la séance" value={finished.length} max={initialCount.current}/>
    <ShortExercise key={index+word.id} word={word} progress={readP(state,word.id)} words={words} onAnswer={answer}/>
  </Card>;
}

function App() {
  const now = useLocalNow();
  const [crosswordOpen,setCrosswordOpen]=useState(false);
  const [crossword,setCrossword]=useState(null);
  const crosswordWorker=useRef(null),crosswordRequest=useRef(0),crosswordTimer=useRef(null),crosswordGraded=useRef(new Set());
  const stopCrosswordWorker=()=>{crosswordWorker.current?.terminate();crosswordWorker.current=null;clearTimeout(crosswordTimer.current);};
  const closeCrossword=()=>{crosswordRequest.current++;stopCrosswordWorker();setCrosswordOpen(false);if(crossword?.status==="loading")setCrossword(null);};
  const clearCrossword=()=>{crosswordRequest.current++;stopCrosswordWorker();setCrosswordOpen(false);setCrossword(null);};
  useEffect(()=>()=>{stopCrosswordWorker();},[]);
  const [reviewData,setReviewData]=useState(loadQcmReviewCache);
  useEffect(()=>{
    let active=true;
    fetch("./data/qcm-reviewed.json").then(r=>{if(!r.ok)throw new Error("Review data unavailable");return r.json();}).then(data=>{
      if(data?.version!==1||!Array.isArray(data.entries))return;
      if(active)setReviewData(data);
      try{localStorage.setItem("av-qcm-review-v1",JSON.stringify(data));}catch{}
    }).catch(()=>{});
    return ()=>{active=false;};
  },[]);
  const initialStoredWords = useMemo(()=>loadCustomWords(),[]);
  const initialStoredFigures = useMemo(()=>loadCustomFigures(),[]);
  const initialExtraSources = useMemo(()=>loadExtraSources(),[]);
  const initialSourceCache = useMemo(()=>loadSourceCache(),[]);
  const [tab,setTab] = useState("home");
  const [learnMode,setLearnMode] = useState("smart");
  const [quizMode,setQuizMode] = useState("quick");
  const [state,setState] = useState(loadProgress);
  // Un autre onglet a enregistré : repartir de sa progression, sinon la prochaine réponse l'écraserait.
  useEffect(()=>{
    const onStorage=e=>{if(e.key===STORE_PROFILE)setState(loadProgress());};
    window.addEventListener("storage",onStorage);
    return ()=>window.removeEventListener("storage",onStorage);
  },[]);
  const [learningSettings,setLearningSettings]=useState(()=>loadProfile().learningSettings);
  const changeLearningSettings=value=>{const normalized=normalizeLearningSettings(value);updateProfilePatch({learningSettings:normalized});setLearningSettings(normalized);};
  const [rawWords,setRawWords] = useState(()=>initialStoredWords || (VOCAB_URL ? [] : SEED_WORDS));
  const [importedWords,setImportedWords] = useState(loadImportedWords);
  const [rawFigures,setRawFigures] = useState(()=>initialStoredFigures || (FIGURES_URL ? [] : SEED_FIGURES));
  const [hasStoredWords,setHasStoredWords] = useState(()=>!!initialStoredWords);
  const [hasStoredFigures,setHasStoredFigures] = useState(()=>!!initialStoredFigures);
  const [showImport,setShowImport] = useState(false);
  const [showSources,setShowSources] = useState(false);
  const [showReset,setShowReset] = useState(false);
  const [showSync,setShowSync] = useState(false);
  const [milestone,setMilestone] = useState(null);
  const [extraSources,setExtraSources] = useState(initialExtraSources);
  const [extraWordsBySource,setExtraWordsBySource] = useState(initialSourceCache);
  const [sourcesStatus,setSourcesStatus] = useState(null);
  const [fetchStatus,setFetchStatus] = useState(()=>initialStoredWords || !VOCAB_URL ? null : "loading");
  const [figuresStatus,setFiguresStatus] = useState(()=>initialStoredFigures || !FIGURES_URL ? null : "loading");

  const mainWords = useMemo(()=>buildWords(rawWords,"vocab",reviewData),[rawWords,reviewData]);
  const extraWordGroups = useMemo(()=>extraSources.filter(s=>s.enabled !== false).map(src => ({
    sourceId: src.id,
    sourceLabel: src.label,
    items: buildWords(extraWordsBySource[src.id] || [], "vocab",reviewData)
  })), [extraSources, extraWordsBySource,reviewData]);
  const mergedVocabulary = useMemo(()=>mergeWordsPriority([
    // Sans liste téléchargée, mainWords ne contient que la démonstration : inutile à côté de vrais mots.
    { sourceId:"vocab-general", sourceLabel:"Vocabulaire principal", items: hasStoredWords || !importedWords.length ? mainWords : [] },
    { sourceId:"import-manuel", sourceLabel:"Mots importés", items: buildWords(importedWords,"vocab",reviewData) },
    ...extraWordGroups
  ]), [mainWords, hasStoredWords, importedWords, reviewData, extraWordGroups]);
  const words = mergedVocabulary.items;
  const duplicateWords = mergedVocabulary.skipped;
  const figures = useMemo(()=>buildWords(rawFigures,"figure",reviewData),[rawFigures,reviewData]);
  const allItems = useMemo(()=>[...words, ...figures],[words,figures]);
  const total = words.length;
  const mastered = words.filter(w=>wordStatus(state,w)==="Maîtrisé").length;
  const figuresMastered = figures.filter(w=>wordStatus(state,w)==="Maîtrisé").length;
  const dueCount = useMemo(()=>words.filter(w=>isDue(state,w)&&readP(state,w.id).seen>0).length,[words,state]);
  const startCrossword=(fresh=false)=>{
    if(!fresh&&crossword?.status==="ready"){setCrosswordOpen(true);return;}
    stopCrosswordWorker();const id=++crosswordRequest.current;
    crosswordGraded.current=new Set();setCrosswordOpen(true);setCrossword({status:"loading"});
    try{
      const worker=new Worker("./crossword-worker.js?v=build");crosswordWorker.current=worker;
      worker.onmessage=event=>{
        if(event.data.id!==crosswordRequest.current||crosswordWorker.current!==worker)return;
        const result=event.data.result;stopCrosswordWorker();
        setCrossword(result?.puzzle?{status:"ready",puzzle:result.puzzle,id}:{status:"unavailable",reason:result?.reason||"worker-error",available:result?.available});
      };
      worker.onerror=()=>{if(crosswordWorker.current!==worker)return;stopCrosswordWorker();setCrossword({status:"unavailable",reason:"worker-error"});};
      crosswordTimer.current=setTimeout(()=>{if(crosswordWorker.current!==worker)return;stopCrosswordWorker();setCrossword({status:"unavailable",reason:"search-limit"});},5000);
      worker.postMessage({id,items:buildCrosswordCandidates(state,words),options:{count:7,now:Date.now()}});
    }catch{stopCrosswordWorker();setCrossword({status:"unavailable",reason:"worker-error"});}
  };

  const loadRemoteVocabulary = useCallback((force=false) => {
    if (!VOCAB_URL) return;
    setFetchStatus("loading");
    fetch(dataUrl(VOCAB_URL, force), { cache: "no-store" })
      .then(r=>{ if(!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
      .then(data=>{
        const error = validateVocabArray(data);
        if (error) throw new Error(error);
        saveCustomWords(data);
        setRawWords(data);
        setHasStoredWords(true);
        setFetchStatus("done");
        setTimeout(()=>setFetchStatus(null), 3000);
      })
      .catch(err=>{
        console.warn("Chargement vocabulaire échoué :", err);
        if (!rawWords.length) setRawWords(SEED_WORDS);
        setFetchStatus("error");
      });
  }, [rawWords.length]);

  const loadRemoteFigures = useCallback((force=false) => {
    if (!FIGURES_URL) return;
    setFiguresStatus("loading");
    fetch(dataUrl(FIGURES_URL, force), { cache: "no-store" })
      .then(r=>{ if(!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
      .then(data=>{
        const error = validateVocabArray(data);
        if (error) throw new Error(error);
        saveCustomFigures(data);
        setRawFigures(data);
        setHasStoredFigures(true);
        setFiguresStatus("done");
        setTimeout(()=>setFiguresStatus(null), 3000);
      })
      .catch(err=>{
        console.warn("Chargement figures échoué :", err);
        if (!rawFigures.length) setRawFigures(SEED_FIGURES);
        setFiguresStatus("error");
      });
  }, [rawFigures.length]);


  const persistExtraSources = (nextSources) => {
    const saved = saveExtraSources(nextSources);
    setExtraSources(saved);
    return saved;
  };

  const fetchExtraSource = useCallback((src, force=false) => {
    const source = normalizeVocabSource(src);
    if (!source || source.enabled === false) return Promise.resolve(null);
    return fetch(dataUrl(source.url, force), { cache:"no-store" })
      .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
      .then(data => {
        const error = validateVocabArray(data);
        if (error) throw new Error(error);
        return { source:{ ...source, lastLoadedAt:new Date().toISOString(), lastError:null }, data };
      })
      .catch(err => {
        console.warn("Chargement source vocabulaire échoué :", source.url, err);
        return { source:{ ...source, lastError:err.message || "Erreur de chargement" }, data:null };
      });
  }, []);

  const loadExtraVocabularySources = useCallback((force=false) => {
    const active = extraSources.filter(s => s.enabled !== false);
    if (!active.length) return;
    setSourcesStatus("loading");
    Promise.all(active.map(src => fetchExtraSource(src, force))).then(results => {
      const nextSources = [...extraSources];
      const nextCache = { ...loadSourceCache(), ...extraWordsBySource };
      results.filter(Boolean).forEach(result => {
        const idx = nextSources.findIndex(s => s.id === result.source.id);
        if (idx >= 0) nextSources[idx] = result.source;
        if (Array.isArray(result.data)) nextCache[result.source.id] = result.data;
      });
      saveSourceCache(nextCache);
      persistExtraSources(nextSources);
      setExtraWordsBySource(nextCache);
      setSourcesStatus("done");
      setTimeout(()=>setSourcesStatus(null), 2500);
    }).catch(() => {
      setSourcesStatus("error");
    });
  }, [extraSources, extraWordsBySource, fetchExtraSource]);

  useEffect(()=>{
    if (extraSources.some(s => s.enabled !== false)) loadExtraVocabularySources(false);
  }, []);

  const handleAddSource = (source) => {
    const src = normalizeVocabSource(source);
    if (!src) return;
    const nextSources = persistExtraSources([...extraSources, src]);
    setSourcesStatus("loading");
    fetchExtraSource(src, true).then(result => {
      const nextCache = { ...loadSourceCache(), ...extraWordsBySource };
      const updatedSources = [...nextSources];
      if (result) {
        const idx = updatedSources.findIndex(s => s.id === result.source.id);
        if (idx >= 0) updatedSources[idx] = result.source;
        if (Array.isArray(result.data)) nextCache[result.source.id] = result.data;
      }
      saveSourceCache(nextCache);
      persistExtraSources(updatedSources);
      setExtraWordsBySource(nextCache);
      setSourcesStatus("done");
      setTimeout(()=>setSourcesStatus(null), 2500);
    });
  };

  const handleRemoveSource = (id) => {
    const nextSources = extraSources.filter(s => s.id !== id);
    const nextCache = { ...extraWordsBySource };
    delete nextCache[id];
    persistExtraSources(nextSources);
    saveSourceCache(nextCache);
    setExtraWordsBySource(nextCache);
  };

  const handleToggleSource = (id) => {
    const nextSources = extraSources.map(s => s.id === id ? { ...s, enabled: s.enabled === false } : s);
    persistExtraSources(nextSources);
  };

  useEffect(()=>{
    if (VOCAB_URL) loadRemoteVocabulary(false);
    if (FIGURES_URL) loadRemoteFigures(false);
  }, []);

  const handleImportWords = () => setImportedWords(loadImportedWords());

  const handleReset = () => {
    clearCrossword();
    const fresh = {progress:{},meta:{...DEFAULT_META}};
    saveProgress(fresh);
    try { localStorage.removeItem(STORE_MILESTONE); } catch {}
    updateProfilePatch({ progress:{}, meta:{...DEFAULT_META}, milestones:[], dailyDone:null, routineSession:null, routineHistory:[] });
    clearDailyDone();
    setState(fresh);
    setShowReset(false);
  };

  const handleImportProgress = (data) => {
    clearCrossword();
    const profileData = data.profileData || data;
    const currentHash = hashString(allItems.map(w=>w.id).join("|"));
    if (data.vocabHash && data.vocabHash !== currentHash) {
      const ok = window.confirm("Cette sauvegarde semble liée à une autre version des corpus. Importer quand même la progression et les sources ?");
      if (!ok) return;
    }
    const ns = normalizeLoadedProgress(profileData);
    if(profileData.learningSettings)changeLearningSettings(profileData.learningSettings);
    saveProgress(ns);
    setState(ns);
    if (Array.isArray(profileData.sources)) {
      const savedSources = saveExtraSources(profileData.sources);
      setExtraSources(savedSources);
    }
    if (profileData.sourceCache && typeof profileData.sourceCache === "object") {
      saveSourceCache(profileData.sourceCache);
      setExtraWordsBySource(profileData.sourceCache);
    }
    if (Array.isArray(profileData.importedWords)) {
      saveImportedWords(profileData.importedWords);
      setImportedWords(loadImportedWords());
    }
    if (profileData.activity && typeof profileData.activity === "object") saveActivity(profileData.activity);
    if (Array.isArray(profileData.milestones)) {
      try { localStorage.setItem(STORE_MILESTONE, JSON.stringify(profileData.milestones)); } catch {}
      updateProfilePatch({ milestones: profileData.milestones });
    }
    if (profileData.dailyDone) {
      try { localStorage.setItem(STORE_DAILY, profileData.dailyDone); } catch {}
      updateProfilePatch({ dailyDone: profileData.dailyDone });
    }
    if (profileData.profile && typeof profileData.profile === "object") {
      updateProfilePatch({ profile: { ...loadProfile().profile, ...profileData.profile } });
    }
    updateProfilePatch({routineSession:profileData.routineSession||null,routineHistory:Array.isArray(profileData.routineHistory)?profileData.routineHistory.slice(-30):[],routineZone:AtelierRoutine.zoneName(profileData.routineZone)});
    setShowSync(false);
  };

  const handleExport = () => {
    const profile = loadProfile();
    const activity = loadActivity();
    const data = {
      type: "atelier-vocab-profile",
      schemaVersion: PROFILE_SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      progressSchema: {
        version: PROFILE_SCHEMA_VERSION,
        counters: ["seen","correct","wrong","mastery","recog","context","prod","recall","streak","recallStreak"],
        dayMaps: ["correctDays","recallDays"],
        dates: ["firstCorrectDay","lastCorrectDay","firstRecallDay","lastRecallDay","lastWrongDay"],
        flags: ["lapsed","needsRebuild"]
      },
      vocabCount: words.length,
      figuresCount: figures.length,
      duplicateIgnoredCount: duplicateWords.length,
      vocabHash: hashString(allItems.map(w=>w.id).join("|")),
      activity,
      regularity: activity,
      profileData: {
        ...profile,
        progress: state.progress,
        meta: state.meta,
        sources: extraSources,
        sourceCache: extraWordsBySource,
        importedWords: loadImportedWords(),
        activity,
        milestones: loadSeenMilestones()
      }
    };
    const blob = new Blob([JSON.stringify(data,null,2)],{type:"application/json"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `atelier_vocab_profil_${localDateKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const startDaily = () => setTab("daily");
  const startReview = (mode="smart") => { const m={"smart":null,"fragile":"quiz-errors","due":"quiz-due"}; setLearnMode(m[mode]!==undefined?m[mode]:null); setTab("learn"); };
  const startQuiz = (mode="quick") => { setQuizMode(mode); setTab("quiz"); };
  const startFigures = () => setTab("figures");
  const selectTab = (nextTab) => {
    if (nextTab === "learn") setLearnMode(null);
    if (nextTab === "quiz") setQuizMode("quick");
    setTab(nextTab);
  };

  const [libraryFilter, setLibraryFilter] = useState("Tous");
  const navigateLibrary = (filter) => { setLibraryFilter(filter); setTab("library"); };

  return (
    <div style={{minHeight:"100vh",background:C.bg}}>
      {milestone&&<MilestoneToast milestone={milestone} onDone={()=>setMilestone(null)}/>}

      <div inert={crosswordOpen?"":undefined} style={{maxWidth:760,margin:"0 auto",padding:"24px 18px 80px"}}>
        <div style={{marginBottom:20}}>
          <p style={{fontSize:11,fontWeight:700,letterSpacing:1.4,color:C.sub,textTransform:"uppercase",margin:"0 0 4px"}}>Atelier vocabulaire</p>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-end",flexWrap:"wrap",gap:10}}>
            <h1 style={{fontSize:28,fontWeight:800,color:C.text,letterSpacing:-1.2,margin:0}}>Français avancé</h1>
            <div style={{display:"flex",gap:6}}>
              <div style={{background:`${C.orange}18`,color:C.orange,borderRadius:11,padding:"5px 11px",fontSize:12,fontWeight:700}}>🔥 {visibleDailyStreak(state.meta,now)}j</div>
              <div style={{background:`${C.blue}12`, color:C.blue, borderRadius:11,padding:"5px 11px",fontSize:12,fontWeight:700}}>⚡ {state.meta.xp||0} XP</div>
            </div>
          </div>
          <p style={{fontSize:13,color:C.sub,marginTop:4,marginBottom:0,lineHeight:1.5}}>
            {total} mots {hasStoredWords?"(chargés ✓)":"(démo)"} · {mastered} maîtrisés · {figures.length} figures {hasStoredFigures?"(chargées ✓)":""} · {figuresMastered} maîtrisées
          </p>
          {fetchStatus==="loading" && (
            <div style={{marginTop:8,padding:"8px 14px",borderRadius:10,background:`${C.blue}10`,color:C.blue,fontSize:13,fontWeight:600,display:"inline-flex",alignItems:"center",gap:8}}>
              <span style={{animation:"shimmer 1.2s ease infinite",display:"inline-block"}}>⏳</span> Chargement du vocabulaire…
            </div>
          )}
          {figuresStatus==="loading" && (
            <div style={{marginTop:8,marginLeft:fetchStatus==="loading"?8:0,padding:"8px 14px",borderRadius:10,background:`${C.indigo}10`,color:C.indigo,fontSize:13,fontWeight:600,display:"inline-flex",alignItems:"center",gap:8}}>
              <span style={{animation:"shimmer 1.2s ease infinite",display:"inline-block"}}>✒️</span> Chargement des figures…
            </div>
          )}
          {fetchStatus==="done" && (
            <div style={{marginTop:8,padding:"8px 14px",borderRadius:10,background:`${C.green}12`,color:C.green,fontSize:13,fontWeight:600}}>
              {rawWords.length} mots chargés et mis en cache.
            </div>
          )}
          {figuresStatus==="done" && (
            <div style={{marginTop:8,padding:"8px 14px",borderRadius:10,background:`${C.green}12`,color:C.green,fontSize:13,fontWeight:600}}>
              {rawFigures.length} figures chargées et mises en cache.
            </div>
          )}
          {fetchStatus==="error" && (
            <div style={{marginTop:8,padding:"8px 14px",borderRadius:10,background:`${C.red}10`,color:C.red,fontSize:13,fontWeight:600,lineHeight:1.5}}>
              Impossible de charger le vocabulaire distant. {rawWords.length ? "Fallback local utilisé." : ""} <button onClick={()=>setShowImport(true)} style={{background:"none",border:"none",color:C.red,textDecoration:"underline",cursor:"pointer",fontSize:13,fontWeight:600}}>Importer manuellement</button>
            </div>
          )}
          {figuresStatus==="error" && (
            <div style={{marginTop:8,padding:"8px 14px",borderRadius:10,background:`${C.red}10`,color:C.red,fontSize:13,fontWeight:600,lineHeight:1.5}}>
              Impossible de charger les figures distantes. {rawFigures.length ? "Fallback local utilisé." : ""}
            </div>
          )}
        </div>

        {fetchStatus === "loading" && total === 0 ? (
          <Card style={{textAlign:"center",padding:"48px 24px"}}>
            <div style={{fontSize:42,marginBottom:12,animation:"shimmer 1.2s ease infinite"}}>⏳</div>
            <p style={{fontSize:16,fontWeight:700,color:C.text,marginBottom:6}}>Chargement du vocabulaire</p>
            <p style={{fontSize:14,color:C.sub,lineHeight:1.6}}>L'app attend les données avant de démarrer la routine pour éviter de créer une progression sur les mots de démo.</p>
          </Card>
        ) : (
          <>
            <TabBar active={tab} onSelect={selectTab} dueCount={dueCount}/>

            {tab==="home"    && <Dashboard settings={learningSettings} onSettingsChange={changeLearningSettings} onStartCrossword={()=>startCrossword()} onStartShort={()=>setTab("short")} words={words} figures={figures} state={state} now={now} onStartDaily={startDaily} onStartReview={()=>startReview("smart")} onStartFragile={()=>startReview("fragile")} onStartDue={()=>startReview("due")} onStartQuiz={()=>startQuiz("quick")} onStartNuance={()=>startQuiz("nuance")} onStartFigures={startFigures}/>}
            {tab==="short" && <ShortSession words={words} state={state} setState={setState} onBack={()=>setTab("home")} onPractice={()=>startReview("all")}/>}
            {tab==="daily"   && <DailyTab   words={words} state={state} setState={setState} onMilestone={setMilestone} onGoReview={()=>startReview("fragile")} onGoQuiz={()=>startQuiz("quick")} onGoNuance={()=>startQuiz("nuance")} onGoHome={()=>setTab("home")}/>}
            {tab==="learn"   && <LearnTabNew words={words} state={state} setState={setState} onMilestone={setMilestone} initialMode={learnMode} onStartNuance={()=>startQuiz("nuance")}/>}
            {tab==="quiz"    && <QuizTabNew  key={"quiz-"+quizMode} words={words} state={state} setState={setState} onMilestone={setMilestone} mode={quizMode} onModeChange={setQuizMode}/>}
            {tab==="figures" && <FiguresTab figures={figures} state={state} setState={setState} onMilestone={setMilestone} onReloadFigures={()=>loadRemoteFigures(true)} figuresStatus={figuresStatus}/>}
            {tab==="library" && <LibraryTab key={"lib-"+libraryFilter} words={words} state={state} initialFilter={libraryFilter}/>}
            {tab==="stats"   && <StatsTab   words={words} figures={figures} state={state} onOpenImport={()=>setShowImport(true)} onReset={()=>setShowReset(true)} onExport={handleExport} onSync={()=>setShowSync(true)} onReloadRemote={()=>loadRemoteVocabulary(true)} canReloadRemote={!!VOCAB_URL} onReloadFigures={()=>loadRemoteFigures(true)} canReloadFigures={!!FIGURES_URL} onOpenSources={()=>setShowSources(true)} extraSources={extraSources} duplicateCount={duplicateWords.length} sourcesStatus={sourcesStatus} onNavigateLibrary={navigateLibrary}/>}
          </>
        )}
      </div>

      <ImportModal open={showImport} onClose={()=>setShowImport(false)} currentCount={total} onImport={handleImportWords}/>
      <SourcesModal open={showSources} onClose={()=>setShowSources(false)} sources={extraSources} onAddSource={handleAddSource} onRemoveSource={handleRemoveSource} onToggleSource={handleToggleSource} onReloadSources={()=>loadExtraVocabularySources(true)} status={sourcesStatus} duplicateCount={duplicateWords.length}/>
      <SyncModal   open={showSync}   onClose={()=>setShowSync(false)}   onImportProgress={handleImportProgress}/>
      <ResetModal  open={showReset}  onClose={()=>setShowReset(false)}  onConfirm={handleReset}/>
      {crossword?.status==="ready"&&<CrosswordGame key={crossword.id} puzzle={crossword.puzzle} open={crosswordOpen} onClose={closeCrossword} onNewGame={()=>startCrossword(true)} onEvaluate={result=>setState(previous=>recordCrosswordResult(previous,words,crossword.puzzle,result,crosswordGraded.current))}/>}
      {crosswordOpen&&crossword?.status!=="ready"&&<CrosswordLauncher status={crossword?.status} reason={crossword?.reason} available={crossword?.available} onClose={closeCrossword} onRetry={()=>startCrossword(true)} onReview={()=>{closeCrossword();startReview("smart");}}/>}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App/>);
