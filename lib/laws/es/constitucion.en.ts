// Spanish Constitution of 1978 — English reference translation.
//
// Only the Spanish text published in the BOE is legally binding. This is a
// working translation so English-speaking users can read and discuss the
// articles; it is shown only for the original (version 1) text, keyed by
// article number. Once an article is amended, the app shows the Spanish text
// of the new version.

export interface ArticleTranslation {
  title: string
  titleGroup: string
  text: string
}

export const CONSTITUTION_TITLE_EN = "Spanish Constitution of 1978"

const PRELIM = "Preliminary Title"
const TITLE_I = "Title I. Fundamental rights and duties"
const TITLE_III = "Title III. The Cortes Generales"
const TITLE_VIII = "Title VIII. Territorial organisation of the State"

export const CONSTITUTION_EN: Record<string, ArticleTranslation> = {
  "Art. 1": {
    title: "Social and democratic State under the rule of law",
    titleGroup: PRELIM,
    text: "1. Spain is hereby established as a social and democratic State under the rule of law, which advocates freedom, justice, equality and political pluralism as the highest values of its legal order.\n2. National sovereignty belongs to the Spanish people, from whom all State powers emanate.\n3. The political form of the Spanish State is the parliamentary monarchy.",
  },
  "Art. 2": {
    title: "National unity and autonomy",
    titleGroup: PRELIM,
    text: "The Constitution is based on the indissoluble unity of the Spanish Nation, the common and indivisible homeland of all Spaniards; it recognises and guarantees the right to self-government of the nationalities and regions of which it is composed, and solidarity among them all.",
  },
  "Art. 3": {
    title: "Official languages",
    titleGroup: PRELIM,
    text: "1. Castilian is the official Spanish language of the State. All Spaniards have the duty to know it and the right to use it.\n2. The other Spanish languages shall also be official in the respective Self-governing Communities in accordance with their Statutes.\n3. The wealth of Spain's different language forms is a cultural heritage which shall be specially respected and protected.",
  },
  "Art. 6": {
    title: "Political parties",
    titleGroup: PRELIM,
    text: "Political parties are the expression of political pluralism; they contribute to the formation and expression of the will of the people and are a fundamental instrument for political participation. They are free to be created and to carry on their activities within the limits of the Constitution and the law. Their internal structure and operation must be democratic.",
  },
  "Art. 10": {
    title: "Human dignity",
    titleGroup: TITLE_I,
    text: "1. The dignity of the person, the inviolable rights inherent in it, the free development of the personality, respect for the law and for the rights of others are the foundation of political order and social peace.\n2. Provisions relating to the fundamental rights and freedoms recognised by the Constitution shall be construed in conformity with the Universal Declaration of Human Rights and the international treaties and agreements on those matters ratified by Spain.",
  },
  "Art. 14": {
    title: "Equality before the law",
    titleGroup: TITLE_I,
    text: "Spaniards are equal before the law and may not in any way be discriminated against on account of birth, race, sex, religion, opinion or any other personal or social condition or circumstance.",
  },
  "Art. 15": {
    title: "Right to life",
    titleGroup: TITLE_I,
    text: "Everyone has the right to life and to physical and moral integrity, and under no circumstances may be subjected to torture or to inhuman or degrading punishment or treatment. The death penalty is abolished, except as provided by military criminal law in times of war.",
  },
  "Art. 18": {
    title: "Right to honour, privacy and one's own image",
    titleGroup: TITLE_I,
    text: "1. The right to honour, to personal and family privacy and to one's own image is guaranteed.\n2. The home is inviolable. No entry or search may be made without the consent of the occupant or a court order, except in cases of flagrante delicto.\n3. Secrecy of communications is guaranteed, particularly of postal, telegraphic and telephone communications, except by court order.\n4. The law shall limit the use of data processing in order to guarantee the honour and personal and family privacy of citizens and the full exercise of their rights.",
  },
  "Art. 23": {
    title: "Right to participate",
    titleGroup: TITLE_I,
    text: "1. Citizens have the right to participate in public affairs, directly or through representatives freely elected in periodic elections by universal suffrage.\n2. They also have the right to access public office on equal terms, in accordance with the requirements laid down by law.",
  },
  "Art. 35": {
    title: "Right to work",
    titleGroup: TITLE_I,
    text: "1. All Spaniards have the duty to work and the right to work, to free choice of profession or trade, to advancement through work, and to sufficient pay to meet their needs and those of their families, and in no case may there be discrimination on grounds of sex.\n2. The law shall establish a workers' statute.",
  },
  "Art. 66": {
    title: "Cortes Generales",
    titleGroup: TITLE_III,
    text: "1. The Cortes Generales represent the Spanish people and consist of the Congress of Deputies and the Senate.\n2. The Cortes Generales exercise the legislative power of the State, adopt its Budget, control the action of the Government and have the other powers assigned to them by the Constitution.\n3. The Cortes Generales are inviolable.",
  },
  "Art. 87": {
    title: "Legislative initiative",
    titleGroup: TITLE_III,
    text: "1. Legislative initiative belongs to the Government, the Congress and the Senate, in accordance with the Constitution and the Standing Orders of the Houses.\n2. The Assemblies of the Self-governing Communities may ask the Government to adopt a bill, or submit a bill to the Bureau of the Congress, delegating a maximum of three Assembly members to defend it before that House.\n3. An organic law shall regulate the forms and requirements of popular initiative for the submission of bills. In any case, no fewer than 500,000 certified signatures shall be required. Such initiative shall not be allowed on matters subject to organic law, on taxation or international affairs, or on the prerogative of pardon.",
  },
  "Art. 137": {
    title: "Territorial organisation",
    titleGroup: TITLE_VIII,
    text: "The State is organised territorially into municipalities, provinces and the Self-governing Communities that may be constituted. All these bodies enjoy self-government for the management of their respective interests.",
  },
}

/** The English reading of an article, or null when none applies (amended text). */
export function articleInEnglish(number: string, version: number): ArticleTranslation | null {
  if (version !== 1) return null
  return CONSTITUTION_EN[number] ?? null
}
