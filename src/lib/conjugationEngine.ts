import type { GrammaticalPerson, PersonForms, TenseKey, VerbEntry } from '../types';

export const PERSON_LABELS: { key: GrammaticalPerson; label: string; english: string }[] = [
  { key: 'ich', label: 'ich', english: 'I' },
  { key: 'du', label: 'du', english: 'you (fam. sg.)' },
  { key: 'er_sie_es', label: 'er / sie / es / man', english: 'he / she / it / one' },
  { key: 'wir', label: 'wir', english: 'we' },
  { key: 'ihr', label: 'ihr', english: 'you (fam. pl.)' },
  { key: 'sie_Sie', label: 'sie / Sie', english: 'they / you (formal)' },
];

export const TENSE_LABELS: { key: TenseKey; label: string; germanName: string; level: string }[] = [
  { key: 'praesens', label: 'Present', germanName: 'Präsens', level: 'A1' },
  { key: 'praeteritum', label: 'Simple Past', germanName: 'Präteritum', level: 'A2' },
  { key: 'perfekt', label: 'Present Perfect', germanName: 'Perfekt', level: 'A1–A2' },
  { key: 'plusquamperfekt', label: 'Past Perfect', germanName: 'Plusquamperfekt', level: 'A2–B1' },
  { key: 'futur1', label: 'Future', germanName: 'Futur I', level: 'A1–A2' },
];

const HABEN_PRESENT: PersonForms = {
  ich: 'habe',
  du: 'hast',
  er_sie_es: 'hat',
  wir: 'haben',
  ihr: 'habt',
  sie_Sie: 'haben',
};

const SEIN_PRESENT: PersonForms = {
  ich: 'bin',
  du: 'bist',
  er_sie_es: 'ist',
  wir: 'sind',
  ihr: 'seid',
  sie_Sie: 'sind',
};

const HABEN_PAST: PersonForms = {
  ich: 'hatte',
  du: 'hattest',
  er_sie_es: 'hatte',
  wir: 'hatten',
  ihr: 'hattet',
  sie_Sie: 'hatten',
};

const SEIN_PAST: PersonForms = {
  ich: 'war',
  du: 'warst',
  er_sie_es: 'war',
  wir: 'waren',
  ihr: 'wart',
  sie_Sie: 'waren',
};

const WERDEN_PRESENT: PersonForms = {
  ich: 'werde',
  du: 'wirst',
  er_sie_es: 'wird',
  wir: 'werden',
  ihr: 'werdet',
  sie_Sie: 'werden',
};

export function getConjugationForTense(verb: VerbEntry, tense: TenseKey): PersonForms {
  if (tense === 'praesens') return verb.praesens;
  if (tense === 'praeteritum') return verb.praeteritum;

  if (tense === 'perfekt') {
    const aux = verb.auxiliary === 'sein' ? SEIN_PRESENT : HABEN_PRESENT;
    return {
      ich: `${aux.ich} ${verb.pastParticiple}`,
      du: `${aux.du} ${verb.pastParticiple}`,
      er_sie_es: `${aux.er_sie_es} ${verb.pastParticiple}`,
      wir: `${aux.wir} ${verb.pastParticiple}`,
      ihr: `${aux.ihr} ${verb.pastParticiple}`,
      sie_Sie: `${aux.sie_Sie} ${verb.pastParticiple}`,
    };
  }

  if (tense === 'plusquamperfekt') {
    const aux = verb.auxiliary === 'sein' ? SEIN_PAST : HABEN_PAST;
    return {
      ich: `${aux.ich} ${verb.pastParticiple}`,
      du: `${aux.du} ${verb.pastParticiple}`,
      er_sie_es: `${aux.er_sie_es} ${verb.pastParticiple}`,
      wir: `${aux.wir} ${verb.pastParticiple}`,
      ihr: `${aux.ihr} ${verb.pastParticiple}`,
      sie_Sie: `${aux.sie_Sie} ${verb.pastParticiple}`,
    };
  }

  // futur1
  return {
    ich: `${WERDEN_PRESENT.ich} ${verb.infinitive}`,
    du: `${WERDEN_PRESENT.du} ${verb.infinitive}`,
    er_sie_es: `${WERDEN_PRESENT.er_sie_es} ${verb.infinitive}`,
    wir: `${WERDEN_PRESENT.wir} ${verb.infinitive}`,
    ihr: `${WERDEN_PRESENT.ihr} ${verb.infinitive}`,
    sie_Sie: `${WERDEN_PRESENT.sie_Sie} ${verb.infinitive}`,
  };
}

export function explainConjugationRule(
  verb: VerbEntry,
  tense: TenseKey,
  person: GrammaticalPerson,
  correctForm: string,
): string {
  const personName = PERSON_LABELS.find((p) => p.key === person)?.label ?? person;
  if (tense === 'praesens') {
    if (verb.category === 'stem-change' && (person === 'du' || person === 'er_sie_es')) {
      return `For "${verb.infinitive}", the stem vowel changes (${verb.stemChangeNote || 'stem-vowel change'}) in the 2nd/3rd person singular ("du" and "er/sie/es"), giving "${personName} ${correctForm}".`;
    }
    if (verb.category === 'modal') {
      return `Modal verb "${verb.infinitive}" has an irregular singular stem and no ending in "ich" and "er/sie/es" — so "${personName}" takes "${correctForm}".`;
    }
    if (verb.category === 'separable' && verb.separablePrefix) {
      return `"${verb.infinitive}" has the separable prefix "${verb.separablePrefix}-", which splits off to the end of a main clause: "${personName} ${correctForm}".`;
    }
    if (verb.category === 'auxiliary') {
      return `"${verb.infinitive}" is an irregular auxiliary verb in the present tense: "${personName} ${correctForm}".`;
    }
    return `In the present tense, "${verb.infinitive}" uses the verb stem plus the ending for "${personName}": "${correctForm}". ${verb.usageNotes}`;
  }

  if (tense === 'praeteritum') {
    if (verb.category === 'regular' || verb.category === 'inseparable') {
      return `Weak verbs add "-te" + personal ending to the stem in the simple past: "${personName} ${correctForm}".`;
    }
    if (verb.category === 'mixed') {
      return `Mixed verb "${verb.infinitive}" changes its stem vowel AND takes weak "-te" endings in the simple past: "${personName} ${correctForm}".`;
    }
    return `In the simple past (Präteritum), "${verb.infinitive}" uses its past form with "${personName}": "${correctForm}".`;
  }

  if (tense === 'perfekt') {
    return `Present Perfect (Perfekt) combines the present tense of "${verb.auxiliary}" + past participle "${verb.pastParticiple}": "${personName} ${correctForm}".`;
  }

  if (tense === 'plusquamperfekt') {
    return `Past Perfect (Plusquamperfekt) combines the simple past of "${verb.auxiliary}" + past participle "${verb.pastParticiple}": "${personName} ${correctForm}".`;
  }

  return `Future tense (Futur I) combines the present tense of "werden" + the infinitive "${verb.infinitive}": "${personName} ${correctForm}".`;
}
