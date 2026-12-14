// Constitución Española de 1978 — articles available for amendment.
//
// Initial corpus for the "law as a repository" model (LawArticle). Texts are
// the consolidated text as published in the BOE; only complete articles are
// included — an amendment against a truncated article would be meaningless.
// Extend from https://www.boe.es/buscar/act.php?id=BOE-A-1978-31229

export const CONSTITUTION_LAW_ID = "CE"
export const CONSTITUTION_TITLE = "Constitución Española de 1978"
export const CONSTITUTION_BOE_URL = "https://www.boe.es/buscar/act.php?id=BOE-A-1978-31229"

export interface SeedArticle {
  number: string
  title: string
  titleGroup: string
  text: string
}

export const CONSTITUTION_ARTICLES: SeedArticle[] = [
  {
    "number": "Art. 1",
    "title": "Estado social y democrático de Derecho",
    "titleGroup": "Título preliminar",
    "text": "1. España se constituye en un Estado social y democrático de Derecho, que propugna como valores superiores de su ordenamiento jurídico la libertad, la justicia, la igualdad y el pluralismo político.\n2. La soberanía nacional reside en el pueblo español, del que emanan los poderes del Estado.\n3. La forma política del Estado español es la Monarquía parlamentaria."
  },
  {
    "number": "Art. 2",
    "title": "Unidad nacional y autonomías",
    "titleGroup": "Título preliminar",
    "text": "La Constitución se fundamenta en la indisoluble unidad de la Nación española, patria común e indivisible de todos los españoles, y reconoce y garantiza el derecho a la autonomía de las nacionalidades y regiones que la integran y la solidaridad entre todas ellas."
  },
  {
    "number": "Art. 3",
    "title": "Lenguas oficiales",
    "titleGroup": "Título preliminar",
    "text": "1. El castellano es la lengua española oficial del Estado. Todos los españoles tienen el deber de conocerla y el derecho a usarla.\n2. Las demás lenguas españolas serán también oficiales en las respectivas Comunidades Autónomas de acuerdo con sus Estatutos.\n3. La riqueza de las distintas modalidades lingüísticas de España es un patrimonio cultural que será objeto de especial respeto y protección."
  },
  {
    "number": "Art. 6",
    "title": "Partidos políticos",
    "titleGroup": "Título preliminar",
    "text": "Los partidos políticos expresan el pluralismo político, concurren a la formación y manifestación de la voluntad popular y son instrumento fundamental para la participación política. Su creación y el ejercicio de su actividad son libres dentro del respeto a la Constitución y a la ley. Su estructura interna y funcionamiento deberán ser democráticos."
  },
  {
    "number": "Art. 10",
    "title": "Dignidad de la persona",
    "titleGroup": "Título I. De los derechos y deberes fundamentales",
    "text": "1. La dignidad de la persona, los derechos inviolables que le son inherentes, el libre desarrollo de la personalidad, el respeto a la ley y a los derechos de los demás son fundamento del orden político y de la paz social.\n2. Las normas relativas a los derechos fundamentales y a las libertades que la Constitución reconoce se interpretarán de conformidad con la Declaración Universal de Derechos Humanos y los tratados y acuerdos internacionales sobre las mismas materias ratificados por España."
  },
  {
    "number": "Art. 14",
    "title": "Igualdad ante la ley",
    "titleGroup": "Título I. De los derechos y deberes fundamentales",
    "text": "Los españoles son iguales ante la ley, sin que pueda prevalecer discriminación alguna por razón de nacimiento, raza, sexo, religión, opinión o cualquier otra condición o circunstancia personal o social."
  },
  {
    "number": "Art. 15",
    "title": "Derecho a la vida",
    "titleGroup": "Título I. De los derechos y deberes fundamentales",
    "text": "Todos tienen derecho a la vida y a la integridad física y moral, sin que, en ningún caso, puedan ser sometidos a tortura ni a penas o tratos inhumanos o degradantes. Queda abolida la pena de muerte, salvo lo que puedan disponer las leyes penales militares para tiempos de guerra."
  },
  {
    "number": "Art. 18",
    "title": "Derecho al honor, a la intimidad y a la propia imagen",
    "titleGroup": "Título I. De los derechos y deberes fundamentales",
    "text": "1. Se garantiza el derecho al honor, a la intimidad personal y familiar y a la propia imagen.\n2. El domicilio es inviolable. Ninguna entrada o registro podrá hacerse en él sin consentimiento del titular o resolución judicial, salvo en caso de flagrante delito.\n3. Se garantiza el secreto de las comunicaciones y, en especial, de las postales, telegráficas y telefónicas, salvo resolución judicial.\n4. La ley limitará el uso de la informática para garantizar el honor y la intimidad personal y familiar de los ciudadanos y el pleno ejercicio de sus derechos."
  },
  {
    "number": "Art. 23",
    "title": "Derecho de participación",
    "titleGroup": "Título I. De los derechos y deberes fundamentales",
    "text": "1. Los ciudadanos tienen el derecho a participar en los asuntos públicos, directamente o por medio de representantes, libremente elegidos en elecciones periódicas por sufragio universal.\n2. Asimismo, tienen derecho a acceder en condiciones de igualdad a las funciones y cargos públicos, con los requisitos que señalen las leyes."
  },
  {
    "number": "Art. 35",
    "title": "Derecho al trabajo",
    "titleGroup": "Título I. De los derechos y deberes fundamentales",
    "text": "1. Todos los españoles tienen el deber de trabajar y el derecho al trabajo, a la libre elección de profesión u oficio, a la promoción a través del trabajo y a una remuneración suficiente para satisfacer sus necesidades y las de su familia, sin que en ningún caso pueda hacerse discriminación por razón de sexo.\n2. La ley regulará un estatuto de los trabajadores."
  },
  {
    "number": "Art. 66",
    "title": "Cortes Generales",
    "titleGroup": "Título III. De las Cortes Generales",
    "text": "1. Las Cortes Generales representan al pueblo español y están formadas por el Congreso de los Diputados y el Senado.\n2. Las Cortes Generales ejercen la potestad legislativa del Estado, aprueban sus Presupuestos, controlan la acción del Gobierno y tienen las demás competencias que les atribuya la Constitución.\n3. Las Cortes Generales son inviolables."
  },
  {
    "number": "Art. 87",
    "title": "Iniciativa legislativa",
    "titleGroup": "Título III. De las Cortes Generales",
    "text": "1. La iniciativa legislativa corresponde al Gobierno, al Congreso y al Senado, de acuerdo con la Constitución y los Reglamentos de las Cámaras.\n2. Las Asambleas de las Comunidades Autónomas podrán solicitar del Gobierno la adopción de un proyecto de ley o remitir a la Mesa del Congreso una proposición de ley, delegando ante dicha Cámara un máximo de tres miembros de la Asamblea encargados de su defensa.\n3. Una ley orgánica regulará las formas de ejercicio y requisitos de la iniciativa popular para la presentación de proposiciones de ley. En todo caso se exigirán no menos de 500.000 firmas acreditadas. No procederá dicha iniciativa en materias propias de ley orgánica, tributarias o de carácter internacional, ni en lo relativo a la prerrogativa de gracia."
  },
  {
    "number": "Art. 137",
    "title": "Organización territorial",
    "titleGroup": "Título VIII. De la Organización Territorial del Estado",
    "text": "El Estado se organiza territorialmente en municipios, en provincias y en las Comunidades Autónomas que se constituyan. Todas estas entidades gozan de autonomía para la gestión de sus respectivos intereses."
  }
]
