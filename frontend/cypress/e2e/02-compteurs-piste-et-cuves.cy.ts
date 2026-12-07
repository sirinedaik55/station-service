describe('PETROFLOW 360 - Compteurs Piste & Jaugeage des Cuves', () => {
  beforeEach(() => {
    cy.setupStationApi();
    cy.visit('/');
    cy.wait(['@getProduits', '@getCuves', '@getPistolets']);
  });

  it('calcule les volumes et décompte les cuves lors de la validation des relevés', () => {
    cy.openTab('Compteurs Piste');

    // Saisie P1_G01 : 154200 -> 154300 (+100 L à 2.150 DT = 215.000 DT)
    cy.contains('tr', 'P1_G01').within(() => {
      cy.get('input[type="number"]').type('{selectall}154300');
      cy.contains('100.00 L').should('be.visible');
      cy.contains('215.000 DT').should('be.visible');
    });

    // Saisie P1_SSP1 : 189300 -> 189350 (+50 L à 2.450 DT = 122.500 DT)
    cy.contains('tr', 'P1_SSP1').within(() => {
      cy.get('input[type="number"]').type('{selectall}189350');
      cy.contains('50.00 L').should('be.visible');
      cy.contains('122.500 DT').should('be.visible');
    });

    cy.contains("Chiffre d'Affaires Théorique Piste")
      .parent()
      .should('contain', '337.500 DT');

    cy.contains('button', 'Valider les Relevés & Décompter les Cuves').click();

    cy.wait('@postReleves').then((interception) => {
      const body = interception.request.body;
      expect(body.releves).to.deep.include({ pistoletId: 1, indexFin: 154300 });
      expect(body.releves).to.deep.include({ pistoletId: 5, indexFin: 189350 });
    });

    cy.contains('Saisie du jour enregistrée et stocks des cuves mis à jour !').should('be.visible');

    // Vérifier le décompte dans Cuves & Jauges
    cy.openTab('Cuves & Jauges');
    cy.contains('.pro-card', 'C_G01').should('contain', '22,400 L');
    cy.contains('.pro-card', 'C_SSP1').should('contain', '23,950 L');
  });

  it('permet de réaliser un jaugeage physique à la pige et de calculer le coulage', () => {
    cy.openTab('Cuves & Jauges');

    cy.contains('.pro-card', 'C_G01').within(() => {
      cy.contains('button', 'Jauger à la Pige').click();
    });

    cy.contains('Jaugeage Physique à la Règle Pige').should('be.visible');

    cy.contains('.fixed', 'Jaugeage Physique à la Règle Pige').within(() => {
      cy.get('input[type="number"]').eq(0).clear().type('185.5');
      cy.get('input[type="number"]').eq(1).clear().type('22450');
      cy.contains('-50.0 L').should('be.visible');
      cy.contains('button', 'Valider Jaugeage').click();
    });

    cy.wait('@postJaugeage').its('request.url').should('include', 'hauteurPigeCm=185.5&stockPhysique=22450');
    cy.contains('Jaugeage enregistré pour Citerne G01 (30 000 L)').should('be.visible');

    cy.contains('.pro-card', 'C_G01').within(() => {
      cy.contains('185.5 cm').should('be.visible');
      cy.contains('-50.0 L').should('be.visible');
    });
  });
});
