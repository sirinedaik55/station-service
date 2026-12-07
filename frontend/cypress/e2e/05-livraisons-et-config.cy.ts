describe('PETROFLOW 360 - Livraisons Fournisseurs & Configuration Matériel', () => {
  beforeEach(() => {
    cy.setupStationApi();
    cy.visit('/');
    cy.wait(['@getProduits', '@getCuves', '@getPistolets', '@getFournisseurs', '@getLivraisons']);
  });

  it('ajoute un fournisseur, enregistre un dépotage camion et un règlement fournisseur', () => {
    cy.openTab('Livraisons');

    // 1. Ajouter fournisseur
    cy.contains('button', '+ Fournisseur').click();
    cy.contains('.fixed', 'Nouveau Fournisseur Pétrolier').within(() => {
      cy.get('input[placeholder="ex: Distributeur Pétrolier National"]').clear().type('PetroSupply Tunisia');
      cy.get('input[type="text"]').eq(1).clear().type('+216 71 222 333');
      cy.get('input[type="text"]').eq(2).clear().type('Port de Radès');
      cy.contains('button', 'Enregistrer').click();
    });

    cy.wait('@postFournisseur');
    cy.contains('.pro-card', 'PetroSupply Tunisia').should('be.visible');

    // 2. Enregistrer un dépotage camion (2000 L @ 1.750 DT = 3500.000 DT dans Citerne G02)
    cy.contains('button', '+ Dépotage Camion').click();
    cy.contains('.fixed', 'Dépotage Camion-Citerne (Livraison)').within(() => {
      cy.get('input[placeholder="ex: BL-CARB-9921"]').clear().type('BL-2026-88');
      cy.get('select').eq(0).select('PetroSupply Tunisia');
      cy.get('select').eq(1).select('Citerne G02 (10 000 L) (Actuel : 6800 L / 10000 L)');
      cy.get('input[type="number"]').eq(0).clear().type('2000');
      cy.get('input[type="number"]').eq(1).clear().type('1.75');
      cy.contains('button', 'Enregistrer Dépotage').click();
    });

    cy.wait('@postLivraison');
    cy.contains('Livraison enregistrée ! Stock cuve et solde fournisseur mis à jour.').should('be.visible');

    cy.contains('tr', 'BL-2026-88')
      .should('be.visible')
      .and('contain', 'PetroSupply Tunisia')
      .and('contain', '2,000 L')
      .and('contain', '3,500.000 DT');

    // 3. Enregistrer un règlement fournisseur (1500 DT -> dette passe de 3500 à 2000 DT)
    cy.contains('button', 'Règlement').click();
    cy.contains('.fixed', 'Règlement Facture Fournisseur').within(() => {
      cy.get('select').eq(0).select('PetroSupply Tunisia (Dette : 3,500.000 DT)');
      cy.get('input[type="number"]').clear().type('1500');
      cy.get('select').eq(1).select('VIREMENT');
      cy.get('input[placeholder="ex: CHQ-99120"]').clear().type('VIR-001');
      cy.contains('button', 'Valider Règlement').click();
    });

    cy.wait('@postReglement');
    cy.contains('.pro-card', 'PetroSupply Tunisia').should('contain', '2,000.000 DT');
  });

  it('permet de configurer une nouvelle citerne et un nouveau pistolet', () => {
    cy.openTab('Paramètres');

    // 1. Créer une citerne
    cy.contains('button', '+ Citerne').click();
    cy.contains('.fixed', 'Ajouter une Citerne').within(() => {
      cy.get('input[type="text"]').eq(0).clear().type('C_TEST');
      cy.get('input[type="text"]').eq(1).clear().type('Citerne Test E2E');
      cy.get('select').select('Gazole Supérieur G01');
      cy.get('input[type="number"]').eq(0).clear().type('15000');
      cy.get('input[type="number"]').eq(1).clear().type('3000');
      cy.contains('button', 'Créer Citerne').click();
    });

    cy.wait('@postCuve');
    cy.contains('Citerne Test E2E').should('be.visible');

    // 2. Créer un pistolet rattaché à cette citerne
    cy.contains('button', '+ Pistolet').click();
    cy.contains('.fixed', 'Ajouter un Pistolet Piste').within(() => {
      cy.get('input[placeholder="ex: P1_G01"]').clear().type('P_TEST');
      cy.get('input[type="text"]').eq(1).clear().type('Pistolet Test E2E');
      cy.get('select').select('Citerne Test E2E (Gazole Supérieur G01)');
      cy.get('input[type="number"]').clear().type('500');
      cy.contains('button', 'Créer Pistolet').click();
    });

    cy.wait('@postPistolet');

    // Vérifier dans Compteurs Piste
    cy.openTab('Compteurs Piste');
    cy.contains('tr', 'P_TEST').should('be.visible').and('contain', 'Pistolet Test E2E');
  });
});
