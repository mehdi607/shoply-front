// Source unique du catalogue. Prix en centimes pour éviter les erreurs d'arrondi.
// DONNÉES DE DÉMO à remplacer : stock, compareAt, sizes et avis.
const photo = (id) => `https://images.unsplash.com/photo-${id}`;
const clothing = ['S', 'M', 'L', 'XL'];
// Plusieurs photos d'une même séance : même vêtement, même mannequin, angles différents.
const shots = (...list) => list.map(([id, label]) => ({ src: photo(id), label }));

export const CATEGORIES = [
  { slug: 'audio', label: 'Audio' },
  { slug: 'photo', label: 'Photo' },
  { slug: 'accessoires', label: 'Accessoires' },
  { slug: 'vetements', label: 'Vêtements & chaussures' },
  { slug: 'maison', label: 'Maison' },
];

const CATALOG = [
  { id: 1, name: 'Casque Audio Pro', shop: 'SoundLab', price: 9999, compareAt: 14950, stock: 12, category: 'audio', image: photo('1505740420928-5e560c06d30e'), description: 'Son haute fidélité et réduction active du bruit pour une immersion totale.', reviews: [{ id: 'd1', author: 'Thomas', comment: 'Le son est juste parfait.', rating: 5 }] },
  { id: 2, name: 'Enceinte Bluetooth Portable', shop: 'SoundLab', price: 5999, stock: 20, category: 'audio', image: photo('1545454675-3531b543be5d'), description: 'Une enceinte sans fil au son ample, à poser dans le salon ou à emporter.', reviews: [] },
  { id: 3, name: 'Écouteurs Wireless ANC', shop: 'SoundLab', price: 7999, stock: 4, category: 'audio', image: photo('1590658268037-6bf12165a8df'), description: 'Écouteurs sans fil compacts avec réduction active du bruit.', reviews: [] },
  { id: 4, name: 'Montre Connectée Sport', shop: 'Atelier Temps', price: 14999, stock: 9, category: 'accessoires', image: photo('1523275335684-37898b6baf30'), description: "Design épuré, suivi d'activité et autonomie longue durée.", reviews: [{ id: 'd2', author: 'Sarah', comment: 'Jolie et fonctionnelle au quotidien.', rating: 4 }] },
  { id: 5, name: 'Sac à dos Minimaliste', shop: 'Nordic Bag', price: 4500, compareAt: 5500, stock: 15, category: 'accessoires', image: photo('1553062407-98eeb64c6a62'), description: 'Sac à dos résistant en toile enduite, idéal pour les cours ou les voyages.', reviews: [{ id: 'd3', author: 'Emma', comment: 'Super design, très pratique.', rating: 5 }] },
  { id: 6, name: 'Lunettes de Soleil Vintage', shop: 'Nordic Bag', price: 3550, stock: 0, category: 'accessoires', image: photo('1511499767150-a48a237f0083'), description: "Une monture d'inspiration vintage pour les jours lumineux.", reviews: [] },
  { id: 7, name: 'Caméra 4K Compacte', shop: 'Optic Studio', price: 29999, stock: 6, category: 'photo', image: photo('1526170375885-4d8ecf77b99f'), description: 'Un format compact pour filmer en 4K partout.', reviews: [] },
  { id: 8, name: 'Trépied Professionnel', shop: 'Optic Studio', price: 8999, stock: 8, category: 'photo', image: photo('1516035069371-29a1b244cc32'), description: 'Un support stable pour vos prises de vue en studio comme en extérieur.', reviews: [] },
  { id: 9, name: 'T-shirt Coton Blanc', shop: 'Kicks Store', price: 2299, stock: 30, sizes: clothing, category: 'vetements', images: shots(['1667890786327-d28da55b0e57', 'De face'], ['1667890786608-8b2f8c60afa6', 'De dos'], ['1667890787288-ecaaa4bc6994', 'Porté en mouvement']), description: 'Un t-shirt blanc près du corps, en coton, à porter seul ou en sous-couche.', reviews: [] },
  { id: 10, name: 'Sweat à Capuche Streetwear', shop: 'Kicks Store', price: 4999, stock: 18, sizes: clothing, category: 'vetements', image: photo('1556821840-3a63f95609a7'), description: 'Un sweat à capuche confortable à la coupe streetwear.', reviews: [] },
  { id: 11, name: 'Baskets Urbaines Air', shop: 'Kicks Store', price: 8999, stock: 11, sizes: ['40', '41', '42', '43', '44'], category: 'vetements', image: photo('1542291026-7eec264c27ff'), description: 'Baskets confortables et stylées pour un usage quotidien urbain.', reviews: [{ id: 'd4', author: 'Lucas', comment: 'Incroyables et ultra confortables !', rating: 5 }] },
  { id: 12, name: 'Lampe de Bureau LED', shop: 'Lumina Home', price: 4500, stock: 14, category: 'maison', image: photo('1507473885765-e6ed057f782c'), description: 'Éclairage ajustable et design moderne pour votre espace de travail.', reviews: [{ id: 'd5', author: 'Marc', comment: 'Parfaite sur mon bureau.', rating: 5 }] },
  { id: 13, name: 'Tasse Céramique Artisanale', shop: 'Clay Studio', price: 2250, stock: 3, category: 'maison', image: photo('1514432324607-a09d9b4aefdd'), description: 'Tasse en céramique faite main, parfaite pour vos cafés ou thés.', reviews: [{ id: 'd6', author: 'Julie', comment: 'Magnifique texture.', rating: 5 }] },
  { id: 14, name: 'Casque Sans Fil Noir Mat', shop: 'SoundLab', price: 12900, stock: 16, category: 'audio', image: photo('1546435770-a3e426bf472b'), description: 'Un casque circum-auriculaire sans fil, sobre et enveloppant.', reviews: [] },
  { id: 15, name: 'Casque Rétro Cuir & Métal', shop: 'SoundLab', price: 17900, stock: 5, category: 'audio', image: photo('1484704849700-f032a568e944'), description: 'Un casque filaire aux finitions métal et au look rétro.', reviews: [] },
  { id: 16, name: 'Casque Filaire Studio', shop: 'SoundLab', price: 3990, stock: 25, category: 'audio', image: photo('1583394838336-acd977736f90'), description: 'Un casque filaire léger pour écouter et travailler.', reviews: [] },
  { id: 17, name: 'Appareil Photo Rétro', shop: 'Optic Studio', price: 64900, stock: 4, category: 'photo', image: photo('1510127034890-ba27508e9f1c'), description: 'Un boîtier compact au style argentique, à emporter partout.', reviews: [] },
  { id: 18, name: 'Objectif Zoom Lumineux', shop: 'Optic Studio', price: 44900, stock: 7, category: 'photo', image: photo('1617005082133-548c4dd27f35'), description: 'Un zoom polyvalent avec pare-soleil.', reviews: [] },
  { id: 19, name: 'Appareil Hybride Noir', shop: 'Optic Studio', price: 79900, stock: 6, category: 'photo', image: photo('1452780212940-6f5c0d14d848'), description: 'Un boîtier hybride compact avec son objectif.', reviews: [] },
  { id: 20, name: 'Montre Classique Cuir', shop: 'Atelier Temps', price: 8900, stock: 14, category: 'accessoires', image: photo('1524592094714-0f0654e20314'), description: 'Cadran clair épuré et bracelet brun.', reviews: [] },
  { id: 21, name: 'Portefeuille Marron', shop: 'Nordic Bag', price: 3900, stock: 22, category: 'accessoires', image: photo('1627123424574-724758594e93'), description: 'Un portefeuille fin, pensé pour la poche.', reviews: [] },
  { id: 22, name: 'Sac à Main Rouge', shop: 'Nordic Bag', price: 11900, stock: 8, category: 'accessoires', image: photo('1584917865442-de89df76afd3'), description: 'Un sac à main structuré, rouge vif.', reviews: [] },
  { id: 23, name: 'Sac à Main Tressé Orange', shop: 'Nordic Bag', price: 13500, stock: 3, category: 'accessoires', image: photo('1590874103328-eac38a683ce7'), description: 'Un sac structuré associant surface lisse et tressage.', reviews: [] },
  { id: 24, name: 'Casquette Blanche', shop: 'Kicks Store', price: 1990, stock: 40, category: 'accessoires', image: photo('1588850561407-ed78c282e89b'), description: 'Une casquette unie, facile à associer.', reviews: [] },
  { id: 25, name: 'Bomber Terracotta', shop: 'Kicks Store', price: 6990, stock: 12, sizes: clothing, category: 'vetements', image: photo('1591047139829-d91aecb6caea'), description: 'Un blouson zippé léger, couleur terracotta.', reviews: [] },
  { id: 26, name: 'Veste Biker Noire', shop: 'Kicks Store', price: 15900, stock: 6, sizes: clothing, category: 'vetements', image: photo('1551028719-00167b16eac5'), description: 'Une veste noire à zips, dans un style biker.', reviews: [] },
  { id: 27, name: 'Jean Droit Denim', shop: 'Kicks Store', price: 5990, stock: 20, sizes: ['38', '40', '42', '44'], category: 'vetements', image: photo('1542272604-787c3835535d'), description: 'Un jean en denim à porter toute la semaine.', reviews: [] },
  { id: 28, name: 'Baskets Basses Bordeaux', shop: 'Kicks Store', price: 6990, stock: 15, sizes: ['40', '41', '42', '43', '44'], category: 'vetements', image: photo('1525966222134-fcfa99b8ae77'), description: 'Des baskets basses bordeaux à semelle blanche.', reviews: [] },
  { id: 29, name: 'Sweat Blanc Essentiel', shop: 'Kicks Store', price: 3990, stock: 24, sizes: clothing, category: 'vetements', image: photo('1620799140408-edc6dcb6d633'), description: 'Un sweat col rond blanc, simple et confortable.', reviews: [] },
  { id: 30, name: 'Plante Succulente en Pot', shop: 'Lumina Home', price: 1690, stock: 18, category: 'maison', image: photo('1485955900006-10f4d324d411'), description: 'Une succulente dans un pot vert menthe.', reviews: [] },
  { id: 31, name: 'Canapé Vert Émeraude', shop: 'Lumina Home', price: 74900, stock: 2, category: 'maison', image: photo('1555041469-a586c61ea9bc'), description: 'Un canapé vert profond sur pieds en bois.', reviews: [] },
  { id: 32, name: 'Tabouret Haut en Bois', shop: 'Lumina Home', price: 6500, stock: 10, category: 'maison', image: photo('1503602642458-232111445657'), description: 'Un tabouret haut aux lignes simples.', reviews: [] },
  { id: 33, name: 'Suspension Blanche', shop: 'Lumina Home', price: 5900, stock: 13, category: 'maison', image: photo('1513506003901-1e6a229e2d15'), description: 'Une suspension blanche pour éclairer une table ou un îlot.', reviews: [] },
  { id: 34, name: "Bougie d'Ambiance", shop: 'Clay Studio', price: 2490, stock: 30, category: 'maison', image: photo('1602874801007-bd458bb1b8b6'), description: 'Une bougie dans son verre, pour une lumière douce.', reviews: [] },
  { id: 35, name: 'Robe Moulante Blanche', shop: 'Kicks Store', price: 4590, stock: 9, sizes: clothing, category: 'vetements', images: shots(['1667890786022-98704b9b8fcb', 'De face'], ['1667890786333-ddb32e7e0d6e', 'Portée avec une veste']), description: 'Une robe sans manches, ajustée et sobre, pour le jour comme le soir.', reviews: [] },
  { id: 36, name: 'Robe T-shirt Blanche', shop: 'Kicks Store', price: 3490, stock: 14, sizes: clothing, category: 'vetements', images: shots(['1667890786332-42c2cbd8d695', 'De face'], ['1667890786367-85853fa47a34', 'En mouvement']), description: 'Une robe ample à manches courtes, aussi simple à porter qu’un t-shirt.', reviews: [] },
  { id: 37, name: 'T-shirt Manches Longues Blanc', shop: 'Kicks Store', price: 2790, stock: 20, sizes: clothing, category: 'vetements', images: shots(['1669791777201-f297000cbd8a', 'En studio'], ['1669791777188-301b370d05f8', 'En extérieur']), description: 'Un t-shirt blanc à manches longues, à porter avec un jean.', reviews: [] },
  { id: 38, name: 'Casque Bluetooth Confort', shop: 'SoundLab', price: 11900, stock: 10, category: 'audio', image: photo('1618366712010-f4ae9c647dcb'), description: 'Un casque sans fil enveloppant, pensé pour les longues écoutes.', reviews: [] },
  { id: 39, name: 'Écouteurs Sport Sans Fil', shop: 'SoundLab', price: 6990, compareAt: 8490, stock: 16, category: 'audio', image: photo('1606220588913-b3aacb4d2f46'), description: 'Des écouteurs légers avec boîtier de charge, faits pour bouger.', reviews: [] },
  { id: 40, name: 'Appareil Photo Bi-objectif Vintage', shop: 'Optic Studio', price: 18900, stock: 2, category: 'photo', image: photo('1495121553079-4c61bcce1894'), description: 'Un appareil argentique bi-objectif de collection, au charme intact.', reviews: [] },
  { id: 41, name: 'Boucles d’Oreilles Bleu Saphir', shop: 'Atelier Temps', price: 4900, stock: 7, category: 'accessoires', image: photo('1535632066927-ab7c9ab60908'), description: 'Des boucles d’oreilles pendantes, pierres bleues serties de strass.', reviews: [] },
  { id: 42, name: 'Chemise en Jean à Pois', shop: 'Kicks Store', price: 4490, stock: 13, sizes: clothing, category: 'vetements', image: photo('1596755094514-f87e34085b2c'), description: 'Une chemise en denim léger, semée de petits pois blancs.', reviews: [] },
  { id: 43, name: 'Chemise Blanche Ajustée', shop: 'Kicks Store', price: 3990, stock: 22, sizes: clothing, category: 'vetements', image: photo('1598033129183-c4f50c736f10'), description: 'La chemise blanche classique, coupe ajustée, à porter avec ou sans cravate.', reviews: [] },
  { id: 44, name: 'Jogging Rose Poudré', shop: 'Kicks Store', price: 3490, stock: 17, sizes: clothing, category: 'vetements', image: photo('1594633312681-425c7b97ccd1'), description: 'Un pantalon de jogging fluide, resserré aux chevilles.', reviews: [] },
  { id: 45, name: 'Veste Utilitaire Kaki', shop: 'Kicks Store', price: 8990, stock: 8, sizes: clothing, category: 'vetements', image: photo('1544022613-e87ca75a784a'), description: 'Une veste ample à poches, en toile kaki, pour la mi-saison.', reviews: [] },
  { id: 46, name: 'Derbies en Daim Vert', shop: 'Kicks Store', price: 9900, stock: 6, sizes: ['40', '41', '42', '43', '44'], category: 'vetements', image: photo('1560343090-f0409e92791a'), description: 'Des derbies en daim vert sauge, perforations façon richelieu.', reviews: [] },
  { id: 47, name: 'Fauteuil Jaune Moutarde', shop: 'Lumina Home', price: 24900, stock: 4, category: 'maison', image: photo('1586023492125-27b2c045efd7'), description: 'Un fauteuil compact et confortable qui réchauffe un salon.', reviews: [] },
  { id: 48, name: 'Canapé Terracotta', shop: 'Lumina Home', price: 59900, compareAt: 69900, stock: 3, category: 'maison', image: photo('1567016432779-094069958ea5'), description: 'Un canapé trois places couleur terracotta, aux lignes rondes.', reviews: [] },
  { id: 49, name: 'Chaise Noire Scandinave', shop: 'Lumina Home', price: 7900, stock: 20, category: 'maison', image: photo('1592078615290-033ee584e267'), description: 'Une chaise d’assise moulée sur pieds en bois clair.', reviews: [] },
  { id: 50, name: 'Chaise Coque Blanche', shop: 'Lumina Home', price: 6900, stock: 18, category: 'maison', image: photo('1517705008128-361805f42e86'), description: 'Une chaise à coque blanche, sur pieds en bois et métal.', reviews: [] },
  { id: 51, name: 'Oreiller Moelleux', shop: 'Lumina Home', price: 2990, stock: 35, category: 'maison', image: photo('1584100936595-c0654b55a2e2'), description: 'Un oreiller moelleux au garnissage gonflant, pour un sommeil confortable.', reviews: [] },
];

// AVIS D'EXEMPLE : générés pour la démonstration et affichés comme tels (« Exemple »).
// Ils ne sont jamais envoyés à Google. Remplacez-les par de vrais avis clients vérifiés.
const AUTHORS = ['Camille', 'Hugo', 'Inès', 'Lucas', 'Sarah', 'Nathan', 'Léa', 'Yanis', 'Chloé', 'Adam', 'Manon', 'Rayan', 'Jade', 'Louis', 'Emma'];
const COMMENTS = {
  audio: ['Très bon son pour le prix.', 'Confortable même après plusieurs heures.', 'Bonne autonomie, je recharge rarement.', 'Les basses sont un peu fortes à mon goût.', 'Connexion Bluetooth rapide et stable.'],
  photo: ['Rendu des photos très net.', 'Solide et bien fini.', 'Un peu lourd pour la randonnée.', 'Parfait pour débuter.', 'Livré bien protégé.'],
  accessoires: ['Encore plus joli en vrai.', 'Finitions soignées.', 'Idéal pour offrir.', 'Un peu plus petit que je pensais.', 'Je le porte tous les jours.'],
  vetements: ['Taille normalement, j’ai pris ma taille habituelle.', 'Tissu agréable et épais.', 'La couleur est fidèle aux photos.', 'Un peu long pour moi, mais très joli.', 'Bonne tenue après plusieurs lavages.'],
  maison: ['Très joli dans mon salon.', 'Montage facile.', 'Bonne qualité pour le prix.', 'La couleur est un peu plus foncée qu’en photo.', 'Livraison rapide et soignée.'],
};
const RATINGS = [5, 4, 5, 3, 5, 4];

function demoReviews(product) {
  const pool = COMMENTS[product.category];
  const count = 1 + (product.id % 3);
  return Array.from({ length: count }, (_, i) => ({
    id: `demo-${product.id}-${i}`,
    author: AUTHORS[(product.id * 3 + i * 7) % AUTHORS.length],
    comment: pool[(product.id + i * 2) % pool.length],
    rating: RATINGS[(product.id + i) % RATINGS.length],
    demo: true,
  }));
}

// Chaque produit a une image principale ; les vêtements photographiés en série ont aussi `images`.
export const PRODUCTS = CATALOG.map((p) => ({
  ...p,
  ...(p.images && { image: p.images[0].src }),
  reviews: [...p.reviews.map((r) => ({ ...r, demo: true })), ...demoReviews(p)],
}));
