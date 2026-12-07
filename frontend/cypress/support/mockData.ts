export interface MockState {
  produits: any[];
  cuves: any[];
  pistolets: any[];
  clients: any[];
  fournisseurs: any[];
  bons: any[];
  factures: any[];
  livraisons: any[];
}

export function createInitialMockState(): MockState {
  const produits = [
    { id: 1, code: 'G01', nom: 'Gazole Supérieur G01', typeProduit: 'CARBURANT', prixUnitaire: 2.150, stockKiosque: 0, seuilAlerte: 0 },
    { id: 2, code: 'G02', nom: 'Gazole Normal G02', typeProduit: 'CARBURANT', prixUnitaire: 1.980, stockKiosque: 0, seuilAlerte: 0 },
    { id: 3, code: 'G050', nom: 'Gazole 50 ppm G050', typeProduit: 'CARBURANT', prixUnitaire: 2.250, stockKiosque: 0, seuilAlerte: 0 },
    { id: 4, code: 'SSP1', nom: 'Sans Plomb Premium SSP1', typeProduit: 'CARBURANT', prixUnitaire: 2.450, stockKiosque: 0, seuilAlerte: 0 },
    { id: 5, code: 'SSP2', nom: 'Sans Plomb 95 SSP2', typeProduit: 'CARBURANT', prixUnitaire: 2.380, stockKiosque: 0, seuilAlerte: 0 },
    { id: 6, code: 'Pr7', nom: 'Produit Spécial Pr7', typeProduit: 'CARBURANT', prixUnitaire: 2.600, stockKiosque: 0, seuilAlerte: 0 },
    { id: 7, code: 'OIL_5W40', nom: 'Lubrifiant Moteur 100% Synthèse 5W40 4L', typeProduit: 'HUILES', prixUnitaire: 42.500, stockKiosque: 35, seuilAlerte: 8 },
    { id: 12, code: 'GAZ_13KG', nom: 'Bouteille de Gaz Butane 13kg', typeProduit: 'GAZ', prixUnitaire: 8.800, stockKiosque: 50, seuilAlerte: 10 },
    { id: 15, code: 'EAU_1.5L', nom: 'Bouteille Eau Minérale Naturelle 1.5L', typeProduit: 'EAUX', prixUnitaire: 0.950, stockKiosque: 120, seuilAlerte: 20 },
  ];

  const cuves = [
    { id: 1, code: 'C_G01', nom: 'Citerne G01 (30 000 L)', produit: produits[0], capaciteNominale: 30000, stockActuel: 22500, seuilAlerte: 5000 },
    { id: 2, code: 'C_G02', nom: 'Citerne G02 (10 000 L)', produit: produits[1], capaciteNominale: 10000, stockActuel: 6800, seuilAlerte: 2000 },
    { id: 3, code: 'C_G050', nom: 'Citerne G050 (30 000 L)', produit: produits[2], capaciteNominale: 30000, stockActuel: 18200, seuilAlerte: 5000 },
    { id: 4, code: 'C_SSP1', nom: 'Citerne SSP1 (30 000 L)', produit: produits[3], capaciteNominale: 30000, stockActuel: 24000, seuilAlerte: 5000 },
    { id: 5, code: 'C_SSP2', nom: 'Citerne SSP2 (10 000 L)', produit: produits[4], capaciteNominale: 10000, stockActuel: 4500, seuilAlerte: 2000 },
    { id: 6, code: 'C_Pr7', nom: 'Citerne Pr7 (10 000 L)', produit: produits[5], capaciteNominale: 10000, stockActuel: 8100, seuilAlerte: 2000 },
  ];

  const pistolets = [
    { id: 1, code: 'P1_G01', nom: 'Pistolet 1 - G01 Piste Nord', citerne: cuves[0], dernierIndex: 154200 },
    { id: 2, code: 'P2_G01', nom: 'Pistolet 2 - G01 Piste Sud', citerne: cuves[0], dernierIndex: 98500 },
    { id: 3, code: 'P1_G02', nom: 'Pistolet 1 - G02 Piste Nord', citerne: cuves[1], dernierIndex: 45200 },
    { id: 4, code: 'P1_G050', nom: 'Pistolet 1 - G050 Piste Sud', citerne: cuves[2], dernierIndex: 210400 },
    { id: 5, code: 'P1_SSP1', nom: 'Pistolet 1 - SSP1 Piste Nord', citerne: cuves[3], dernierIndex: 189300 },
    { id: 6, code: 'P1_SSP2', nom: 'Pistolet 1 - SSP2 Piste Sud', citerne: cuves[4], dernierIndex: 67100 },
    { id: 7, code: 'P1_Pr7', nom: 'Pistolet 1 - Pr7 Piste Spéciale', citerne: cuves[5], dernierIndex: 32000 },
  ];

  const clients = [
    { id: 1, raisonSociale: 'Société de Transport Express', telephone: '+216 71 123 456', email: 'contact@transport.tn', plafondCredit: 15000, soldeDu: 1250 },
    { id: 2, raisonSociale: 'BTP Construction SARL', telephone: '+216 72 987 654', email: 'compta@btp.tn', plafondCredit: 25000, soldeDu: 3800.5 },
    { id: 3, raisonSociale: 'Taxi Services & Co', telephone: '+216 73 555 444', email: 'contact@taxi.tn', plafondCredit: 5000, soldeDu: 420 },
  ];

  const fournisseurs = [
    { id: 1, nomSociete: 'Fournisseur Pétrolier National (Raffinage & Distribution)', telephone: '+216 71 800 000', adresse: 'Zone Pétrolière Portuaire', soldeDu: 45000 },
    { id: 2, nomSociete: 'Compagnie Pétrolière Internationale & Carburants', telephone: '+216 71 900 000', adresse: 'Zone Industrielle Nord', soldeDu: 12000 },
  ];

  return {
    produits,
    cuves,
    pistolets,
    clients,
    fournisseurs,
    bons: [],
    factures: [],
    livraisons: [],
  };
}
