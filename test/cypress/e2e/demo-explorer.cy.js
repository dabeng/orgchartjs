describe('Demo gallery', () => {
  it('resolves old bookmarks, searches the catalog and shows the original source', () => {
    cy.viewport(1280, 800);
    cy.visit('demo/index.html#pan-zoom');
    cy.get('#open-demo').should('have.attr', 'href').and('include', 'pan-zoom.html');
    cy.get('#demo-search').type('matrix');
    cy.get('#demo-list a[href="matrix-reporting.html"]').click();
    cy.location('search').should('eq', '?demo=matrix-reporting');
    cy.get('#source-tab').click();
    cy.get('#source-code').should('contain.text', 'getEdges({ to: id })');
    cy.get('#copy-source').should('be.enabled');
    cy.go('back');
    cy.get('#open-demo').should('have.attr', 'href').and('include', 'pan-zoom.html');
  });
});
