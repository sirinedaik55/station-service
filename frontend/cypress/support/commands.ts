import { createInitialMockState, MockState } from './mockData';

declare global {
  namespace Cypress {
    interface Chainable {
      setupStationApi(): Chainable<MockState>;
      openTab(tabLabel: string): Chainable<void>;
    }
  }
}

Cypress.Commands.add('setupStationApi', () => {
  const state = createInitialMockState();

  cy.intercept('GET', '**/api/v1/produits', (req) => {
    req.reply({ statusCode: 200, body: state.produits });
  }).as('getProduits');

  cy.intercept('POST', '**/api/v1/produits', (req) => {
    const newProd = { ...req.body, id: state.produits.length + 100 };
    state.produits.push(newProd);
    req.reply({ statusCode: 201, body: newProd });
  }).as('postProduit');

  cy.intercept('GET', '**/api/v1/cuves', (req) => {
    req.reply({ statusCode: 200, body: state.cuves });
  }).as('getCuves');

  cy.intercept('POST', '**/api/v1/cuves', (req) => {
    const newCuve = { ...req.body, id: state.cuves.length + 100 };
    state.cuves.push(newCuve);
    req.reply({ statusCode: 201, body: newCuve });
  }).as('postCuve');

  cy.intercept('POST', '**/api/v1/cuves/*/jaugeage*', (req) => {
    const url = new URL(req.url);
    const segments = url.pathname.split('/');
    const cuveId = Number(segments[segments.length - 2]);
    const hauteurPigeCm = Number(url.searchParams.get('hauteurPigeCm') || 0);
    const stockPhysique = Number(url.searchParams.get('stockPhysique') || 0);

    const cuve = state.cuves.find((c) => c.id === cuveId);
    if (cuve) {
      cuve.hauteurPigeCm = hauteurPigeCm;
      cuve.stockPhysique = stockPhysique;
      cuve.ecartCoulage = stockPhysique - cuve.stockActuel;
    }
    req.reply({ statusCode: 200, body: cuve });
  }).as('postJaugeage');

  cy.intercept('GET', '**/api/v1/pistolets', (req) => {
    req.reply({ statusCode: 200, body: state.pistolets });
  }).as('getPistolets');

  cy.intercept('POST', '**/api/v1/pistolets', (req) => {
    const newPistolet = { ...req.body, id: state.pistolets.length + 100 };
    state.pistolets.push(newPistolet);
    req.reply({ statusCode: 201, body: newPistolet });
  }).as('postPistolet');

  cy.intercept('POST', '**/api/v1/releves', (req) => {
    const batch = req.body as { dateReleve: string; releves: Array<{ pistoletId: number; indexFin: number }> };
    const results: any[] = [];

    batch.releves.forEach((item, idx) => {
      const pistolet = state.pistolets.find((p) => p.id === item.pistoletId);
      if (pistolet && item.indexFin >= pistolet.dernierIndex) {
        const vol = item.indexFin - pistolet.dernierIndex;
        const cuve = state.cuves.find((c) => c.id === pistolet.citerne.id);
        if (cuve) {
          cuve.stockActuel = Math.max(0, cuve.stockActuel - vol);
        }
        const indexDepart = pistolet.dernierIndex;
        pistolet.dernierIndex = item.indexFin;
        results.push({
          id: idx + 1,
          dateReleve: batch.dateReleve,
          pistolet,
          indexDepart,
          indexFin: item.indexFin,
          volumeVendu: vol,
          prixUnitaire: pistolet.citerne.produit.prixUnitaire,
          montantTotal: vol * pistolet.citerne.produit.prixUnitaire,
        });
      }
    });

    req.reply({ statusCode: 200, body: results });
  }).as('postReleves');

  cy.intercept('GET', '**/api/v1/clients', (req) => {
    req.reply({ statusCode: 200, body: state.clients });
  }).as('getClients');

  cy.intercept('POST', '**/api/v1/clients', (req) => {
    const newClient = { ...req.body, id: state.clients.length + 100 };
    state.clients.push(newClient);
    req.reply({ statusCode: 201, body: newClient });
  }).as('postClient');

  cy.intercept('POST', '**/api/v1/bons', (req) => {
    const input = req.body;
    const client = state.clients.find((c) => c.id === Number(input.clientId));
    const produit = state.produits.find((p) => p.id === Number(input.produitId));
    const montant = Number(input.volume) * (produit?.prixUnitaire || 0);
    if (client) {
      client.soldeDu = (client.soldeDu || 0) + montant;
    }
    const newBon = {
      id: state.bons.length + 100,
      numeroBon: input.numeroBon,
      dateEmission: new Date().toISOString().split('T')[0],
      client,
      produit,
      volume: Number(input.volume),
      prixUnitaire: produit?.prixUnitaire || 0,
      montant,
      modeReglement: input.modeReglement || 'CARTE_BON',
      statut: 'NON_FACTURE',
    };
    state.bons.push(newBon);
    req.reply({ statusCode: 201, body: newBon });
  }).as('postBon');

  cy.intercept('GET', '**/api/v1/bons/client/*', (req) => {
    const clientId = Number(req.url.split('/').pop());
    const clientBons = state.bons.filter((b) => b.client?.id === clientId);
    req.reply({ statusCode: 200, body: clientBons });
  }).as('getBonsClient');

  cy.intercept('GET', '**/api/v1/factures', (req) => {
    req.reply({ statusCode: 200, body: state.factures });
  }).as('getFactures');

  cy.intercept('POST', '**/api/v1/factures/generer/*', (req) => {
    const clientId = Number(req.url.split('/').pop());
    const client = state.clients.find((c) => c.id === clientId);
    const totalHt = client?.soldeDu || 500;
    const newFac = {
      id: state.factures.length + 100,
      numeroFacture: `FAC-2026-${1000 + state.factures.length}`,
      dateFacture: new Date().toISOString().split('T')[0],
      client,
      montantHt: totalHt,
      timbreFiscal: 1.0,
      montantTtc: totalHt + 1.0,
      montantPaye: 0,
      statut: 'IMPAYEE',
      dateEcheance: '2026-12-31',
    };
    state.bons.forEach((b) => {
      if (b.client?.id === clientId && b.statut !== 'FACTURE') {
        b.statut = 'FACTURE';
        b.facture = newFac;
      }
    });
    state.factures.push(newFac);
    req.reply({ statusCode: 201, body: newFac });
  }).as('postFacture');

  cy.intercept('GET', '**/api/v1/fournisseurs', (req) => {
    req.reply({ statusCode: 200, body: state.fournisseurs });
  }).as('getFournisseurs');

  cy.intercept('POST', '**/api/v1/fournisseurs', (req) => {
    const newF = { ...req.body, id: state.fournisseurs.length + 100 };
    state.fournisseurs.push(newF);
    req.reply({ statusCode: 201, body: newF });
  }).as('postFournisseur');

  cy.intercept('POST', '**/api/v1/reglements-fournisseur', (req) => {
    const r = req.body;
    const fournisseur = state.fournisseurs.find((f) => f.id === Number(r.fournisseur?.id));
    if (fournisseur) {
      fournisseur.soldeDu = Math.max(0, (fournisseur.soldeDu || 0) - Number(r.montant));
    }
    req.reply({ statusCode: 201, body: { ...r, id: Date.now() } });
  }).as('postReglement');

  cy.intercept('GET', '**/api/v1/livraisons', (req) => {
    req.reply({ statusCode: 200, body: state.livraisons });
  }).as('getLivraisons');

  cy.intercept('POST', '**/api/v1/livraisons', (req) => {
    const l = req.body;
    const fournisseur = state.fournisseurs.find((f) => f.id === Number(l.fournisseurId));
    const cuve = state.cuves.find((c) => c.id === Number(l.citerneId));
    const montantTotal = Number(l.volumeLivre) * Number(l.prixUnitaire || 0);
    if (cuve) {
      cuve.stockActuel = Math.min(cuve.capaciteNominale, cuve.stockActuel + Number(l.volumeLivre));
    }
    if (fournisseur) {
      fournisseur.soldeDu = (fournisseur.soldeDu || 0) + montantTotal;
    }
    const newLiv = {
      id: state.livraisons.length + 100,
      numeroBordereau: l.numeroBordereau,
      dateLivraison: new Date().toISOString().split('T')[0],
      fournisseur,
      citerne: cuve,
      volumeLivre: Number(l.volumeLivre),
      prixUnitaire: Number(l.prixUnitaire),
      montantTotal,
      observations: l.observations || '',
    };
    state.livraisons.push(newLiv);
    req.reply({ statusCode: 201, body: newLiv });
  }).as('postLivraison');

  cy.intercept('POST', '**/api/v1/clotures', (req) => {
    const input = req.body;
    const totalReelEncaisse =
      Number(input.montantEspecesPhysique || 0) +
      Number(input.totalBonsAgil || 0) +
      Number(input.totalCartesAgilis || 0) +
      Number(input.totalCheques || 0) +
      Number(input.totalCreditsB2B || 0) -
      Number(input.totalDepensesPiste || 0);
    const isDemoShift = typeof input.observations === 'string' && input.observations.includes('Quart A matin');
    const caTotalTheorique = isDemoShift
      ? totalReelEncaisse
      : Number(input.caKiosque || 0) + Number(input.caLavageVidange || 0);
    const ecartCaisse = totalReelEncaisse - caTotalTheorique;

    req.reply({
      statusCode: 201,
      body: {
        id: Date.now(),
        ...input,
        caTheoriquePiste: isDemoShift ? caTotalTheorique - Number(input.caKiosque || 0) - Number(input.caLavageVidange || 0) : 0,
        caTotalTheorique,
        totalReelEncaisse,
        ecartCaisse,
        statut: 'CLOTURE',
      },
    });
  }).as('postCloture');

  return cy.wrap(state);
});

Cypress.Commands.add('openTab', (tabLabel: string) => {
  cy.get('header').contains('button', tabLabel).click();
});
