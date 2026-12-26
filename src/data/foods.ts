import { type Language, languageNow } from '../core/language.ts';
import type { Food } from '../core/types.ts';

/**
 * Common foods, usable without internet. Values for 100 g or 100 ml, rounded averages from public
 * nutrition tables; the label of a real product is always more exact.
 * English name | Romanian name | kcal | protein | carbs | fat | fiber | g or ml |
 * portions as name=grams | other English words | other Romanian words
 */
const LIST = `
Boiled egg | Ou fiert | 155 | 12.6 | 1.1 | 10.6 | 0 | g | bucată=50 |  | ouă
Fried egg | Ou prăjit | 196 | 13.6 | 0.8 | 14.8 | 0 | g | bucată=46 |  | ouă ochi
Egg white | Albuș de ou | 52 | 10.9 | 0.7 | 0.2 | 0 | g | bucată=33 |  | ouă
Omelette | Omletă | 154 | 10.6 | 0.6 | 11.7 | 0 | g | porție=120 | omelet scrambled eggs | ouă jumări
Milk 1.5% | Lapte 1,5% | 47 | 3.4 | 4.8 | 1.5 | 0 | ml | pahar=250 | semi skimmed low fat |
Milk 3.5% | Lapte 3,5% | 64 | 3.3 | 4.7 | 3.6 | 0 | ml | pahar=250 | whole | integral
Buttermilk | Lapte bătut | 44 | 3.3 | 4 | 1.5 | 0 | ml | pahar=250 |  |
Kefir | Chefir | 52 | 3.4 | 4 | 2.5 | 0 | ml | pahar=250 |  | kefir
Plain yogurt 3% | Iaurt simplu 3% | 61 | 3.5 | 4.7 | 3 | 0 | g | pahar=140 | yoghurt natural |
Greek yogurt 10% | Iaurt grecesc 10% | 124 | 5.5 | 4 | 10 | 0 | g | pahar=150 | yoghurt |
Greek yogurt 0% | Iaurt grecesc 0% | 57 | 10 | 3.8 | 0.3 | 0 | g | pahar=150 | yoghurt fat free |
Skyr | Skyr | 63 | 11 | 4 | 0.2 | 0 | g | pahar=150 |  |
Sour cream 20% | Smântână 20% | 206 | 2.8 | 3.4 | 20 | 0 | g | lingură=20 |  |
Cottage cheese | Brânză de vaci | 98 | 12.5 | 3 | 4 | 0 | g | porție=100 | curd | cottage
Telemea cheese | Telemea | 264 | 17 | 1.5 | 21 | 0 | g | felie=40 | white brined | brânză
Yellow cheese | Cașcaval | 355 | 25 | 1 | 28 | 0 | g | felie=25 | cheddar gouda kashkaval | brânză
Mozzarella | Mozzarella | 280 | 22 | 2.2 | 20 | 0 | g | bilă=125 | cheese | brânză
Feta | Feta | 264 | 14 | 4 | 21 | 0 | g | porție=50 | cheese | brânză
Parmesan | Parmezan | 402 | 36 | 3.2 | 28 | 0 | g | lingură=8 | cheese | brânză
Processed cheese | Brânză topită | 260 | 11 | 6 | 21 | 0 | g | triunghi=17 | spread |
Butter | Unt | 717 | 0.9 | 0.1 | 81 | 0 | g | linguriță=5, lingură=14 |  |
Grilled chicken breast | Piept de pui la grătar | 165 | 31 | 0 | 3.6 | 0 | g | bucată=150 | meat | carne
Roast chicken thigh | Pulpă de pui la cuptor | 209 | 26 | 0 | 10.9 | 0 | g | bucată=120 | meat leg | carne
Chicken wings | Aripioare de pui | 254 | 24 | 0 | 17 | 0 | g | bucată=35 | meat | carne
Chicken schnitzel | Șnițel de pui | 260 | 19 | 14 | 14 | 0.8 | g | bucată=150 | meat breaded | carne pane
Turkey breast | Piept de curcan | 135 | 30 | 0 | 1 | 0 | g | bucată=150 | meat | carne
Grilled pork neck | Ceafă de porc | 291 | 24 | 0 | 21 | 0 | g | bucată=180 | meat steak | carne grătar
Pork chop | Cotlet de porc | 231 | 26 | 0 | 14 | 0 | g | bucată=170 | meat | carne grătar
Pork tenderloin | Mușchiuleț de porc | 143 | 26 | 0 | 3.5 | 0 | g | bucată=150 | meat | carne file
Lean beef, cooked | Vită slabă gătită | 217 | 26 | 0 | 12 | 0 | g | porție=150 | meat | carne vacă
Beef steak | Friptură de vită | 271 | 25 | 0 | 19 | 0 | g | bucată=200 | meat | carne steak
Ground beef | Carne tocată de vită | 250 | 26 | 0 | 15 | 0 | g | porție=125 | meat mince minced | burger
Ground pork and beef | Carne tocată amestec | 263 | 22 | 0 | 19 | 0 | g | porție=125 | meat mince minced | porc vită
Roast lamb | Miel la cuptor | 258 | 25 | 0 | 17 | 0 | g | porție=150 | meat | carne
Chicken liver | Ficat de pui | 167 | 25 | 1 | 6.5 | 0 | g | porție=120 |  |
Mici (grilled sausages) | Mici | 245 | 15 | 1.5 | 20 | 0 | g | bucată=60 | meat | mititei
Ham | Șuncă presată | 120 | 18 | 2 | 4.5 | 0 | g | felie=20 |  | jambon
Prosciutto | Prosciutto | 230 | 27 | 0.3 | 13.5 | 0 | g | felie=15 | ham | jambon crud
Salami | Salam de vară | 390 | 20 | 1.5 | 34 | 0 | g | felie=8 |  |
Sausages | Cârnați | 300 | 16 | 2 | 25 | 0 | g | bucată=100 |  |
Frankfurters | Crenvurști | 260 | 12 | 3 | 22 | 0 | g | bucată=50 | hot dog wiener | parizer hot dog
Fried bacon | Bacon prăjit | 541 | 37 | 1.4 | 42 | 0 | g | felie=8 |  | șuncă
Baked salmon | Somon la cuptor | 206 | 22 | 0 | 12.4 | 0 | g | bucată=150 | fish | pește
Tuna in water | Ton în suc propriu | 116 | 26 | 0 | 0.8 | 0 | g | conservă=120 | fish canned | pește
Tuna in oil, drained | Ton în ulei scurs | 198 | 29 | 0 | 8.2 | 0 | g | conservă=120 | fish canned | pește
Smoked mackerel | Macrou afumat | 305 | 19 | 0 | 25 | 0 | g | bucată=100 | fish | pește
Trout | Păstrăv | 168 | 24 | 0 | 7.4 | 0 | g | bucată=180 | fish | pește
Cod | Cod | 105 | 23 | 0 | 0.9 | 0 | g | bucată=150 | white fish | pește alb
Shrimp | Creveți | 99 | 24 | 0.2 | 0.3 | 0 | g | porție=100 | prawns |
Tofu | Tofu | 120 | 13 | 2 | 7 | 1.2 | g | porție=100 | soy | soia
Boiled white rice | Orez alb fiert | 130 | 2.7 | 28.2 | 0.3 | 0.4 | g | porție=180, lingură=20 | cooked |
Boiled brown rice | Orez brun fiert | 123 | 2.7 | 25.6 | 1 | 1.6 | g | porție=180 | cooked |
Cooked pasta | Paste fierte | 158 | 5.8 | 30.9 | 0.9 | 1.8 | g | porție=200 | spaghetti macaroni | spaghete macaroane
Cooked whole wheat pasta | Paste integrale fierte | 149 | 6 | 30 | 1.7 | 3.9 | g | porție=200 | spaghetti wholemeal |
Boiled potatoes | Cartofi fierți | 87 | 1.9 | 20 | 0.1 | 1.8 | g | bucată=130 |  |
Baked potatoes | Cartofi la cuptor | 130 | 2.4 | 24 | 3 | 2.2 | g | porție=200 | roast |
French fries | Cartofi prăjiți | 312 | 3.4 | 41 | 15 | 3.8 | g | porție=150 | chips fried potatoes |
Mashed potatoes | Piure de cartofi | 106 | 2 | 16 | 4 | 1.5 | g | porție=200 |  |
Baked sweet potato | Cartof dulce copt | 90 | 2 | 20.7 | 0.2 | 3.3 | g | bucată=150 |  | batat
Polenta | Mămăligă | 85 | 1.9 | 18 | 0.5 | 1 | g | porție=250 | cornmeal mamaliga |
Cooked quinoa | Quinoa fiartă | 120 | 4.4 | 21.3 | 1.9 | 2.8 | g | porție=180 |  |
Cooked buckwheat | Hrișcă fiartă | 92 | 3.4 | 20 | 0.6 | 2.7 | g | porție=180 |  |
Cooked bulgur | Bulgur fiert | 83 | 3.1 | 18.6 | 0.2 | 4.5 | g | porție=180 |  |
Cooked couscous | Cuscus fiert | 112 | 3.8 | 23.2 | 0.2 | 1.4 | g | porție=180 |  |
Oats | Fulgi de ovăz | 372 | 13.5 | 58.7 | 7 | 10 | g | porție=50, lingură=10 | oatmeal porridge | terci
Granola | Granola | 450 | 10 | 62 | 17 | 7 | g | porție=50 | muesli cereal | musli cereale
Corn flakes | Fulgi de porumb | 378 | 7 | 84 | 0.9 | 3 | g | porție=30 | cereal | cereale
White bread | Pâine albă | 265 | 9 | 49 | 3.2 | 2.7 | g | felie=30 |  |
Whole wheat bread | Pâine integrală | 247 | 12 | 41 | 3.4 | 6.8 | g | felie=35 | wholemeal brown |
Rye bread | Pâine de secară | 259 | 8.5 | 48 | 3.3 | 5.8 | g | felie=35 | black | neagră
Toast | Pâine prăjită | 313 | 10.5 | 58 | 4 | 3.2 | g | felie=25 | bread | toast
Bread roll | Chiflă | 280 | 9 | 52 | 3.5 | 2.6 | g | bucată=60 | bun |
Flatbread | Lipie | 290 | 8.5 | 50 | 6 | 2.7 | g | bucată=60 | tortilla wrap pita | tortilla wrap
Pretzel ring | Covrig | 300 | 9.5 | 58 | 3.5 | 2.4 | g | bucată=90 | covrig bagel |
Croissant | Croissant | 406 | 8.2 | 45.8 | 21 | 2.6 | g | bucată=60 |  |
Plain biscuits | Biscuiți simpli | 450 | 7 | 74 | 14 | 2.2 | g | bucată=8 | cookies |
Rice cakes | Rondele de orez | 387 | 8 | 81 | 2.8 | 4.2 | g | bucată=9 |  | expandat
Cooked beans | Fasole boabe fiartă | 127 | 8.7 | 22.8 | 0.5 | 6.4 | g | porție=180 |  |
Cooked lentils | Linte fiartă | 116 | 9 | 20 | 0.4 | 7.9 | g | porție=180 |  |
Cooked chickpeas | Năut fiert | 164 | 8.9 | 27.4 | 2.6 | 7.6 | g | porție=150 |  |
Peas | Mazăre | 84 | 5.4 | 15.6 | 0.2 | 5.5 | g | porție=150 |  |
Hummus | Humus | 237 | 7.8 | 15 | 17 | 5.5 | g | lingură=20 |  | hummus năut
Boiled corn | Porumb fiert | 96 | 3.4 | 21 | 1.5 | 2.4 | g | știulete=100 | sweetcorn cob |
Tomatoes | Roșii | 18 | 0.9 | 3.9 | 0.2 | 1.2 | g | bucată=120 |  | tomate
Cucumbers | Castraveți | 15 | 0.7 | 3.6 | 0.1 | 0.5 | g | bucată=150 |  |
Bell pepper | Ardei gras | 31 | 1 | 6 | 0.3 | 2.1 | g | bucată=150 | capsicum |
Carrots | Morcovi | 41 | 0.9 | 9.6 | 0.2 | 2.8 | g | bucată=70 |  |
Broccoli | Broccoli | 35 | 2.4 | 7.2 | 0.4 | 3.3 | g | porție=150 |  |
Cauliflower | Conopidă | 25 | 1.9 | 5 | 0.3 | 2 | g | porție=150 |  |
Spinach | Spanac | 23 | 2.9 | 3.6 | 0.4 | 2.2 | g | porție=100 |  |
Lettuce | Salată verde | 15 | 1.4 | 2.9 | 0.2 | 1.3 | g | porție=60 | green salad |
Cabbage | Varză | 25 | 1.3 | 5.8 | 0.1 | 2.5 | g | porție=100 |  |
Sauerkraut | Varză murată | 19 | 0.9 | 4.3 | 0.1 | 2.9 | g | porție=100 | pickled cabbage |
Zucchini | Dovlecel | 17 | 1.2 | 3.1 | 0.3 | 1 | g | bucată=200 | courgette | zucchini
Baked eggplant | Vinete coapte | 35 | 0.8 | 8.7 | 0.2 | 2.5 | g | porție=150 | aubergine |
Onion | Ceapă | 40 | 1.1 | 9.3 | 0.1 | 1.7 | g | bucată=80 |  |
Garlic | Usturoi | 149 | 6.4 | 33 | 0.5 | 2.1 | g | cățel=4 |  |
Mushrooms | Ciuperci | 22 | 3.1 | 3.3 | 0.3 | 1 | g | porție=100 |  | champignon
Green beans | Fasole verde | 35 | 1.9 | 7.9 | 0.3 | 3.2 | g | porție=150 |  |
Beetroot | Sfeclă roșie | 43 | 1.6 | 9.6 | 0.2 | 2.8 | g | bucată=100 | beet |
Avocado | Avocado | 160 | 2 | 8.5 | 14.7 | 6.7 | g | jumătate=70, bucată=140 |  |
Olives | Măsline | 145 | 1 | 3.8 | 15.3 | 3.3 | g | bucată=4 |  |
Apple | Măr | 52 | 0.3 | 13.8 | 0.2 | 2.4 | g | bucată=180 | fruit | mere fructe
Banana | Banană | 89 | 1.1 | 22.8 | 0.3 | 2.6 | g | bucată=120 | fruit | fructe
Orange | Portocală | 47 | 0.9 | 11.8 | 0.1 | 2.4 | g | bucată=150 | fruit | fructe
Mandarin | Mandarină | 53 | 0.8 | 13.3 | 0.3 | 1.8 | g | bucată=75 | tangerine clementine fruit | clementină fructe
Pear | Pară | 57 | 0.4 | 15.2 | 0.1 | 3.1 | g | bucată=170 | fruit | pere fructe
Grapes | Struguri | 69 | 0.7 | 18.1 | 0.2 | 0.9 | g | porție=150 | fruit | fructe
Strawberries | Căpșuni | 32 | 0.7 | 7.7 | 0.3 | 2 | g | porție=150 | fruit | fructe
Blueberries | Afine | 57 | 0.7 | 14.5 | 0.3 | 2.4 | g | porție=100 | fruit | fructe
Raspberries | Zmeură | 52 | 1.2 | 11.9 | 0.7 | 6.5 | g | porție=100 | fruit | fructe
Cherries | Cireșe | 63 | 1.1 | 16 | 0.2 | 2.1 | g | porție=150 | fruit | fructe
Peach | Piersică | 39 | 0.9 | 9.5 | 0.3 | 1.5 | g | bucată=150 | nectarine fruit | nectarină fructe
Plums | Prune | 46 | 0.7 | 11.4 | 0.3 | 1.4 | g | bucată=60 | fruit | fructe
Watermelon | Pepene roșu | 30 | 0.6 | 7.6 | 0.2 | 0.4 | g | felie=280 | fruit | lubeniță harbuz fructe
Melon | Pepene galben | 34 | 0.8 | 8.2 | 0.2 | 0.9 | g | felie=160 | cantaloupe fruit | zămos fructe
Kiwi | Kiwi | 61 | 1.1 | 14.7 | 0.5 | 3 | g | bucată=75 | fruit | fructe
Pineapple | Ananas | 50 | 0.5 | 13.1 | 0.1 | 1.4 | g | felie=85 | fruit | fructe
Mango | Mango | 60 | 0.8 | 15 | 0.4 | 1.6 | g | bucată=200 | fruit | fructe
Pomegranate | Rodie | 83 | 1.7 | 18.7 | 1.2 | 4 | g | jumătate=90 | fruit | fructe
Raisins | Stafide | 299 | 3.1 | 79 | 0.5 | 4.5 | g | lingură=10 | dried fruit | fructe uscate
Dates | Curmale | 282 | 2.5 | 75 | 0.4 | 8 | g | bucată=8 | dried fruit | fructe uscate
Almonds | Migdale | 579 | 21 | 21.6 | 49.9 | 12.5 | g | mână=30 | nuts | nuci
Walnuts | Nuci | 654 | 15.2 | 13.7 | 65.2 | 6.7 | g | mână=30 | nuts |
Cashews | Caju | 553 | 18.2 | 30.2 | 43.9 | 3.3 | g | mână=30 | nuts | nuci
Peanuts | Arahide | 567 | 25.8 | 16.1 | 49.2 | 8.5 | g | mână=30 | nuts | alune
Hazelnuts | Alune de pădure | 628 | 15 | 16.7 | 60.8 | 9.7 | g | mână=30 | nuts | nuci
Peanut butter | Unt de arahide | 588 | 25 | 20 | 50 | 6 | g | lingură=16 |  |
Sunflower seeds | Semințe de floarea-soarelui | 584 | 20.8 | 20 | 51.5 | 8.6 | g | mână=30 |  |
Chia seeds | Semințe de chia | 486 | 16.5 | 42 | 30.7 | 34.4 | g | lingură=12 |  |
Flax seeds | Semințe de in | 534 | 18.3 | 28.9 | 42.2 | 27.3 | g | lingură=10 | linseed |
Olive oil | Ulei de măsline | 884 | 0 | 0 | 100 | 0 | g | linguriță=5, lingură=14 |  |
Sunflower oil | Ulei de floarea-soarelui | 884 | 0 | 0 | 100 | 0 | g | linguriță=5, lingură=14 |  |
Mayonnaise | Maioneză | 680 | 1 | 1.5 | 75 | 0 | g | lingură=15 | sauce | sos
Ketchup | Ketchup | 101 | 1.2 | 24 | 0.1 | 0.3 | g | lingură=17 | sauce | sos
Mustard | Muștar | 80 | 4.5 | 6 | 4 | 4 | g | linguriță=6 | sauce | sos
Sugar | Zahăr | 387 | 0 | 100 | 0 | 0 | g | linguriță=4 |  |
Honey | Miere | 304 | 0.3 | 82.4 | 0 | 0.2 | g | linguriță=7, lingură=21 |  |
Jam | Gem | 250 | 0.4 | 61 | 0.1 | 1 | g | lingură=20 |  | dulceață
Dark chocolate 70% | Ciocolată neagră 70% | 579 | 7.8 | 45 | 42 | 11 | g | pătrățel=10 | sweet | dulce
Milk chocolate | Ciocolată cu lapte | 535 | 7.6 | 59 | 30 | 3.4 | g | pătrățel=6 | sweet | dulce
Chocolate hazelnut spread | Cremă de ciocolată cu alune | 539 | 6.3 | 57.5 | 30.9 | 3.4 | g | lingură=15 | sweet | dulce
Vanilla ice cream | Înghețată de vanilie | 207 | 3.5 | 23.6 | 11 | 0.7 | g | cupă=65 | sweet | dulce
Pancakes | Clătite | 227 | 6.4 | 28 | 9.7 | 1 | g | bucată=60 | crepes sweet | dulce
Doughnut | Gogoașă | 400 | 6 | 47 | 21 | 1.5 | g | bucată=60 | donut sweet | dulce
Cozonac (sweet bread) | Cozonac | 340 | 8 | 52 | 11 | 1.8 | g | felie=70 | sweet | dulce
Potato chips | Chipsuri | 536 | 7 | 53 | 34.6 | 4.4 | g | pungă mică=40 | crisps |
Popcorn | Popcorn | 387 | 13 | 78 | 4.5 | 14.5 | g | porție=30 |  | floricele
Tripe soup | Ciorbă de burtă | 75 | 4.5 | 2.5 | 5.2 | 0.2 | g | porție=350 | ciorba | supă
Vegetable soup | Ciorbă de legume | 35 | 1.2 | 5 | 1.2 | 1.2 | g | porție=350 | ciorba | supă
Meatball soup | Ciorbă de perișoare | 55 | 3.5 | 3.5 | 3 | 0.6 | g | porție=350 | ciorba | supă
Chicken noodle soup | Supă de pui cu tăieței | 40 | 2.8 | 4 | 1.4 | 0.3 | g | porție=350 |  | zeamă
Borscht | Borș | 45 | 1.6 | 5.5 | 1.8 | 1.2 | g | porție=350 | soup | supă
Cabbage rolls | Sarmale | 150 | 6.5 | 8 | 10 | 1.6 | g | bucată=70 | stuffed |
Chicken stew | Tocăniță de pui | 110 | 11 | 5 | 5 | 1 | g | porție=300 |  | tocană
Beef stew | Tocăniță de vită | 125 | 11 | 6 | 6.5 | 1.1 | g | porție=300 | goulash | tocană gulaș
Chicken pilaf | Pilaf cu pui | 145 | 8.5 | 18 | 4 | 0.6 | g | porție=300 | rice | orez
Moussaka | Musaca | 145 | 7.5 | 9 | 9 | 1.3 | g | porție=300 |  |
Meatballs | Chiftele | 240 | 15 | 9 | 16 | 0.6 | g | bucată=45 | meat |
Stuffed peppers | Ardei umpluți | 105 | 5.5 | 7 | 6 | 1.3 | g | bucată=180 |  |
Pasta bolognese | Paste bolognese | 140 | 7 | 17 | 4.7 | 1.5 | g | porție=350 | spaghetti | spaghete
Pasta carbonara | Paste carbonara | 200 | 8.5 | 22 | 8.5 | 1.1 | g | porție=350 | spaghetti | spaghete
Lasagna | Lasagna | 150 | 8.5 | 12 | 7.5 | 1.2 | g | porție=300 |  |
Cheese pie | Plăcintă cu brânză | 290 | 9 | 28 | 16 | 1.1 | g | bucată=150 |  |
Apple pie | Plăcintă cu mere | 237 | 2 | 34 | 11 | 1.6 | g | bucată=130 |  |
Pizza Margherita | Pizza Margherita | 250 | 11 | 31 | 9 | 2.2 | g | felie=110 |  |
Pizza with salami | Pizza cu salam | 275 | 12 | 30 | 12 | 2.1 | g | felie=115 | pepperoni | prosciutto
Hamburger | Hamburger | 254 | 13 | 25 | 11.5 | 1.2 | g | bucată=200 | burger | burger
Chicken shawarma | Shaorma cu pui | 215 | 10.5 | 19 | 11 | 1.4 | g | bucată=400 | kebab doner | șaormă kebab
Hot dog | Hot dog | 247 | 9 | 23 | 13.5 | 1.1 | g | bucată=120 |  |
Sushi | Sushi | 145 | 5 | 26 | 2 | 0.7 | g | bucată=30 |  |
Boeuf salad | Salată de boeuf | 200 | 5 | 8 | 16.5 | 1.3 | g | porție=150 | potato vegetables mayonnaise |
Chicken Caesar salad | Salată Caesar cu pui | 135 | 10 | 5 | 8.5 | 1 | g | porție=300 |  |
Eggplant salad | Salată de vinete | 180 | 1.2 | 5.5 | 17.5 | 2.2 | g | lingură=25 | aubergine dip |
Zacusca | Zacuscă | 120 | 1.5 | 9 | 9 | 2.3 | g | lingură=25 | vegetable spread |
Protein powder | Pudră proteică | 390 | 78 | 7 | 6 | 1 | g | măsură=30 | whey shake | whey zer shake
Protein bar | Baton proteic | 350 | 33 | 35 | 11 | 7 | g | bucată=55 |  |
Creatine | Creatină | 0 | 0 | 0 | 0 | 0 | g | porție=5 |  |
Water | Apă | 0 | 0 | 0 | 0 | 0 | ml | pahar=250 |  |
Black coffee | Cafea neagră | 2 | 0.1 | 0 | 0 | 0 | ml | ceașcă=200 | espresso americano | espresso
Cappuccino | Cappuccino | 40 | 2.2 | 3.4 | 2 | 0 | ml | ceașcă=200 | coffee latte | cafea latte
Unsweetened tea | Ceai neîndulcit | 1 | 0 | 0.2 | 0 | 0 | ml | cană=250 |  |
Orange juice | Suc de portocale | 45 | 0.7 | 10.4 | 0.2 | 0.2 | ml | pahar=250 |  |
Apple juice | Suc de mere | 46 | 0.1 | 11.3 | 0.1 | 0.1 | ml | pahar=250 |  |
Cola | Cola | 42 | 0 | 10.6 | 0 | 0 | ml | pahar=250, doză=330 | soda coke | suc
Cola zero | Cola zero | 0.3 | 0 | 0 | 0 | 0 | ml | pahar=250, doză=330 | soda coke diet | suc
Energy drink | Băutură energizantă | 45 | 0 | 11 | 0 | 0 | ml | doză=250 |  |
Lemonade | Limonadă | 40 | 0.1 | 10 | 0 | 0.1 | ml | pahar=300 |  |
Almond milk | Lapte de migdale | 24 | 0.5 | 2.5 | 1.1 | 0.3 | ml | pahar=250 |  | vegetal
Oat milk | Lapte de ovăz | 46 | 0.8 | 7 | 1.5 | 0.8 | ml | pahar=250 |  | vegetal
Beer | Bere | 43 | 0.5 | 3.6 | 0 | 0 | ml | sticlă=500, doză=330 | alcohol | alcool
Alcohol-free beer | Bere fără alcool | 25 | 0.4 | 5.5 | 0 | 0 | ml | sticlă=500 | non alcoholic |
Red wine | Vin roșu | 85 | 0.1 | 2.6 | 0 | 0 | ml | pahar=150 | alcohol | alcool
White wine | Vin alb | 82 | 0.1 | 2.6 | 0 | 0 | ml | pahar=150 | alcohol | alcool
Spirits 40% | Tărie 40% | 231 | 0 | 0 | 0 | 0 | ml | păhărel=40 | alcohol vodka whisky whiskey gin rum | alcool vodcă whisky țuică rachiu
`;

const PORTIONS: Record<string, string> = {
  bucată: 'piece',
  porție: 'serving',
  pahar: 'glass',
  lingură: 'tablespoon',
  linguriță: 'teaspoon',
  felie: 'slice',
  bilă: 'ball',
  triunghi: 'triangle',
  conservă: 'can',
  știulete: 'cob',
  cățel: 'clove',
  jumătate: 'half',
  mână: 'handful',
  pătrățel: 'square',
  cupă: 'scoop',
  'pungă mică': 'small bag',
  măsură: 'scoop',
  ceașcă: 'cup',
  cană: 'mug',
  doză: 'can',
  sticlă: 'bottle',
  păhărel: 'shot',
};

function read(line: string): Record<Language, Food> {
  const [
    en = '',
    ro = '',
    kcal,
    protein,
    carbs,
    fat,
    fiber,
    unit,
    portions = '',
    wordsEn = '',
    wordsRo = '',
  ] = line.split('|').map((part) => part.trim());
  const food = (language: Language): Food => ({
    // The diary and the recipes keep this id, so it is the same in both languages.
    id: `list:${ro}`,
    name: language === 'ro' ? ro : en,
    unit: unit === 'ml' ? 'ml' : 'g',
    per100: {
      kcal: Number(kcal),
      protein: Number(protein),
      carbs: Number(carbs),
      fat: Number(fat),
      fiber: Number(fiber),
    },
    portions: portions.split(', ').map((portion) => {
      const [label = '', grams] = portion.split('=');
      return { name: language === 'ro' ? label : (PORTIONS[label] ?? label), grams: Number(grams) };
    }),
    source: 'list',
    // The search understands both languages.
    words: `${language === 'ro' ? en : ro} ${wordsEn} ${wordsRo}`,
  });
  return { en: food('en'), ro: food('ro') };
}

const ROWS = LIST.trim().split('\n').map(read);
const FOODS = { en: ROWS.map((row) => row.en), ro: ROWS.map((row) => row.ro) };

/** The list in the language of the app. */
export const foodList = (): readonly Food[] => FOODS[languageNow()];

const places = new Map(FOODS.en.map((food, at) => [food.id, at]));
export const listedFood = (id: string | undefined): Food | undefined =>
  foodList()[places.get(id ?? '') ?? -1];
