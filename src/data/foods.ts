import type { Food } from '../core/types.ts';

/**
 * Common foods, usable without internet. Values for 100 g or 100 ml, rounded averages from public
 * nutrition tables; the label of a real product is always more exact.
 * name | kcal | protein | carbs | fat | portions as name=grams | other words. "ml" marks drinks.
 */
const LIST = `
Ou fiert | 155 | 12.6 | 1.1 | 10.6 | bucată=50 | ouă
Ou prăjit | 196 | 13.6 | 0.8 | 14.8 | bucată=46 | ouă ochi
Albuș de ou | 52 | 10.9 | 0.7 | 0.2 | bucată=33 | ouă
Omletă | 154 | 10.6 | 0.6 | 11.7 | porție=120 | ouă jumări
Lapte 1,5% | 47 | 3.4 | 4.8 | 1.5 | pahar=250 | ml
Lapte 3,5% | 64 | 3.3 | 4.7 | 3.6 | pahar=250 | ml integral
Lapte bătut | 44 | 3.3 | 4 | 1.5 | pahar=250 | ml
Chefir | 52 | 3.4 | 4 | 2.5 | pahar=250 | ml kefir
Iaurt simplu 3% | 61 | 3.5 | 4.7 | 3 | pahar=140 |
Iaurt grecesc 10% | 124 | 5.5 | 4 | 10 | pahar=150 |
Iaurt grecesc 0% | 57 | 10 | 3.8 | 0.3 | pahar=150 |
Skyr | 63 | 11 | 4 | 0.2 | pahar=150 |
Smântână 20% | 206 | 2.8 | 3.4 | 20 | lingură=20 |
Brânză de vaci | 98 | 12.5 | 3 | 4 | porție=100 | cottage
Telemea | 264 | 17 | 1.5 | 21 | felie=40 | brânză
Cașcaval | 355 | 25 | 1 | 28 | felie=25 | brânză
Mozzarella | 280 | 22 | 2.2 | 20 | bilă=125 | brânză
Feta | 264 | 14 | 4 | 21 | porție=50 | brânză
Parmezan | 402 | 36 | 3.2 | 28 | lingură=8 | brânză
Brânză topită | 260 | 11 | 6 | 21 | triunghi=17 |
Unt | 717 | 0.9 | 0.1 | 81 | linguriță=5, lingură=14 |
Piept de pui la grătar | 165 | 31 | 0 | 3.6 | bucată=150 | carne
Pulpă de pui la cuptor | 209 | 26 | 0 | 10.9 | bucată=120 | carne
Aripioare de pui | 254 | 24 | 0 | 17 | bucată=35 | carne
Șnițel de pui | 260 | 19 | 14 | 14 | bucată=150 | carne pane
Piept de curcan | 135 | 30 | 0 | 1 | bucată=150 | carne
Ceafă de porc | 291 | 24 | 0 | 21 | bucată=180 | carne grătar
Cotlet de porc | 231 | 26 | 0 | 14 | bucată=170 | carne grătar
Mușchiuleț de porc | 143 | 26 | 0 | 3.5 | bucată=150 | carne file
Vită slabă gătită | 217 | 26 | 0 | 12 | porție=150 | carne vacă
Friptură de vită | 271 | 25 | 0 | 19 | bucată=200 | carne steak
Carne tocată de vită | 250 | 26 | 0 | 15 | porție=125 | burger
Carne tocată amestec | 263 | 22 | 0 | 19 | porție=125 | porc vită
Miel la cuptor | 258 | 25 | 0 | 17 | porție=150 | carne
Ficat de pui | 167 | 25 | 1 | 6.5 | porție=120 |
Mici | 245 | 15 | 1.5 | 20 | bucată=60 | mititei
Șuncă presată | 120 | 18 | 2 | 4.5 | felie=20 | jambon
Prosciutto | 230 | 27 | 0.3 | 13.5 | felie=15 | jambon crud
Salam de vară | 390 | 20 | 1.5 | 34 | felie=8 |
Cârnați | 300 | 16 | 2 | 25 | bucată=100 |
Crenvurști | 260 | 12 | 3 | 22 | bucată=50 | parizer hot dog
Bacon prăjit | 541 | 37 | 1.4 | 42 | felie=8 | șuncă
Somon la cuptor | 206 | 22 | 0 | 12.4 | bucată=150 | pește
Ton în suc propriu | 116 | 26 | 0 | 0.8 | conservă=120 | pește
Ton în ulei scurs | 198 | 29 | 0 | 8.2 | conservă=120 | pește
Macrou afumat | 305 | 19 | 0 | 25 | bucată=100 | pește
Păstrăv | 168 | 24 | 0 | 7.4 | bucată=180 | pește
Cod | 105 | 23 | 0 | 0.9 | bucată=150 | pește alb
Creveți | 99 | 24 | 0.2 | 0.3 | porție=100 |
Tofu | 120 | 13 | 2 | 7 | porție=100 | soia
Orez alb fiert | 130 | 2.7 | 28.2 | 0.3 | porție=180, lingură=20 |
Orez brun fiert | 123 | 2.7 | 25.6 | 1 | porție=180 |
Paste fierte | 158 | 5.8 | 30.9 | 0.9 | porție=200 | spaghete macaroane
Paste integrale fierte | 149 | 6 | 30 | 1.7 | porție=200 |
Cartofi fierți | 87 | 1.9 | 20 | 0.1 | bucată=130 |
Cartofi la cuptor | 130 | 2.4 | 24 | 3 | porție=200 |
Cartofi prăjiți | 312 | 3.4 | 41 | 15 | porție=150 |
Piure de cartofi | 106 | 2 | 16 | 4 | porție=200 |
Cartof dulce copt | 90 | 2 | 20.7 | 0.2 | bucată=150 | batat
Mămăligă | 85 | 1.9 | 18 | 0.5 | porție=250 |
Quinoa fiartă | 120 | 4.4 | 21.3 | 1.9 | porție=180 |
Hrișcă fiartă | 92 | 3.4 | 20 | 0.6 | porție=180 |
Bulgur fiert | 83 | 3.1 | 18.6 | 0.2 | porție=180 |
Cuscus fiert | 112 | 3.8 | 23.2 | 0.2 | porție=180 |
Fulgi de ovăz | 372 | 13.5 | 58.7 | 7 | porție=50, lingură=10 | terci
Granola | 450 | 10 | 62 | 17 | porție=50 | musli cereale
Fulgi de porumb | 378 | 7 | 84 | 0.9 | porție=30 | cereale
Pâine albă | 265 | 9 | 49 | 3.2 | felie=30 |
Pâine integrală | 247 | 12 | 41 | 3.4 | felie=35 |
Pâine de secară | 259 | 8.5 | 48 | 3.3 | felie=35 | neagră
Pâine prăjită | 313 | 10.5 | 58 | 4 | felie=25 | toast
Chiflă | 280 | 9 | 52 | 3.5 | bucată=60 |
Lipie | 290 | 8.5 | 50 | 6 | bucată=60 | tortilla wrap
Covrig | 300 | 9.5 | 58 | 3.5 | bucată=90 |
Croissant | 406 | 8.2 | 45.8 | 21 | bucată=60 |
Biscuiți simpli | 450 | 7 | 74 | 14 | bucată=8 |
Rondele de orez | 387 | 8 | 81 | 2.8 | bucată=9 | expandat
Fasole boabe fiartă | 127 | 8.7 | 22.8 | 0.5 | porție=180 |
Linte fiartă | 116 | 9 | 20 | 0.4 | porție=180 |
Năut fiert | 164 | 8.9 | 27.4 | 2.6 | porție=150 |
Mazăre | 84 | 5.4 | 15.6 | 0.2 | porție=150 |
Humus | 237 | 7.8 | 15 | 17 | lingură=20 | hummus năut
Porumb fiert | 96 | 3.4 | 21 | 1.5 | știulete=100 |
Roșii | 18 | 0.9 | 3.9 | 0.2 | bucată=120 | tomate
Castraveți | 15 | 0.7 | 3.6 | 0.1 | bucată=150 |
Ardei gras | 31 | 1 | 6 | 0.3 | bucată=150 |
Morcovi | 41 | 0.9 | 9.6 | 0.2 | bucată=70 |
Broccoli | 35 | 2.4 | 7.2 | 0.4 | porție=150 |
Conopidă | 25 | 1.9 | 5 | 0.3 | porție=150 |
Spanac | 23 | 2.9 | 3.6 | 0.4 | porție=100 |
Salată verde | 15 | 1.4 | 2.9 | 0.2 | porție=60 |
Varză | 25 | 1.3 | 5.8 | 0.1 | porție=100 |
Varză murată | 19 | 0.9 | 4.3 | 0.1 | porție=100 |
Dovlecel | 17 | 1.2 | 3.1 | 0.3 | bucată=200 | zucchini
Vinete coapte | 35 | 0.8 | 8.7 | 0.2 | porție=150 |
Ceapă | 40 | 1.1 | 9.3 | 0.1 | bucată=80 |
Usturoi | 149 | 6.4 | 33 | 0.5 | cățel=4 |
Ciuperci | 22 | 3.1 | 3.3 | 0.3 | porție=100 | champignon
Fasole verde | 35 | 1.9 | 7.9 | 0.3 | porție=150 |
Sfeclă roșie | 43 | 1.6 | 9.6 | 0.2 | bucată=100 |
Avocado | 160 | 2 | 8.5 | 14.7 | jumătate=70, bucată=140 |
Măsline | 145 | 1 | 3.8 | 15.3 | bucată=4 |
Măr | 52 | 0.3 | 13.8 | 0.2 | bucată=180 | mere fructe
Banană | 89 | 1.1 | 22.8 | 0.3 | bucată=120 | fructe
Portocală | 47 | 0.9 | 11.8 | 0.1 | bucată=150 | fructe
Mandarină | 53 | 0.8 | 13.3 | 0.3 | bucată=75 | clementină fructe
Pară | 57 | 0.4 | 15.2 | 0.1 | bucată=170 | pere fructe
Struguri | 69 | 0.7 | 18.1 | 0.2 | porție=150 | fructe
Căpșuni | 32 | 0.7 | 7.7 | 0.3 | porție=150 | fructe
Afine | 57 | 0.7 | 14.5 | 0.3 | porție=100 | fructe
Zmeură | 52 | 1.2 | 11.9 | 0.7 | porție=100 | fructe
Cireșe | 63 | 1.1 | 16 | 0.2 | porție=150 | fructe
Piersică | 39 | 0.9 | 9.5 | 0.3 | bucată=150 | nectarină fructe
Prune | 46 | 0.7 | 11.4 | 0.3 | bucată=60 | fructe
Pepene roșu | 30 | 0.6 | 7.6 | 0.2 | felie=280 | lubeniță harbuz fructe
Pepene galben | 34 | 0.8 | 8.2 | 0.2 | felie=160 | zămos fructe
Kiwi | 61 | 1.1 | 14.7 | 0.5 | bucată=75 | fructe
Ananas | 50 | 0.5 | 13.1 | 0.1 | felie=85 | fructe
Mango | 60 | 0.8 | 15 | 0.4 | bucată=200 | fructe
Rodie | 83 | 1.7 | 18.7 | 1.2 | jumătate=90 | fructe
Stafide | 299 | 3.1 | 79 | 0.5 | lingură=10 | fructe uscate
Curmale | 282 | 2.5 | 75 | 0.4 | bucată=8 | fructe uscate
Migdale | 579 | 21 | 21.6 | 49.9 | mână=30 | nuci
Nuci | 654 | 15.2 | 13.7 | 65.2 | mână=30 |
Caju | 553 | 18.2 | 30.2 | 43.9 | mână=30 | nuci
Arahide | 567 | 25.8 | 16.1 | 49.2 | mână=30 | alune
Alune de pădure | 628 | 15 | 16.7 | 60.8 | mână=30 | nuci
Unt de arahide | 588 | 25 | 20 | 50 | lingură=16 |
Semințe de floarea-soarelui | 584 | 20.8 | 20 | 51.5 | mână=30 |
Semințe de chia | 486 | 16.5 | 42 | 30.7 | lingură=12 |
Semințe de in | 534 | 18.3 | 28.9 | 42.2 | lingură=10 |
Ulei de măsline | 884 | 0 | 0 | 100 | linguriță=5, lingură=14 |
Ulei de floarea-soarelui | 884 | 0 | 0 | 100 | linguriță=5, lingură=14 |
Maioneză | 680 | 1 | 1.5 | 75 | lingură=15 | sos
Ketchup | 101 | 1.2 | 24 | 0.1 | lingură=17 | sos
Muștar | 80 | 4.5 | 6 | 4 | linguriță=6 | sos
Zahăr | 387 | 0 | 100 | 0 | linguriță=4 |
Miere | 304 | 0.3 | 82.4 | 0 | linguriță=7, lingură=21 |
Gem | 250 | 0.4 | 61 | 0.1 | lingură=20 | dulceață
Ciocolată neagră 70% | 579 | 7.8 | 45 | 42 | pătrățel=10 | dulce
Ciocolată cu lapte | 535 | 7.6 | 59 | 30 | pătrățel=6 | dulce
Cremă de ciocolată cu alune | 539 | 6.3 | 57.5 | 30.9 | lingură=15 | dulce
Înghețată de vanilie | 207 | 3.5 | 23.6 | 11 | cupă=65 | dulce
Clătite | 227 | 6.4 | 28 | 9.7 | bucată=60 | dulce
Gogoașă | 400 | 6 | 47 | 21 | bucată=60 | dulce
Cozonac | 340 | 8 | 52 | 11 | felie=70 | dulce
Chipsuri | 536 | 7 | 53 | 34.6 | pungă mică=40 |
Popcorn | 387 | 13 | 78 | 4.5 | porție=30 | floricele
Ciorbă de burtă | 75 | 4.5 | 2.5 | 5.2 | porție=350 | supă
Ciorbă de legume | 35 | 1.2 | 5 | 1.2 | porție=350 | supă
Ciorbă de perișoare | 55 | 3.5 | 3.5 | 3 | porție=350 | supă
Supă de pui cu tăieței | 40 | 2.8 | 4 | 1.4 | porție=350 | zeamă
Borș | 45 | 1.6 | 5.5 | 1.8 | porție=350 | supă
Sarmale | 150 | 6.5 | 8 | 10 | bucată=70 |
Tocăniță de pui | 110 | 11 | 5 | 5 | porție=300 | tocană
Tocăniță de vită | 125 | 11 | 6 | 6.5 | porție=300 | tocană gulaș
Pilaf cu pui | 145 | 8.5 | 18 | 4 | porție=300 | orez
Musaca | 145 | 7.5 | 9 | 9 | porție=300 |
Chiftele | 240 | 15 | 9 | 16 | bucată=45 |
Ardei umpluți | 105 | 5.5 | 7 | 6 | bucată=180 |
Paste bolognese | 140 | 7 | 17 | 4.7 | porție=350 | spaghete
Paste carbonara | 200 | 8.5 | 22 | 8.5 | porție=350 | spaghete
Lasagna | 150 | 8.5 | 12 | 7.5 | porție=300 |
Plăcintă cu brânză | 290 | 9 | 28 | 16 | bucată=150 |
Plăcintă cu mere | 237 | 2 | 34 | 11 | bucată=130 |
Pizza Margherita | 250 | 11 | 31 | 9 | felie=110 |
Pizza cu salam | 275 | 12 | 30 | 12 | felie=115 | prosciutto
Hamburger | 254 | 13 | 25 | 11.5 | bucată=200 | burger
Shaorma cu pui | 215 | 10.5 | 19 | 11 | bucată=400 | șaormă kebab
Hot dog | 247 | 9 | 23 | 13.5 | bucată=120 |
Sushi | 145 | 5 | 26 | 2 | bucată=30 |
Salată de boeuf | 200 | 5 | 8 | 16.5 | porție=150 |
Salată Caesar cu pui | 135 | 10 | 5 | 8.5 | porție=300 |
Salată de vinete | 180 | 1.2 | 5.5 | 17.5 | lingură=25 |
Zacuscă | 120 | 1.5 | 9 | 9 | lingură=25 |
Pudră proteică | 390 | 78 | 7 | 6 | măsură=30 | whey zer shake
Baton proteic | 350 | 33 | 35 | 11 | bucată=55 |
Creatină | 0 | 0 | 0 | 0 | porție=5 |
Apă | 0 | 0 | 0 | 0 | pahar=250 | ml
Cafea neagră | 2 | 0.1 | 0 | 0 | ceașcă=200 | ml espresso
Cappuccino | 40 | 2.2 | 3.4 | 2 | ceașcă=200 | ml cafea latte
Ceai neîndulcit | 1 | 0 | 0.2 | 0 | cană=250 | ml
Suc de portocale | 45 | 0.7 | 10.4 | 0.2 | pahar=250 | ml
Suc de mere | 46 | 0.1 | 11.3 | 0.1 | pahar=250 | ml
Cola | 42 | 0 | 10.6 | 0 | pahar=250, doză=330 | ml suc
Cola zero | 0.3 | 0 | 0 | 0 | pahar=250, doză=330 | ml suc
Băutură energizantă | 45 | 0 | 11 | 0 | doză=250 | ml
Limonadă | 40 | 0.1 | 10 | 0 | pahar=300 | ml
Lapte de migdale | 24 | 0.5 | 2.5 | 1.1 | pahar=250 | ml vegetal
Lapte de ovăz | 46 | 0.8 | 7 | 1.5 | pahar=250 | ml vegetal
Bere | 43 | 0.5 | 3.6 | 0 | sticlă=500, doză=330 | ml alcool
Bere fără alcool | 25 | 0.4 | 5.5 | 0 | sticlă=500 | ml
Vin roșu | 85 | 0.1 | 2.6 | 0 | pahar=150 | ml alcool
Vin alb | 82 | 0.1 | 2.6 | 0 | pahar=150 | ml alcool
Tărie 40% | 231 | 0 | 0 | 0 | păhărel=40 | ml alcool vodcă whisky țuică rachiu
`;

function read(line: string): Food {
  const [name = '', kcal, protein, carbs, fat, portions = '', words = ''] = line
    .split('|')
    .map((part) => part.trim());
  const drink = /^ml\b/.test(words);
  return {
    id: `list:${name}`,
    name,
    unit: drink ? 'ml' : 'g',
    per100: {
      kcal: Number(kcal),
      protein: Number(protein),
      carbs: Number(carbs),
      fat: Number(fat),
    },
    portions: portions.split(', ').map((portion) => {
      const [label = '', grams] = portion.split('=');
      return { name: label, grams: Number(grams) };
    }),
    source: 'list',
    words: drink ? words.slice(3) : words,
  };
}

export const FOODS: readonly Food[] = LIST.trim().split('\n').map(read);
