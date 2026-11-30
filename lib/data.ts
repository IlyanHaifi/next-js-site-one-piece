export type Personnage = {
    slug: string;
    name: string;
    epithet: string;
    bounty: string;
    faction: string;
    crew: string;
    devilFruit: string | null;
    synopsis: string;
  };
  
  const PERSONNAGES: Personnage[] = [
    {
      slug: 'luffy',
      name: 'Monkey D. Luffy',
      epithet: 'Chapeau de Paille',
      bounty: '3 000 000 000 ฿',
      faction: 'Pirates',
      crew: 'Équipage de Chapeau de Paille',
      devilFruit: 'Gomu Gomu no Mi',
      synopsis: 'Capitaine de l’équipage de Chapeau de Paille, il rêve de trouver le One Piece et de devenir le Roi des Pirates.',
    },
    {
      slug: 'zoro',
      name: 'Roronoa Zoro',
      epithet: 'Chasseur de Pirates',
      bounty: '1 111 000 000 ฿',
      faction: 'Pirates',
      crew: 'Équipage de Chapeau de Paille',
      devilFruit: null,
      synopsis: 'Bras droit de Luffy et sabreur maniant le style à trois sabres, il vise le titre de meilleur sabreur du monde.',
    },
    {
      slug: 'shanks',
      name: 'Shanks',
      epithet: 'Le Roux',
      bounty: '4 048 900 000 ฿',
      faction: 'Pirates',
      crew: 'Équipage du Roux',
      devilFruit: null,
      synopsis: 'L’un des Quatre Empereurs et celui qui a confié son chapeau de paille à Luffy dans son enfance.',
    },
  ];
  
  // Fonctions async obligatoires pour préparer Prisma en S5
  export async function getPersonnages(): Promise<Personnage[]> {
    return PERSONNAGES;
  }
  
  export async function getPersonnageBySlug(slug: string): Promise<Personnage | undefined> {
    return PERSONNAGES.find((p) => p.slug === slug);
  }