'use strict';
/* ===== Catalogue : ce que vend chaque commerce, article par article =====
   nom|prix|repas|forme|fond|encre|dessin|poids|gras|réglages (corps, cap, t = titre court, d = largeur,hauteur,profondeur en cm) */
const CAT = {
super: `Coquillettes|1.05|0|boite|#1f55a5|#fff|coude|500 g|0
Spaghetti|0.95|0|boite|#f4c52c|#8f1a12|pates|500 g|0|d=8,27,4
Riz long grain|1.79|0|boite|#e8622c|#fff|riz|1 kg|0
Farine de blé|0.89|0|sachet|#f3ead6|#2d4f7c|ble|1 kg|0|d=11,18,8
Sucre en morceaux|1.65|0|boite|#d6356b|#fff|sel|1 kg|0|d=18,10,11
Sel de Guérande|2.4|0|boite|#4c97b8|#fff|sel|600 g|0|d=10,16,6
Huile de tournesol|2.35|0|bout|#ffd84a|#b0451a|fleur|1 L|0|corps=#e8c338;cap=#f2b600;dc=#f5b51e
Huile d’olive|7.9|0|vin|#f1ead2|#3d5a1e|feuille|75 cl|0|corps=#5b6b24;cap=#1f2a12
Sauce tomate|1.45|10|bocal|#c8281c|#fff|tomate|400 g|0|corps=#b3271a;cap=#e9e2d2
Moutarde de table|1.2|0|bocal|#f1c21a|#7a1f12|fleur|370 g|0|corps=#d9a21c;cap=#b3221a
Petits pois extra-fins|1.35|18|conserve|#3b8a3a|#fff|pois|400 g|-1|t=Petits pois
Maïs doux|1.1|16|conserve|#1f7a3e|#ffe14a|mais|300 g|-1
Haricots à la tomate|0.99|20|conserve|#2a8fae|#fff|tomate|420 g|0|t=Haricots tomate
Thon au naturel|1.95|22|conserve|#1d4f9a|#fff|poisson|160 g|-1|d=8.5,4.4,8.5
Sardines à l’huile|2.6|22|boite|#e33b2c|#ffe9a8|poisson|115 g|0|d=11,3,7;t=Sardines
Pâté breton|1.99|20|conserve|#1c4f9f|#ffe04a|jambon|180 g|3|d=7.5,5,7.5
Soupe de légumes|1.85|25|brique|#ef8f2f|#fff|tomate|1 L|-2
Café moulu pur arabica|3.6|0|sachet|#5b1c16|#f3d9a4|cafe|250 g|0|d=9,15,6;t=Café moulu
Thé breton|2.9|0|boite|#23614a|#f3ead6|tasse|25 sachets|0|d=14,8,7;t=Thé du matin
Chocolat en poudre|2.75|0|boite|#f5c81d|#5a2a12|tasse|800 g|2|t=Choco poudre
Pétales de blé|2.65|20|boite|#e2452f|#fff|ble|500 g|1|d=19,29,7
Boules au miel|2.95|20|boite|#ffb81c|#5d2a08|miel|375 g|2|d=19,29,7
Céréales au chocolat|3.1|22|boite|#6b2f8f|#ffd54a|choco|400 g|3|d=19,29,7;t=Choco Pépites
Confiture de fraises|2.2|8|bocal|#fff|#c21f36|fraise|370 g|2|corps=#9a1426;cap=#d23b3b
Miel de fleurs|5.9|8|bocal|#fff3cf|#8a4a08|miel|500 g|2|corps=#d98a16;cap=#d6a21c
Pâte à tartiner noisettes|3.4|18|bocal|#fff|#5a2a12|noisette|400 g|4|corps=#4a2210;cap=#fff;t=Pâte à tartiner
Galettes au beurre|2.3|22|boite|#1f3f7a|#ffd96a|biscuit|125 g|3|d=17,7,6
Palets bretons|2.45|22|boite|#c62b2b|#fff3cf|biscuit|125 g|3|d=17,7,6
Crêpes fraîches|2.2|28|barq|#fff|#8a4a1a|crepe|x 6|2
Chips au sel de Guérande|1.95|18|sachet|#2f7fbf|#fff|chips|150 g|3|t=Chips
Cacahuètes grillées|1.7|16|sachet|#e58b1c|#fff|noisette|200 g|3|d=14,18,5
Bonbons acidulés|2.1|10|sachet|#e23f8e|#fff|bonbon|250 g|4|d=15,20,5
Chocolat au lait|1.75|18|boite|#7a3fb0|#fff|choco|100 g|4|d=8,16,1.2
Caramels au beurre salé|3.9|14|sachet|#f3e6c6|#7a3a12|bonbon|200 g|4|d=13,17,5;t=Caramels
Lait demi-écrémé|1.12|12|brique|#2f86d0|#fff|vache|1 L|-1
Beurre demi-sel|2.95|0|boite|#f6e27a|#1f4a8a|beurre|250 g|4|d=11,5,7
Yaourts aux fruits|2.1|16|pot|#fff|#c81e4a|yaourt|x 4|1
Crème fraîche|1.65|0|pot|#e9f3fb|#1f5fa0|lait|20 cl|2|t=Crème
Œufs plein air|2.75|0|boite|#cbb48c|#4a3418|oeuf|x 6|0|d=15,7,10
Camembert|2.35|22|barq|#f6efd8|#8a1f1f|fromage|250 g|3|d=11,3.5,11
Fromage râpé|2.15|10|sachet|#ffcf3f|#7a3a08|gruyere|200 g|3|d=15,19,3
Jambon supérieur|3.2|24|barq|#fff|#b52a3a|jambon|4 tranches|0
Saucisson sec|4.6|26|barq|#7a1f1c|#fff|saucisson|200 g|4|d=22,4,9
Saumon fumé|6.9|28|barq|#14304d|#f6b48a|poisson|4 tranches|0|d=20,2,12
Pizza au fromage|3.9|55|boite|#16713c|#fff|pizza|400 g|3|d=28,28,3
Sandwich jambon-beurre|3.2|42|triangle|#fff|#2a5a34|jambon|180 g|1|corps=#e6cf9c;t=Sandwich
Eau minérale|0.65|4|bout|#4db1e0|#fff|montagne|1,5 L|-2|corps=#a9dcee;cap=#1f6fc0
Eau gazeuse|0.8|4|bout|#1c8a5a|#fff|bulles|1 L|-2|corps=#5fbf95;cap=#0f6b45
Cola breton|1.6|14|bout|#b81d22|#fff|hermine|1,5 L|4|corps=#2a0f08;cap=#b81d22;dc=#fff
Soda orange|1.1|12|canette|#f57a14|#fff|orange|33 cl|4
Cola en canette|1.2|12|canette|#c41a22|#fff|bulles|33 cl|4|t=Cola
Jus d’orange|2.2|14|brique|#f6931d|#fff|orange|1 L|1
Jus de pomme fermier|2.6|14|vin|#f7f0d6|#4d7a1f|pomme|1 L|1|corps=#d9a23a;cap=#4d7a1f
Cidre brut|3.4|10|vin|#f6e6b8|#7a3a12|pomme|75 cl|1|corps=#6e4a14;cap=#d2a02c;alcool=1
Bière bretonne|2.1|10|canette|#123a63|#ffd35a|houblon|50 cl|2|d=6.6,16,6.6;alcool=1
Vin rouge|5.4|8|vin|#f4ecd8|#5a1424|raisin|75 cl|1|corps=#1d2a1a;cap=#5a1424;alcool=1
Shampoing aux algues|3.2|0|flacon|#1f8f8a|#fff|feuille|250 ml|0|corps=#1f8f8a;cap=#fff;t=Shampoing
Gel douche marin|2.4|0|flacon|#2a6fc0|#fff|mer|300 ml|0|corps=#3f8fe0;cap=#e9f3fb;t=Gel douche
Dentifrice|1.9|0|boite|#e9f6fb|#1f6fc0|dent|75 ml|0|d=19,4.5,4
Papier toilette|3.6|0|sachet|#bfe0f0|#1f5f9a|rouleau|x 6|0|d=24,22,18
Lessive liquide|6.8|0|flacon|#7a2fa0|#fff|goutte|2 L|0|corps=#8a3fb5;cap=#ff7a1c;d=15,27,9
Liquide vaisselle|1.75|0|flacon|#8fd034|#1f4a12|citron|500 ml|0|corps=#a9e04a;cap=#fff;t=Vaisselle
Mouchoirs|1.5|0|boite|#f6c6d6|#a02a5a|fleur|x 100|0|d=22,8,11
Croquettes pour chat|4.2|0|sachet|#f08a24|#fff|poisson|1 kg|0|d=18,27,8;t=Croquettes`,
fruits: `Pomme|0.45|10|fruit|#c5251f|#f3c14a|||-2|haut=#d8b23a;bas=#8f1418
Pomme verte|0.45|10|fruit|#8fbf35|#d9ec9a|||-2|haut=#7aa52a
Orange|0.6|10|rond|#f28a16|#c65f08|||-2|grain=1
Clémentine|0.3|7|rond|#f0761a|#c9560a|||-2|grain=1;d=5.6,4.8,5.6
Tomate|0.5|7|fruit|#d6291c|#f2674a|||-2|d=7,6,7
Citron|0.4|2|rond|#f3d92e|#d3b412|||-2|grain=1;d=6,7.5,6
Banane|0.9|16|banane|#f2cd35|#7a5a14|||-1|bas=#e0b51e
Kiwi|0.35|8|rond|#7a5f34|#4a3616|||-2|grain=1;d=5,6,5
Botte de carottes|1.5|10|carotte|#ee7a1c|#b8540c|||-2|cap=#3f8f2a
Poireaux|1.9|6|poireau|#7fae55|#fff|||-2
Pomme de terre|0.35|8|rond|#b98f56|#7a5a30|||0|grain=1;d=8,5.6,6.4
Baguette|1.15|16|long|#c98436|#8a4a16|||0
Pain de campagne|2.6|24|long|#b06a2c|#f0dcb4|||0|d=30,11,14
Chou-fleur|2.4|12|rond|#f3eedb|#cfc49a|||-2|grain=1;d=17,13,17;cap=#5f9a3a
Artichaut|1.6|10|fruit|#6f9a4a|#3f6a2a|||-2|grain=1;d=11,11,11
Fraises de Plougastel|4.9|18|barq|#fff|#c21f36|fraise|250 g|-2`,
mode: `Pull rouge|35|0|pile|#b3202a|#fff|uni
T-shirt marine|15|0|pile|#1d2f55|#fff|raye
Jean bleu|45|0|pile|#2c4a78|#d9a03a|jean|||d=30,6,24
Jean noir|45|0|pile|#1b1c20|#777|jean|||d=30,6,24
Chemise blanche|32|0|pile|#f4f3ee|#c9d4e6|raye
Pull écru|39|0|pile|#e6dcc4|#fff|uni
Sweat vert|38|0|pile|#2f6147|#e8d9a0|logo
Chemise à carreaux|34|0|cintre|#a8342c|#22304f|carreau
Veste en jean|59|0|cintre|#4a6f9e|#e9c27a|jean
Robe fleurie|49|0|cintre|#28304f|#e98fa0|fleuri|||d=46,95,3.5
Manteau camel|99|0|cintre|#b98a55|#5a3a1c|zip|||d=48,100,5
Doudoune noire|89|0|cintre|#20242a|#8a9099|zip|||d=50,72,7
Marinière|29|0|cintre|#f5f4ef|#1c2f5c|raye
Parka kaki|95|0|cintre|#5a6240|#c9b27a|zip|||d=48,88,5
Écharpe|19|0|pile|#c8632a|#fff|carreau|||d=22,6,22
Bonnet marin|15|0|pile|#1c3357|#fff|uni|||d=20,9,20
Gants en laine|12|0|pile|#6a3b4a|#fff|uni|||d=14,4,20
Casquette|18|0|pile|#23282c|#ffcf3f|logo|||d=19,10,24`,
friperie: `Veste vintage|18|0|cintre|#8f4a22|#f0d9a0|zip
Chemise hawaïenne|12|0|cintre|#0f7f8a|#ffd24a|fleuri
Robe des années 70|16|0|cintre|#c8641e|#fff2d0|fleuri|||d=46,95,3.5
Jean usé|14|0|pile|#6d8fb8|#d9a03a|jean
Pull jacquard|13|0|pile|#7a1f2e|#f4ead0|carreau
Survêtement|15|0|cintre|#2a3f8f|#fff|zip
Trench beige|29|0|cintre|#cdb486|#5a4326|zip|||d=48,100,5
Foulard des années 70|6|0|pile|#d98a1f|#7a1f5a|fleuri|||d=20,4,20
Santiags|32|0|chauss|#7a4420|#e6c9a0|uni|||d=28,24,24
Vinyle d’occasion|5|0|livre|#e3b34a|#3a1a4a|note||0|d=31,31,1;sous=33 tours`,
sport: `Maillot rouge et blanc|60|0|cintre|#d21f2c|#fff|logo
Short de course|25|0|pile|#16181c|#e8452c|uni
Legging|35|0|pile|#2b2350|#fff|uni
Veste de pluie|75|0|cintre|#f2b91c|#23282c|zip
Survêtement|55|0|cintre|#1d3f8f|#fff|zip
Baskets de course|85|0|chauss|#e8452c|#fff|uni|||cap=#fff
Baskets blanches|65|0|chauss|#f4f4f0|#9aa0a4|uni|||cap=#d9dcd9
Chaussures de foot|59|0|chauss|#17181c|#e6ff3a|uni|||cap=#e6ff3a
Ballon|20|0|rond|#f4f4f2|#111||||grain=1;d=22,22,22
Gourde|12|0|flacon|#2a8f8a|#fff|goutte|75 cl||cap=#111;corps=#2a8f8a
Barres de céréales|4|18|boite|#f0a21c|#5a2a08|ble|x 6|1|d=16,12,4
Boisson de l’effort|2.4|10|bout|#38b0e8|#fff|goutte|50 cl|2|corps=#7ad0f0;cap=#e8452c;d=7,22,7`,
chaussures: `Baskets blanches|65|0|chauss|#f4f4f0|#9aa0a4|uni|||cap=#e3e5e2
Baskets noires|69|0|chauss|#17181c|#fff|uni|||cap=#f0f0ee
Bottes de pluie jaunes|39|0|chauss|#f2bd1a|#8a6a10|uni|||cap=#e6ddc0;d=28,26,24
Bottines en cuir|95|0|chauss|#5a2f1a|#2a140a|uni|||cap=#1a1210;d=27,17,24
Mocassins|75|0|chauss|#7a3f22|#3a1a0c|uni|||cap=#2a1a12;d=27,9,23
Escarpins rouges|59|0|chauss|#b0141f|#5a080e|uni|||cap=#1a1012;d=24,11,20
Baskets rouges|72|0|chauss|#c8242c|#fff|uni|||cap=#fff
Chaussons chauds|22|0|chauss|#8a93a8|#fff|carreau|||cap=#c9b48a
Cirage|5|0|conserve|#1a1a1a|#e8c14a|fleur|||d=7,2.5,7
Lacets|4|0|boite|#fff|#222|note|||d=6,14,1`,
enfants: `Petite marinière|24|0|cintre|#f5f4ef|#1c2f5c|raye|||d=30,42,3
Salopette|32|0|cintre|#4a78b0|#ffd23e|jean|||d=28,60,3
Ciré jaune enfant|39|0|cintre|#f6c21c|#1c3357|zip|||d=32,52,4
Pyjama étoiles|22|0|pile|#33407a|#ffe27a|fleuri|||d=22,6,20
Body|12|0|pile|#f3c9d2|#fff|raye|||d=18,5,18
Pull dinosaure|26|0|pile|#4f9a5a|#fff|logo|||d=24,6,22
Bottines enfant|35|0|chauss|#c8462c|#fff|uni|||d=17,10,18
Livre d’images|11|0|livre|#4fb0d8|#fff|bateau||0|d=22,22,1.4;sous=Dès 3 ans
Doudou phoque|18|0|rond|#aeb9c2|#fff||||grain=1;d=18,15,24
Jeu de cubes|19|0|boite|#ffcf3f|#c8281e|bonbon|||d=22,18,10`,
cuir: `Sac à main en cuir|89|0|pile|#8a4a22|#e0b070|uni|||d=30,22,12
Sac noir|95|0|pile|#1a1a1d|#c9a050|uni|||d=28,21,11
Cartable|110|0|pile|#6a3418|#d9a860|uni|||d=36,27,11
Valise|129|0|boite|#2f4a5a|#fff|raye|||d=40,56,22
Portefeuille|35|0|boite|#5a2a16|#e0b070|triskell|||d=11,9,2
Ceinture|29|0|boite|#3a1f12|#d9a860|triskell|||d=10,5,10
Porte-clés hermine|9|0|boite|#f3efe6|#222|hermine|||d=6,9,1.5
Blouson en cuir|189|0|cintre|#2a1a14|#8a8a8a|zip|||d=50,66,6`,
mariage: `Robe de mariée|690|0|cintre|#faf7f2|#e6dccb|fleuri|||d=52,120,8
Costume bleu nuit|290|0|cintre|#18243f|#c9d2e6|zip|||d=48,95,6
Costume gris|260|0|cintre|#6a7078|#fff|zip|||d=48,95,6
Voile de cérémonie|49|0|pile|#fdfcf9|#e6e0d6|uni|||d=26,6,24
Nœud papillon|19|0|boite|#1a1a1f|#fff|fleur|||d=13,6,5
Escarpins ivoire|79|0|chauss|#f1e9d9|#c9b68e|uni|||cap=#d9ceb8;d=24,11,20
Boîte à alliances|25|0|boite|#6a1a2c|#e8c97a|fleur|||d=7,5,7`,
lingerie: `Chaussettes chaudes|9|0|pile|#b0453a|#fff|raye|||d=16,5,18
Pyjama en coton|29|0|pile|#a9c0d8|#fff|carreau
Collants|12|0|boite|#2a2230|#f1cdd3|fleur|||d=14,20,2
Robe de chambre|45|0|cintre|#d8a7b2|#fff|uni|||d=48,105,6
Chemise de nuit|34|0|cintre|#f0e6ea|#c97a90|fleuri|||d=42,85,4
Maillot de bain|32|0|pile|#1f6f8f|#fff|raye|||d=18,4,18
Chaussons|18|0|chauss|#e3b7c0|#fff|uni|||cap=#f4eee6
Bouillotte|15|0|pile|#8a6a9a|#fff|carreau|||d=20,7,26`,
livres: `Roman policier brestois|9|0|livre|#14202c|#ffcf3f|phare||0|t=Meurtre rue de Siam;d=11,18,2.4;sous=Roman policier
Beau livre sur la rade|32|0|livre|#1f6f96|#fff|bateau||0|t=La rade de Brest;d=25,29,2.6;sous=Photographies
BD de marins|16|0|livre|#e8a21c|#1a2a4a|mer||0|t=Cap sur Ouessant;d=22,30,1.2;sous=Bande dessinée
Contes de Bretagne|14|0|livre|#2f5a3a|#f3e2a0|triskell||0|sous=Contes
Cuisine bretonne|22|0|livre|#f4ecd8|#a02a1a|crepe||0|d=20,26,2;sous=Recettes
Guide des oiseaux|19|0|livre|#bfe0ea|#1c3a52|feuille||0|t=Oiseaux du littoral;sous=Nature
Roman d’amour|8|0|livre|#d85a7a|#fff|fleur||0|t=Un été à Molène;d=11,18,2;sous=Roman
Science-fiction|10|0|livre|#1a1440|#58e0c0|montagne||0|t=Brest 2099;d=11,18,3;sous=Science-fiction
Histoire de Brest|25|0|livre|#7a2028|#f0d9a0|phare||0|d=17,24,3;sous=Histoire
Annales du bac|12|0|livre|#f2f2ee|#c8202f|ble||0|t=Annales du bac;d=17,24,2;sous=Toutes matières
Carnet|6|0|livre|#33404a|#e8d9b0|hermine||0|d=14,21,1.4;sous=Papeterie
Manga|7|0|livre|#fff|#111|visage||0|t=Ninja Zef;d=11.5,17.5,1.8;sous=Tome 12
Stylo plume|18|0|boite|#1c2f5c|#fff|feuille|||d=17,4,3
Le Télégramme du jour|1.5|0|livre|#f6f4ee|#1a4f9a|phare||0|t=Le journal du jour;d=29,38,.6;sous=Édition de Brest`,
jeux: `Jeu vidéo d’occasion|25|0|livre|#0f2f7a|#fff|manette||0|t=Course en rade;d=13.5,17,1.4;sous=Occasion
Jeu vidéo neuf|59|0|livre|#1a1a1f|#e8452c|visage||0|t=Zef Fighter 4;d=13.5,17,1.4;sous=Nouveau
Jeu de foot|49|0|livre|#1c7a3a|#fff|bulles||0|t=Ligue 27;d=13.5,17,1.4;sous=Sport
Console portable|299|0|boite|#d3202c|#fff|manette|||d=30,20,10
Manette|59|0|boite|#f2f4f5|#1c4fa0|manette|||d=18,17,7
Paquet de cartes à collectionner|5|0|sachet|#ffce2a|#2a3f9a|fleur||0|d=7,12,1;t=Cartes
Jeu de société|29|0|boite|#2f6f5a|#ffe27a|bateau|||t=Les Naufrageurs;d=30,30,7
Jeu de cartes|9|0|boite|#b0202c|#fff|fleur|||d=9,12,3
Puzzle phare|15|0|boite|#4f9fc8|#fff|phare|||d=26,18,6;t=Puzzle 1000
Manga|7|0|livre|#fff|#111|visage||0|t=Ninja Zef;d=11.5,17.5,1.8;sous=Tome 12
Figurine|24|0|boite|#3a2a5a|#ffce2a|visage|||d=14,19,10
Dés|4|0|boite|#111|#e3b53c|hermine|||d=6,6,4`,
musique: `Vinyle de rock brestois|22|0|livre|#c8281e|#fff|bateau||0|t=Rock en Rade;d=31,31,1;sous=33 tours
Vinyle de jazz|24|0|livre|#1c2f4a|#e8c14a|note||0|t=Blue Recouvrance;d=31,31,1;sous=33 tours
Vinyle bagad|20|0|livre|#1a1a1a|#f2f2ee|hermine||0|t=Bagad an Enez;d=31,31,1;sous=33 tours
Vinyle électro|23|0|livre|#4a1f8a|#58e0c0|bulles||0|t=Nuit au Port;d=31,31,1;sous=33 tours
Vinyle rap|22|0|livre|#e8b41c|#111|visage||0|t=Zone Portuaire;d=31,31,1;sous=33 tours
Médiators|3|0|boite|#2f8a7a|#fff|note|||d=6,9,1
Harmonica|28|0|boite|#b02a2a|#f0d9a0|note|||d=12,4,4
Cordes de guitare|12|0|boite|#f2ead6|#5a2a12|note|||d=12,12,1.4
Casque audio|79|0|boite|#23282c|#fff|note|||d=19,22,9
Ukulélé|49|0|boite|#d99a4a|#3a1a08|note|||d=20,58,8`,
tel: `Coque de téléphone|15|0|boite|#f4f4f2|#e8452c|hermine|||d=9,18,1.6
Chargeur|19|0|boite|#fff|#222|goutte|||d=9,12,5
Écouteurs|29|0|boite|#1a1a1f|#fff|note|||d=9,11,4
Batterie externe|35|0|boite|#2a6fc0|#fff|manette|||d=10,17,3
Zef Mini|149|0|tel|#2a2f36|#fff|ecran|||corps=#2a2f36
Armor S|329|0|tel|#1f4a8a|#fff|ecran|||corps=#1f4a8a
Iroise Pro|699|0|tel|#c9b48a|#fff|ecran|||corps=#c9b48a;d=7.8,16.4,.9
Goulet Ultra|1099|0|tel|#30323a|#fff|ecran|||corps=#30323a;d=8.2,17,.9
Carte mémoire|22|0|boite|#c8281e|#fff|manette|||d=9,12,1
Enceinte|49|0|conserve|#22343a|#58e0c0|note|||d=9,17,9`,
vape: `Kit cigarette électronique|39|0|boite|#1f2a3a|#58e0c0|goutte||0|d=11,16,5;t=Kit vapoteuse
Liquide menthe|6|0|flacon|#2fa08a|#fff|feuille|10 ml||d=3.4,9,3.4;cap=#fff
Liquide fruits rouges|6|0|flacon|#c8283a|#fff|fraise|10 ml||d=3.4,9,3.4;cap=#111
Liquide café|6|0|flacon|#6a3a1c|#fff|cafe|10 ml||d=3.4,9,3.4;cap=#111
Résistances|12|0|boite|#d9dde0|#222|bulles|||d=6,9,2
Briquet tempête|4|0|boite|#c8202f|#fff|bougie|||d=3,8,1.6
Gomme à la nicotine|14|0|boite|#2f86c8|#fff|feuille|||d=11,8,2;t=J’arrête de fumer`,
tabac: `Paquet de cigarettes|12.5|0|boite|#d9d6cf|#222|note|x 20||d=5.6,8.7,2.3;t=Fumer tue
Tabac à rouler|17|0|sachet|#c9c4b4|#222|feuille|30 g||d=9,13,2;t=Fumer tue
Briquet|2|0|boite|#e8a21c|#fff|bougie|||d=2.5,8,1.4
Feuilles à rouler|1.5|0|boite|#2f6f3a|#fff|feuille|||d=8,3,1.6
Ticket à gratter|2|0|boite|#ffd23e|#c8202f|fleur|||d=8,12,.2
Le Télégramme du jour|1.5|0|livre|#f6f4ee|#1a4f9a|phare||0|t=Le journal du jour;d=29,38,.6;sous=Édition de Brest
Magazine|4.9|0|livre|#d8527a|#fff|visage||0|t=Bretagne Mag;d=21,28,.6;sous=Ce mois-ci
Carte postale|1.5|0|livre|#4f9fc8|#fff|phare||0|t=Brest;d=15,10.5,.2;sous=Bons baisers
Bonbons à la menthe|2.2|3|boite|#2fa06a|#fff|feuille||2|d=6,9,2
Cola en canette|2|12|canette|#c41a22|#fff|bulles|33 cl|4|t=Cola`,
pharmacie: `Trousse de soins|12|60|boite|#fff|#c8202f|croix|||d=20,15,8;dc=#c8202f
Pansements|4|25|boite|#f0d9b8|#7a4a22|croix|||d=9,12,3
Vitamines|9|35|flacon|#f49a1c|#fff|orange|60 cp|-1|d=6,11,6;cap=#fff
Sirop pour la toux|7|12|flacon|#7a2f1c|#fff|miel|150 ml|1|d=6,15,6;cap=#fff
Crème pour les mains|6|0|boite|#cfe6ea|#1c5f7a|goutte|||d=14,5,4
Gel douche doux|5|0|flacon|#dff0e6|#1f7a4a|feuille|||cap=#1f7a4a
Dentifrice|3|0|boite|#e9f6fb|#1f6fc0|dent|||d=19,4.5,4
Crème solaire|13|0|flacon|#ffb42a|#fff|fleur|||cap=#fff;d=6,17,4
Masques|5|0|boite|#5fa8d8|#fff|croix|||d=19,9,10;dc=#fff
Brosse à dents|3|0|boite|#2fa8a0|#fff|dent|||d=5,20,2
Tisane du soir|5|0|boite|#4f6f9a|#fff|tasse|||d=13,8,7
Gomme à la nicotine|14|0|boite|#2f86c8|#fff|feuille|||d=11,8,2;t=J’arrête de fumer
Lait pour bébé|16|0|conserve|#f3cbd6|#8a2f5a|lait|800 g||d=12,17,12
Compresses|3|0|boite|#fff|#2f86c8|croix|||d=11,11,4;dc=#2f86c8`,
parfum: `Parfum aux embruns|55|0|boite|#0f3a5a|#dce9f0|mer|50 ml||d=9,13,6
Parfum fleuri|62|0|flacon|#f3d3dc|#8a2f5a|fleur|50 ml||d=8,12,4;corps=#f7dbe2;cap=#d9b25a
Eau de Cologne|38|0|flacon|#d8ecc8|#2f6a3a|citron|100 ml||d=7,15,4;corps=#e3f2cf;cap=#d9b25a
Rouge à lèvres|19|0|boite|#b0142c|#fff|visage|||d=2.6,8,2.6
Vernis|8|0|flacon|#c82f6a|#fff|goutte|||d=3,7,3;corps=#c82f6a;cap=#111
Crème pour les mains|9|0|boite|#f6e6d8|#8a4a2a|fleur|||d=14,5,4
Mascara|16|0|boite|#111|#e8c97a|visage|||d=2.4,13,2.4
Palette de maquillage|34|0|boite|#2a1a2c|#f0b8c8|bonbon|||d=15,10,1.6
Savon de Bretagne|6|0|boite|#cfe3d6|#1f5a4a|mer|||d=9,6,4
Coffret cadeau|45|0|boite|#6a1a3a|#f3d9a0|fleur|||d=22,18,8
Bougie parfumée|22|0|bocal|#fff6e8|#5a3a22|bougie|||cap=#d9b25a;corps=#fff1da`,
optique: `Lunettes de soleil|59|0|boite|#1a1a1f|#f2b91c|visage|||d=16,6,6
Lunettes de vue|89|0|boite|#f0ece4|#1c3c5c|visage|||d=16,6,6
Lunettes rondes|79|0|boite|#7a4a22|#fff|visage|||d=16,6,6
Lunettes de sport|69|0|boite|#c8281e|#fff|visage|||d=16,6,6
Étui et chiffon|6|0|boite|#2f5a7a|#fff|goutte|||d=16,5,6
Spray nettoyant|7|0|flacon|#bfe0f0|#1c5f9a|goutte|||d=4,12,4;cap=#fff
Jumelles|95|0|boite|#2f3a2a|#fff|phare|||d=16,15,8`,
audition: `Bouchons d’oreilles de concert|15|0|boite|#e8712a|#fff|note|||d=9,12,3;t=Bouchons concert
Piles auditives|6|0|boite|#f4f4f2|#1c6fb0|goutte|||d=8,10,1.4
Casque de télévision|69|0|boite|#23282c|#fff|note|||d=20,22,9
Téléphone à grosses touches|49|0|tel|#e9ecec|#222|ecran|||corps=#e9ecec`,
bijoux: `Collier hermine en argent|45|0|boite|#1c2c4a|#e6ecf2|hermine|||d=9,9,3;dc=#e6ecf2;t=Collier hermine
Boucles d’oreilles triskell|25|0|boite|#f2ede2|#7a5a1c|triskell|||d=7,7,3;dc=#b98a2a;t=Boucles triskell
Bague en or|180|0|boite|#6a1426|#f3d27a|triskell|||d=6,5,6;dc=#f3d27a
Montre étanche|79|0|boite|#0f2a38|#e8f0f2|mer|||d=9,8,9
Montre de marin|240|0|boite|#f4f4f0|#1c3357|bateau|||d=9,8,9
Bracelet en argent|39|0|boite|#c9d4dc|#1c2c4a|triskell|||d=10,4,10;dc=#1c2c4a
Gourmette|55|0|boite|#22252a|#e8c97a|fleur|||d=10,4,10`,
deco: `Bougie|12|0|bocal|#fff6e8|#8a5a2a|bougie|||cap=#c9a05a;corps=#fff1da
Coussin rayé|25|0|sachet|#f4f1e8|#1c3f7a|mer||0|d=42,42,14;t= 
Lampe phare|39|0|boite|#fff|#d0282c|phare|||d=16,36,16
Vase|28|0|vin|#2f8a8f|#fff|fleur|||d=14,30,14;corps=#2f8a8f;cap=#2f8a8f
Cadre photo|14|0|livre|#e9dcc4|#5a3a1c|bateau||0|d=22,28,2;t= ;sous= 
Plaid|35|0|pile|#a8543a|#f0dcc0|carreau|||d=34,12,28
Mug « Brest même »|10|0|conserve|#f4f4f0|#c8202f|hermine|||d=8.5,9.5,8.5;t=Brest même
Horloge|32|0|boite|#23343a|#f0e6d0|triskell|||d=28,28,5
Tapis de bain|18|0|pile|#6fa0b0|#fff|raye|||d=30,8,24
Plante en pot|16|0|bouquet|#4f9a45|#2f6f2f|||0|corps=#c8794a;cap=#3f8a3a;d=26,34,26`,
cadeaux: `Petit phare en bois|14|0|boite|#fff|#d0282c|phare|||d=8,20,8
Mug « Brest même »|10|0|conserve|#f4f4f0|#c8202f|hermine|||d=8.5,9.5,8.5;t=Brest même
Aimant pont de Recouvrance|4|0|boite|#4f9fc8|#fff|bateau|||d=8,6,1;t=Brest
Carte postale|1.5|0|livre|#4f9fc8|#fff|phare||0|t=Brest;d=15,10.5,.2;sous=Bons baisers
Bol breton|13|0|pot|#fbf6e6|#1c4f9a|fleur|||d=15,9,15
Ciré miniature|18|0|cintre|#f6c21c|#1c3357|zip|||d=20,30,2.5
Boîte de galettes|11|28|boite|#1f3f7a|#ffd96a|biscuit||3|d=18,7,18
Peluche goéland|17|0|rond|#f2f4f5|#8a9aa5||||grain=1;d=17,17,22
Drapeau breton|9|0|pile|#f4f4f2|#111|raye|||d=22,3,18
Porte-clés triskell|5|0|boite|#1c3357|#fff|triskell|||d=6,9,1
Bougie phare|12|0|bocal|#fff6e8|#8a5a2a|bougie|||cap=#d0282c;corps=#fff1da
Affiche de la rade|15|0|livre|#e8d9b0|#1c4a6a|bateau||0|t=Brest;d=30,42,.6;sous=Affiche`,
vin: `Vin rouge|9|6|vin|#f4ecd8|#5a1424|raisin|75 cl|1|corps=#1d2a1a;cap=#5a1424;alcool=1
Vin blanc|11|6|vin|#f7f3e2|#5a6a1c|raisin|75 cl|1|corps=#b8c070;cap=#c9b24a;alcool=1;dc=#a9b84a
Vin rosé|8|6|vin|#fff|#c8507a|raisin|75 cl|1|corps=#f0a8a0;cap=#f4e6e0;alcool=1;dc=#e88a90
Muscadet|7|6|vin|#e9f0f4|#1c4f7a|mer|75 cl|1|corps=#a8bf7a;cap=#1c4f7a;alcool=1
Crémant|14|6|vin|#1a1a1a|#e8c97a|bulles|75 cl|1|corps=#1f3a1f;cap=#e8c97a;alcool=1;d=9,32,9
Bouteille de cidre|6|10|vin|#f6e6b8|#7a3a12|pomme|75 cl|1|corps=#6e4a14;cap=#d2a02c;alcool=1
Chouchen|13|8|vin|#f0d9a0|#6a3a08|miel|75 cl|2|corps=#c98a1c;cap=#6a3a08;alcool=1
Whisky breton|45|4|boite|#1f2a24|#e8c97a|ble|70 cl||d=9,32,9;alcool=1
Bière artisanale|3.5|10|vin|#e8a21c|#3a1a08|houblon|33 cl|2|corps=#4a2408;cap=#e8a21c;d=6,23,6;alcool=1
Jus de raisin|5|14|vin|#5a1f5a|#fff|raisin|1 L|1|corps=#3a1030;cap=#fff
Tire-bouchon|9|0|boite|#c9d0d2|#5a1424|raisin|||d=8,17,3
Saucisson|6|26|barq|#7a1f1c|#fff|saucisson||4|d=22,4,9`,
epicerie: `Caramels au beurre salé|5|20|sachet|#f3e6c6|#7a3a12|bonbon|200 g|4|d=13,17,5;t=Caramels
Pâté Hénaff|3.5|25|conserve|#1c4f9f|#ffe04a|jambon|154 g|3|d=7.5,5,7.5;t=Pâté
Jus de pomme|3|20|vin|#f7f0d6|#4d7a1f|pomme|1 L|1|corps=#d9a23a;cap=#4d7a1f
Boîte de sardines|4.5|25|boite|#e33b2c|#ffe9a8|poisson|115 g|0|d=11,3,7;t=Sardines
Rillettes de maquereau|4.9|22|bocal|#f4ecd8|#1c5f7a|poisson|90 g|1|corps=#d9b99a;cap=#1c5f7a
Miel de sarrasin|7|10|bocal|#fff3cf|#6a3208|miel|250 g|2|corps=#8a4a10;cap=#d6a21c
Farine de blé noir|3.4|0|sachet|#d9cdb4|#3a2f28|ble|1 kg|0|d=11,18,8
Confiture de fraises|4.2|8|bocal|#fff|#c21f36|fraise|250 g|2|corps=#9a1426;cap=#d23b3b
Algues en salade|4.6|12|bocal|#dff0d8|#1f6a3a|feuille|90 g|-2|corps=#3f7a3a;cap=#1f6a3a
Gâteau breton|8.5|45|boite|#f3cf5a|#5a2a08|crepe|400 g|4|d=20,6,20
Galettes au beurre|3.9|22|boite|#1f3f7a|#ffd96a|biscuit|125 g|3|d=17,7,6
Fleur de sel|5.5|0|bocal|#e9f3f6|#2f6f8f|sel|125 g|0|corps=#fff;cap=#2f6f8f
Thé du matin|5.2|0|boite|#23614a|#f3ead6|tasse|25 sachets|0|d=14,8,7
Soupe de poisson|6.5|30|bocal|#e8642a|#fff|poisson|780 g|0|corps=#b04a1c;cap=#1c3357;d=10,17,10`,
fleurs: `Bouquet de roses|25|0|bouquet|#c81f3a|#ff8fa0|||0|corps=#f4ecd8;cap=#3f7a3a
Bouquet de tulipes|15|0|bouquet|#f2b91c|#ff7a2a|||0|corps=#e6d9b8;cap=#4f9a3a
Bouquet champêtre|18|0|bouquet|#b05fc0|#ffe27a|||0|corps=#d9c39a;cap=#4f8a3a
Hortensia en pot|18|0|bouquet|#5f8fe0|#c9d9ff|||0|corps=#b0623a;cap=#3f8a3a;d=36,38,36
Marguerites|9|0|bouquet|#fdfdf8|#f2c21c|||0|corps=#8ab0a0;cap=#4f9a3a
Rose|3|0|bouquet|#d01f3a|#ff9fb0|||0|corps=#fff;cap=#3f7a3a;d=10,34,10
Bruyère|7|0|bouquet|#c05f9a|#f0c0e0|||0|corps=#8a5a3a;cap=#4a6f3a
Terreau|6|0|sachet|#5a3a22|#fff|feuille|5 L||d=26,36,12
Vase|16|0|vin|#8fb8c0|#fff|fleur|||d=13,26,13;corps=#8fb8c0;cap=#8fb8c0`,
fromage: `Tomme bretonne|7|30|barq|#e8c98a|#5a3a12|fromage|250 g|3|d=14,7,14
Camembert fermier|6|26|barq|#f6efd8|#8a1f1f|fromage|250 g|3|d=11,3.5,11
Fromage aux algues|8|26|barq|#d9e6c0|#2f5a2a|gruyere|200 g|3|d=13,6,13
Comté|9|28|barq|#f0c95a|#5a3208|gruyere|250 g|3|d=16,7,9
Chèvre frais|4.5|18|rond|#fbf9f0|#dcd6c4|||1|grain=1;d=7,5,7
Bleu|7|24|barq|#e3e8e6|#2f4f7a|gruyere|200 g|3|d=12,7,9
Beurre demi-sel|3.5|0|boite|#f6e27a|#1f4a8a|beurre|250 g|4|d=11,6,7
Crème fraîche|3|0|pot|#e9f3fb|#1f5fa0|lait|20 cl|2|t=Crème
Lait entier|1.8|12|brique|#2f86d0|#fff|vache|1 L|0
Confiture de cerises|4.8|8|bocal|#fff|#8a1426|fraise|250 g|2|corps=#6a0f1c;cap=#d23b3b`,
boucherie: `Steak haché|4.5|38|barq|#b0302a|#fff|jambon|250 g|1|d=18,4,13
Rôti de porc|9|45|barq|#e59a8a|#7a1f1c|jambon|600 g|1|d=20,8,12
Saucisses|6|36|long|#a8452c|#6a2010|||3|rond=1;d=15,4,4
Andouille de Guémené|8|30|rond|#4a2f28|#c9a890|||3|grain=1;d=9,9,9
Poulet rôti|9.5|60|rond|#c0762c|#7a3a10|||1|grain=1;d=24,15,17
Pâté Hénaff|3.5|25|conserve|#1c4f9f|#ffe04a|jambon|154 g|3|d=7.5,5,7.5;t=Pâté
Saucisson|6|30|barq|#7a1f1c|#fff|saucisson|200 g|4|d=22,4,9
Jambon à l’os|7|34|barq|#f0b0a8|#8a1f2a|jambon|4 tranches|0|d=18,3,13
Lardons|3|18|barq|#d98a80|#fff|saucisson|200 g|4|d=14,4,10`,
poisson: `Sardines en boîte|4.5|25|boite|#e33b2c|#ffe9a8|poisson|115 g|0|d=11,3,7;t=Sardines
Maquereaux|4.9|25|boite|#1c5f9a|#fff|poisson|169 g|0|d=13,3,8
Thon à l’huile|5.5|26|conserve|#f0c21c|#1c3357|poisson|160 g|1|d=8.5,4.4,8.5
Soupe de poisson|6.5|30|bocal|#e8642a|#fff|poisson|780 g|0|corps=#b04a1c;cap=#1c3357;d=10,17,10
Rillettes de thon|4.5|22|bocal|#f4ecd8|#1c5f7a|poisson|90 g|1|corps=#d9b99a;cap=#1c5f7a
Saumon fumé|12|32|barq|#14304d|#f6b48a|poisson|4 tranches|0|d=20,2,12
Huîtres de la rade|9|24|boite|#b08a5a|#1c3a4a|mer|la douzaine|-1|d=26,9,18
Langoustines|14|30|barq|#f0a080|#8a2a10|fraise|500 g|-1|d=20,6,14
Filet de lieu|8|32|barq|#eef4f6|#1c4f7a|poisson|300 g|-2|d=20,4,12
Crevettes|7|26|barq|#f4b09a|#a83a1c|poisson|250 g|-1|d=16,5,12`,
boulangerie: `Baguette|1.2|15|long|#c98436|#8a4a16|||0
Baguette tradition|1.4|17|long|#b56f28|#f0dcb4|||0|d=52,7,8
Pain de campagne|3.2|26|long|#a8622a|#f0dcb4|||0|d=30,12,15
Pain au blé noir|3.6|26|long|#6a4a30|#c9b090|||-1|d=24,11,14
Croissant|1.2|18|long|#d08a34|#8a4a12|||3|rond=1;d=15,6,8
Pain au chocolat|1.4|20|long|#c87f30|#5a2a10|||3|rond=1;d=12,6,8
Part de kouign-amann|4|40|barq|#e0a04a|#7a3a10|crepe||4|d=13,4,11;t=Kouign-amann
Far breton|3|32|barq|#f0c56a|#5a2a1a|crepe||3|d=11,5,9
Éclair au chocolat|3|26|long|#5a2f18|#d9a86a|||4|rond=1;d=14,4,4.5
Tarte aux fraises|4.5|28|barq|#d8303c|#fff0c0|fraise||2|d=11,4,11
Tarte citron|4.2|28|barq|#f6dc4a|#fff|citron||3|d=11,4,11
Sandwich jambon-beurre|4.8|45|long|#c98436|#8a4a16|||1|d=26,8,8
Sandwich poulet crudités|5.4|46|triangle|#fff|#2a7a34|tomate||0|corps=#e6cf9c;t=Poulet crudités
Chouquettes|2.5|16|sachet|#fff|#a8622a|bonbon|x 10|3|d=14,18,8
Jus d’orange|2.5|14|flacon|#f6931d|#fff|orange|33 cl|1|cap=#fff;corps=#f6a63a`,
chocolat: `Tablette au sel de Guérande|6|25|boite|#2f5f7a|#fff|choco|100 g|3|d=8,17,1.2;t=Chocolat au sel
Tablette noire 70 %|5|22|boite|#1a1210|#e8c97a|choco|100 g|2|d=8,17,1.2
Boîte de chocolats|18|40|boite|#6a1a2c|#f0d9a0|choco|350 g|4|d=24,5,18
Truffes|12|30|boite|#3a1f14|#f0d9a0|noisette|200 g|4|d=13,13,8
Orangettes|9|22|boite|#e8842a|#3a1a0a|orange|150 g|3|d=18,8,4
Caramels|7|20|sachet|#f3e6c6|#7a3a12|bonbon|200 g|4|d=13,18,6
Père Noël en chocolat|8|26|boite|#c8202f|#fff|visage|150 g|4|d=9,19,7;t=Père Noël
Chocolat chaud en poudre|9|0|conserve|#4a2414|#f3d9a4|tasse|250 g|2|d=9,14,9;t=Chocolat chaud
Pâte à tartiner|8|18|bocal|#fff|#5a2a12|noisette|250 g|4|corps=#4a2210;cap=#e8c97a`,

};
const lisCat = s => s.trim().split('\n').map(l => { const a = l.split('|'), o = {}; for (const e of (a[9] || '').split(';')) if (e) { const i = e.indexOf('='); o[e.slice(0, i)] = e.slice(i + 1); } if (o.d) o.d = o.d.split(',').map(v => v / 100); return [a[0], +a[1], +a[2], a[3], a[4], a[5], a[6], a[7] || '', +a[8] || 0, o]; });
CAT.primeur = CAT.fruits + '\n' + ['Jus de pomme fermier', 'Confiture de fraises', 'Miel de fleurs', 'Œufs plein air', 'Soupe de légumes'].map(n => CAT.super.split('\n').find(l => l.startsWith(n + '|'))).join('\n');
const LISTES = {}; const listeDe = t => LISTES[t] ||= lisCat(CAT[t]);
