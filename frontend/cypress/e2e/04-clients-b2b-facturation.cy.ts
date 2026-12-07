describe('PETROFLOW 360 - Clients B2B, Bons Carburant & Facturation', () => {
  beforeEach(() => {
    cy.setupStationApi();
    cy.visit('/');
    cy.wait(['@getProduits', '@getClients', '@getFactures']);
  });

  it('crée un client B2B, enregistre un bon carburant et génère une facture imprimable', () => {
    cy.openTab('Clients B2B');

    // 1. Créer un nouveau client
    cy.contains('button', '+ Nouveau Compte Client').click();
    cy.contains('.fixed', 'Nouveau Compte Entreprise B2B').within(() => {
      cy.get('input[placeholder="ex: Transport Express SARL"]').clear().type('Logistique Tunis SA');
      cy.get('input[placeholder="+216 71 000 000"]').clear().type('+216 71 444 555');
      cy.get('input[placeholder="contact@societe.tn"]').clear().type('fleet@logistique.tn');
      cy.get('input[type="number"]').clear().type('20000');
      cy.contains('button', 'Enregistrer').click();
    });

    cy.wait('@postClient');
    cy.contains('.pro-card', 'Logistique Tunis SA').should('be.visible').and('contain', '0.000 DT');

    // 2. Enregistrer un bon carburant (100 L Gazole Supérieur G01 @ 2.150 DT = 215.000 DT)
    cy.contains('button', '+ Enregistrer un Bon').click();
    cy.contains('.fixed', 'Nouveau Bon de Carburant Flotte B2B').within(() => {
      cy.get('select').eq(0).select('Logistique Tunis SA');
      cy.get('select').eq(1).select('Gazole Supérieur G01 (2.150 DT/L)');
      cy.get('input[type="number"]').clear().type('100');
      cy.get('input[placeholder="ex: BC-7782"]').clear().type('BC-2026-01');
      cy.contains('button', 'Enregistrer Bon').click();
    });

    cy.wait('@postBon');
    cy.contains('Bon de carburant enregistré et compte client débité !').should('be.visible');
    cy.contains('.pro-card', 'Logistique Tunis SA').should('contain', '215.000 DT');

    // 3. Générer la facture récapitulative
    cy.contains('.pro-card', 'Logistique Tunis SA').within(() => {
      cy.contains('button', 'Générer Facture Récapitulative').click();
    });

    cy.wait('@postFacture');
    cy.wait('@getBonsClient');

    cy.contains('.fixed', 'STATION-SERVICE & COMPLEXE MULTI-SERVICES').within(() => {
      cy.contains('Logistique Tunis SA').should('be.visible');
      cy.contains('BC-2026-01').should('be.visible');
      cy.contains('TOTAL TTC : 216.000 DT').should('be.visible');
      cy.contains('button', 'Fermer').click();
    });

    // 4. Vérifier dans l'historique des factures
    cy.contains('Historique des Factures Générées')
      .parent()
      .within(() => {
        cy.contains('tr', 'Logistique Tunis SA')
          .should('be.visible')
          .and('contain', '216.000 DT')
          .and('contain', 'IMPAYEE');
      });
  });
});
