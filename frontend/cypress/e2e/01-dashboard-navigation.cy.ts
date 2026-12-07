describe('PETROFLOW 360 - Tableau de Bord & Navigation', () => {
  beforeEach(() => {
    cy.setupStationApi();
    cy.visit('/');
    cy.wait(['@getProduits', '@getCuves', '@getPistolets', '@getClients', '@getFournisseurs']);
  });

  it('affiche le cockpit principal, les KPIs et les niveaux de cuves', () => {
    cy.contains('PETROFLOW').should('be.visible');
    cy.contains('Station Métropole #01').should('be.visible');
    cy.contains('Équipe A (Quart Matin 06h - 14h)').should('be.visible');

    // 4 KPI Cards
    cy.contains("Chiffre d'Affaires Quart").should('be.visible');
    cy.contains('Volume Débité').should('be.visible');
    cy.contains('7 pistolets').should('be.visible');
    cy.contains('Stock Global Cuves').should('be.visible');
    cy.contains('Contrôle Coulage').should('be.visible');

    // Aperçu des citernes et raccourcis
    cy.contains('Niveau des Citernes de Stockage').should('be.visible');
    cy.contains('Citerne G01 (30 000 L)').should('be.visible');
    cy.contains('Accès Rapide Piste').should('be.visible');
    cy.contains('button', 'Relever les Compteurs').should('be.visible');
  });

  it('permet de naviguer entre tous les onglets principaux', () => {
    const tabs: Array<{ label: string; heading: string }> = [
      { label: 'Compteurs Piste', heading: 'Saisie des Compteurs Piste (Index de Fin de Service)' },
      { label: 'Cuves & Jauges', heading: 'Jauges & Surveillance Volumétrique des Cuves' },
      { label: 'Feuille de Caisse', heading: 'Feuille de Quart & Rapprochement de Caisse' },
      { label: 'Baie Services', heading: 'Baie de Lavage Haute Pression & Atelier Vidange' },
      { label: 'Boutique & Stocks', heading: 'Catalogue Articles Boutique Kiosque & Lubrifiants' },
      { label: 'Clients B2B', heading: 'Comptes Entreprises B2B & Bons Carburant' },
      { label: 'Livraisons', heading: 'Approvisionnements & Réceptions Camion-Citerne' },
      { label: 'Paramètres', heading: 'Configuration du Matériel & Équipements de Piste' },
      { label: 'Tableau de Bord', heading: 'Niveau des Citernes de Stockage' },
    ];

    tabs.forEach(({ label, heading }) => {
      cy.openTab(label);
      cy.contains(heading).should('be.visible');
    });
  });

  it('bascule correctement le thème clair / sombre', () => {
    cy.get('html').should('not.have.class', 'dark');
    cy.get('button[title="Basculer le thème"]').click();
    cy.get('html').should('have.class', 'dark');
    cy.get('body').should('have.class', 'dark-theme');

    cy.get('button[title="Basculer le thème"]').click();
    cy.get('html').should('not.have.class', 'dark');
  });
});
