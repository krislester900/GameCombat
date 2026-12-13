import type { Palette } from './types';

/**
 * Roster des Prétendants du Résarat (source : fiches du joueur).
 * `archetype` décrira le style de jeu ; `palette` sert au rendu procédural
 * en attendant les vrais sprites.
 */
export type Archetype =
  | 'zoner'
  | 'rushdown'
  | 'midrange'
  | 'heavy'
  | 'aerial'
  | 'grappler'
  | 'counter'
  | 'defensive'
  | 'tricky';

export type Pretendant = {
  id: string;
  name: string;
  epithet?: string;
  title: string;
  sceau: string;
  sceauPlace: string;
  story: string;
  combat: string;
  archetype: Archetype;
  /** placeholder avant le vrai design */
  borrowedDesign?: boolean;
  palette: Palette;
};

const P = (
  main: string,
  mainDark: string,
  skin: string,
  hair: string,
  accent: string,
  glow: string,
): Palette => ({ main, mainDark, skin, hair, accent, glow });

export const ROSTER: Pretendant[] = [
  {
    id: 'mai',
    name: 'Maï',
    epithet: 'Fumée',
    title: 'Ex-dispatcheuse du Cercle',
    sceau: 'Spirale de fumée',
    sceauPlace: 'nuque',
    story:
      'Elle assignait les combats du Cercle jusqu’au jour où elle a lu la liste des Prétendants et vu son propre nom dessus. Elle a fui, la cigarette aux lèvres, avec les gadgets de sa ceinture.',
    combat: 'Pièges, fumigènes et mines posées sur le terrain. Forte à distance, fragile au corps à corps.',
    archetype: 'zoner',
    palette: P('#8d7fc7', '#4c4179', '#f0c9a8', '#2c2838', '#1c1a26', '#cfc4ff'),
  },
  {
    id: 'zephyr',
    name: 'Zéphyr',
    title: 'Coursier de Kaleido',
    sceau: 'Éclair bleu',
    sceauPlace: 'paume gauche',
    story:
      'Il livre des colis entre les quartiers et connaît tous les raccourcis. Son Sceau lui a été imprimé à la naissance, mais il se prend pour un simple livreur.',
    combat: 'Esquives, dash et coups rapides. Très mobile, dégâts faibles.',
    archetype: 'rushdown',
    palette: P('#3fa9ff', '#1663b8', '#ffd8bd', '#274b6e', '#0a2547', '#9fe0ff'),
  },
  {
    id: 'dramane',
    name: 'Dramane',
    epithet: 'Chaîne',
    title: 'Vétéran du quartier',
    sceau: 'Anneau brisé',
    sceauPlace: 'poignet',
    story:
      'Boxeur calme, il fume pendant que les autres s’agitent. Il se bat depuis l’enfance contre Zama, son rival du même quartier, et la chaîne à sa ceinture est devenue son arme.',
    combat: 'Boxe de rue et fouet de chaîne en milieu de distance. Long à se remettre d’un coup raté.',
    archetype: 'midrange',
    palette: P('#c7433c', '#6f1f1a', '#d99a76', '#1f1b18', '#14100e', '#ffb39a'),
  },
  {
    id: 'zama',
    name: 'Zama',
    title: 'Ex-joueur de baseball',
    sceau: 'Tête grimaçante',
    sceauPlace: 'dans le dos',
    story:
      'Il a quitté le baseball pour la rue. Il garde sa batte, son sourire en coin, et la marque cachée sous sa veste jaune. Il veut battre Dramane avant d’affronter le Résarat.',
    combat: 'Gros coups de batte, lents mais dévastateurs. Prévisible face à un joueur patient.',
    archetype: 'heavy',
    palette: P('#f2c230', '#a87c0d', '#c98d64', '#2a1c10', '#101b4d', '#ffe89a'),
  },
  {
    id: 'astre',
    name: 'Astre',
    title: 'Skateur(se) du lycée',
    sceau: 'Étoile',
    sceauPlace: 'hanche',
    story:
      'Cette étoile sur sa jupe n’est pas une mode : c’est son Sceau. Il ou elle ne veut ni héritage ni pouvoir, seulement qu’on lui fiche la paix pour skater.',
    combat: 'Skate comme arme : rebonds, coups aériens, combos. Vulnérable au sol.',
    archetype: 'aerial',
    palette: P('#f5f0e6', '#8c8578', '#f4d7c3', '#26221f', '#7a1020', '#ffffff'),
  },
  {
    id: 'sans-nom',
    name: 'Sans-Nom',
    title: 'Ancien champion du Cercle',
    sceau: 'Croix jaune',
    sceauPlace: 'bras droit',
    story:
      'Le Résarat lui a pris son nom en échange d’une victoire. Il cherche à le récupérer en portant partout son épée géante, qui se transforme en railgun.',
    combat: 'Épée lourde au corps à corps, tir de railgun à distance. Très puissant, très lent.',
    archetype: 'heavy',
    borrowedDesign: true,
    palette: P('#2e3138', '#14161a', '#f2c9a4', '#15131c', '#b3122e', '#ff8fa3'),
  },
  {
    id: 'oni',
    name: 'Oni',
    title: 'Bras armé du Directeur',
    sceau: 'Sceau éteint',
    sceauPlace: 'poitrine',
    story:
      'Ancien Prétendant dont le Sceau a été brisé par le Directeur. Il ne sait plus rien faire d’autre que lui obéir et écraser ceux qui portent encore leur marque.',
    combat: 'Lutteur : projections, prises et poings énormes. Terrible de près, facile à contourner.',
    archetype: 'grappler',
    borrowedDesign: true,
    palette: P('#e8e4da', '#7d7668', '#d9c3a5', '#3a2c22', '#8c1d18', '#ffffff'),
  },
  {
    id: 'tao',
    name: 'Tao',
    title: 'Jeune alchimiste',
    sceau: 'Lune et étoile',
    sceauPlace: 'front',
    story:
      'Il livre des potions à la moitié des crews, d’où sa lanterne et ses parchemins. Il cherche l’antidote au Sceau, quitte à se tester les potions lui-même.',
    combat: 'Fioles de feu, de poison ou de soin pour affaiblir l’adversaire. Presque aucune défense.',
    archetype: 'zoner',
    palette: P('#5fb8d8', '#1f6f8f', '#ffdcbc', '#17141f', '#243447', '#ffe3a3'),
  },
  {
    id: 'nuit',
    name: 'Nuit',
    title: 'Inconnu masqué',
    sceau: 'Étoile noire',
    sceauPlace: 'sous la capuche',
    story:
      'Engagé par quelqu’un que personne n’a jamais vu, il ne dit pas un mot. Les autres pensent qu’il est un Prétendant. Lui seul sait s’il a un Sceau.',
    combat: 'Immobile jusqu’à la première attaque, puis contre. Inutile s’il doit frapper le premier.',
    archetype: 'counter',
    palette: P('#232838', '#0e1119', '#cdb49b', '#0c0d12', '#05060a', '#8f7bff'),
  },
  {
    id: 'yao',
    name: 'Yao',
    title: 'Élève nonchalant',
    sceau: 'Pointe d’étoile',
    sceauPlace: 'épaule',
    story:
      'Camarade d’Astre, toujours en retard, jamais impressionné. Il découvre son Sceau en plein cours et décide que ça ne change rien à sa journée.',
    combat: 'Rythme irrégulier et contre-attaques inattendues. Manque d’endurance.',
    archetype: 'tricky',
    palette: P('#d9c29a', '#8f764d', '#e8b08a', '#4a2c1c', '#7a1f24', '#ffe0b3'),
  },
  {
    id: 'directeur',
    name: 'Le Directeur',
    title: 'Chef du Cercle',
    sceau: 'Aucun',
    sceauPlace: '—',
    story:
      'Il n’est pas un élu. Il a entendu parler du Résarat et a créé le Cercle pour rassembler les Prétendants au même endroit. Son but : leur prendre leur Sceau.',
    combat: 'Longs coups de pied et garde parfaite. Il attend l’erreur, puis conclut.',
    archetype: 'defensive',
    palette: P('#1b1d24', '#05060a', '#d9a184', '#efe3cf', '#05060a', '#cfd8ff'),
  },
  {
    id: 'leo',
    name: 'Leo',
    title: 'Ado ordinaire',
    sceau: 'Aucun',
    sceauPlace: '—',
    story:
      'Il est entré dans le Cercle par accident, en suivant un ami. Il ne comprend pas pourquoi tout le monde le prend pour un Prétendant, alors qu’il panique pour tout.',
    combat: 'Fuite, protection et esquives. Sa jauge de panique le rend très dangereux quand elle est pleine.',
    archetype: 'tricky',
    palette: P('#3fae5a', '#1c6b34', '#ffd9b8', '#5a3a20', '#274b2e', '#b9ffd0'),
  },
  {
    id: 'vil',
    name: 'Vil',
    title: 'Truqueur de paris',
    sceau: 'Faux Sceau au marqueur',
    sceauPlace: 'dessiné',
    story:
      'Il truque les paris du Cercle et s’est dessiné un faux Sceau pour entrer. Il est malin, souriant, et il sait toujours où est la sortie.',
    combat: 'Acrobaties, feintes et fouet de chemise à carreaux. Coups sournois, peu de vie.',
    archetype: 'rushdown',
    palette: P('#f2f2f5', '#9aa3b8', '#a9744f', '#14100e', '#b3122e', '#ffb45e'),
  },
];

export const byId = (id: string): Pretendant | undefined => ROSTER.find((p) => p.id === id);
