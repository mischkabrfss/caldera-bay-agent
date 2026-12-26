// Shopify Flow, étape « Run code » : chaque plaque commandée a-t-elle son texte ?
// Input : { order { lineItems { sku quantity customAttributes { key value } } } }
// Output : type Output { complet: Boolean! fiche: String! }
export default function main({ order }) {
  let complet = true;
  const fiche = order.lineItems.map(({ sku, quantity, customAttributes }) => {
    const ecrits = Object.fromEntries((customAttributes || []).map(({ key, value }) => [key, (value || '').trim()]));
    const plaques = /^TIR-P-/.test(sku) ? ['Prénom', 'Téléphone'] : /^TIR-H-/.test(sku) ? ['Prénom'] : sku === 'TIR-PL' ? ['Texte'] : [];
    if (plaques.some((nom) => !ecrits[nom])) complet = false;
    return [`${quantity} x ${sku}`, ...plaques.map((nom) => ecrits[nom] || `MANQUE : ${nom}`)].join(' | ');
  }).join('\n');
  return { complet, fiche };
}
