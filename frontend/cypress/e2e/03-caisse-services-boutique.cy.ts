describe('PETROFLOW 360 - Baie Services, Boutique & Feuille de Caisse', () => {
  beforeEach(() => {
    cy.setupStationApi();
    cy.visit('/');
    cy.wait(['@getProduits', '@getCuves', '@getPistolets']);
  });

  it('encaisse des prestations en Baie Services et met à jour le total', () => {
    cy.openTab('Baie Services');

    cy.contains('button', '+ Encaisser Ticket (8 DT)').click();
    cy.contains('Service "Lavage Extérieur" (+8.000 DT)').should('be.visible');

    cy.contains('button', '+ Encaisser Forfait (55 DT)').click();
    cy.contains('Total Encaissé Services :').parent().should('contain', '63.000 DT');
  });

  it('ajoute un article boutique et réalise une vente express caisse', () => {
    cy.openTab('Boutique & Stocks');

    cy.contains('button', '+ Nouvel Article').click();
    cy.contains('.fixed', 'Nouvel Article Boutique / Lubrifiant').within(() => {
      cy.get('input[placeholder="ex: OIL_5W40"]').clear().type('OIL_TEST');
      cy.get('select').select('HUILES');
      cy.get('input[placeholder="ex: Lubrifiant Moteur 5W40 4L"]').clear().type('Huile Test 10W40');
      cy.get('input[type="number"]').eq(0).clear().type('29.5');
      cy.get('input[type="number"]').eq(1).clear().type('10');
      cy.get('input[type="number"]').eq(2).clear().type('3');
      cy.contains('button', 'Ajouter').click();
    });

    cy.wait('@postProduit');
    cy.contains('.pro-card', 'Huile Test 10W40').should('be.visible').and('contain', '10 pcs');

    // Vente express de 2 unités
    cy.contains('button', 'Vente Express Caisse').click();
    cy.contains('.fixed', 'Vente Express Caisse Kiosque').within(() => {
      cy.get('select').select('Huile Test 10W40 (29.500 DT | Stock: 10)');
      cy.get('input[type="number"]').clear().type('2');
      cy.contains('button', 'Encaisser Vente').click();
    });

    cy.contains('Vente Kiosque de 2x Huile Test 10W40 (59.000 DT)').should('be.visible');
    cy.contains('.pro-card', 'Huile Test 10W40').should('contain', '8 pcs');
  });

  it('simule un quart démo équilibré, détecte un écart et valide la clôture de caisse', () => {
    cy.openTab('Feuille de Caisse');

    cy.contains('button', 'Simuler un Quart Démo').click();
    cy.contains('Quart de démonstration chargé avec succès !').should('be.visible');
    cy.contains('Caisse parfaitement équilibrée').should('be.visible');

    // Vérifier la détection d'un manquant de caisse si on modifie les espèces
    cy.contains('label', 'Espèces Physiques')
      .parent()
      .find('input[type="number"]')
      .as('especesInput');

    cy.get('@especesInput').invoke('val').then((origVal) => {
      cy.get('@especesInput').clear().type('0');
      cy.contains('Manquant de caisse à justifier').should('be.visible');

      // Restaurer la simulation équilibrée avant clôture
      cy.contains('button', 'Simuler un Quart Démo').click();
      expect(origVal).to.not.equal('0');
    });

    cy.contains('button', 'Valider & Enregistrer la Feuille de Quart').click();
    cy.wait('@postCloture');
    cy.contains("Clôture d'équipe validée avec succès !").should('be.visible');
  });
});
