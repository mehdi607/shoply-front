// Pages d'information. Les passages [À COMPLÉTER] dépendent de votre situation (statut, adresse…) :
// faites relire ces textes avant d'ouvrir la boutique à de vrais clients.
const TODO = '[À COMPLÉTER]';

export const LEGAL_PAGES = [
  {
    slug: 'mentions-legales',
    title: 'Mentions légales',
    sections: [
      ['Éditeur du site', `Shoply, ${TODO} (nom ou raison sociale, statut, adresse, numéro SIREN ou SIRET, adresse e-mail de contact).`],
      ['Directeur de la publication', TODO],
      ['Hébergement', 'Render Services, Inc., San Francisco, Californie, États-Unis (render.com).'],
      ['Photographies', 'Photos de produits issues d’Unsplash (unsplash.com), utilisées selon la licence Unsplash.'],
    ],
  },
  {
    slug: 'cgv',
    title: 'Conditions générales de vente',
    sections: [
      ['Objet', 'Les présentes conditions régissent les ventes réalisées sur Shoply entre le vendeur et tout client consommateur.'],
      ['Prix', 'Les prix sont indiqués en euros, toutes taxes comprises (TTC). Les frais de livraison sont affichés avant la validation de la commande et offerts dès 50 € d’achat.'],
      ['Commande et paiement', `La commande est ferme après validation du paiement. Moyens de paiement acceptés : ${TODO}.`],
      ['Livraison', 'Les délais indiqués sur les fiches produits sont des estimations. Le client est informé de tout retard.'],
      ['Droit de rétractation', 'Le client dispose de 14 jours à compter de la réception pour se rétracter, sans avoir à se justifier. Le remboursement intervient au plus tard 14 jours après la rétractation (article L221-18 du Code de la consommation).'],
      ['Garanties', 'Les produits bénéficient de la garantie légale de conformité (2 ans) et de la garantie des vices cachés.'],
      ['Litiges', `En cas de litige, le client peut recourir gratuitement à un médiateur de la consommation : ${TODO}.`],
    ],
  },
  {
    slug: 'confidentialite',
    title: 'Politique de confidentialité',
    sections: [
      ['Données collectées', 'Lors de la création d’un compte : votre nom et votre adresse e-mail. Votre mot de passe n’est jamais conservé en clair : seule une empreinte chiffrée est enregistrée.'],
      ['Utilisation', 'Ces données servent uniquement à gérer votre compte, vous connecter et vous envoyer l’e-mail de confirmation d’inscription. Elles ne sont ni vendues ni partagées à des fins publicitaires.'],
      ['Cookies et stockage', 'Shoply utilise un seul cookie, nécessaire à la connexion à votre compte. Votre panier, vos favoris et les produits vus sont gardés dans votre navigateur. Aucun cookie publicitaire ni de mesure d’audience : aucun bandeau de consentement n’est donc requis.'],
      ['Durée de conservation', `Les données du compte sont conservées tant que le compte existe. ${TODO} (durée après inactivité).`],
      ['Vos droits', `Vous pouvez accéder à vos données, les corriger ou demander leur suppression en écrivant à ${TODO}. Vous pouvez aussi saisir la CNIL (cnil.fr).`],
    ],
  },
  {
    slug: 'livraison-retours',
    title: 'Livraison et retours',
    sections: [
      ['Délais', 'Livraison en 2 à 4 jours ouvrés en France métropolitaine.'],
      ['Frais', 'Livraison offerte dès 50 € d’achat, 4,90 € en dessous.'],
      ['Retours', 'Vous disposez de 14 jours après réception pour changer d’avis. Le produit doit être renvoyé dans son état d’origine.'],
      ['Contact', `Pour toute question sur une commande : ${TODO}.`],
    ],
  },
];
