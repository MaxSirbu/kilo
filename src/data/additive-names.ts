// Written by tools/additives.mjs from Open Food Facts, Open Database License (ODbL).
// Number, English name, Romanian name when it is another one, what it does in the food.
export const ADDITIVE_NAMES = `
e100|Curcumin|Curcumină|colour
e101|Riboflavins||colour
e102|Tartrazine|Tartrazină|colour
e103|Alkannin|Alcanet|
e104|Quinoline yellow|Galben de chinolină|colour
e105|Fast Yellow AB|Galben puternic AB|
e106|Flavin mononucleotide|Flavin mononucleotid|
e107|Yellow 2G|Galben 2G|
e110|Sunset yellow FCF|Apus galben FCF|colour
e111|Orange GGN|Portocaliu alfa-naftol|
e120|Cochineal|Coșenilă|colour
e121|Citrus Red 2|Colorant citric roşu|
e122|Azorubine|Azorubină|colour
e123|Amaranth|Amarant|colour
e124|Ponceau 4r||colour
e125|Scarlet GN|Ponceau SX|
e127|Erythrosine|Eritrozină|colour
e128|Red 2G|Roșu 2G|colour
e129|Allura red|Roșu allura ac|colour
e130|Indanthrene blue RS|Albastru indantren RS|
e131|Patent blue v|Albastru patent v|
e132|Indigotine|Indigotină|colour
e133|Brilliant blue FCF|Albastru briliant FCF|colour
e140|Chlorophylls and Chlorophyllins|Clorofile și Clorofilini|colour
e141|Copper complexes of chlorophylls and chlorophyllins|Complexe de cupru ale clorofilelor și clorofilinei|colour
e142|Green s|Verde s|
e143|Fast Green FCF|Verde solid FCF|colour
e150|Caramel|Carmel|
e150a|Plain caramel|Caramel simplu|colour
e150b|Caustic sulphite caramel|Caramel de sulfit caustic|colour
e150c|Ammonia caramel|Caramel amoniacal|colour
e150d|Sulphite ammonia caramel|Caramel cu sulfit de amoniu|colour
e151|Brilliant black bn|Negru briliant bn|colour
e152|Black 7984|Cărbune negru|
e153|Vegetable carbon|Carbon vegetal|
e154|Brown FK|Brun FK|
e155|Brown ht|Brun ht|colour
e160|Carotenoids|Carotenoide|
e160a|Carotene|Caroten|colour
e160b|Annatto||colour
e160c|Paprika extract|Extract de ardei roșu|colour
e160d|Lycopene|Licopen|colour
e160e|Beta-apo-8′-carotenal (c30)||colour
e160f|Ethyl ester of beta-apo-8’-carotenic acid (C 30)|Beta-apo-carotenic|colour
e161|Xanthophylls|Xantofile|
e161a|Flavoxanthin|Flavoxantină|
e161b|Lutein|Luteină|colour
e161c|Cryptoaxanthin|Kryptoxantină|
e161d|Rubixanthin|Rubixantină|
e161e|Violaxanthin|Violoxantină|
e161f|Rhodoxanthin|Rodoxantină|
e161g|Canthaxanthin|Cantaxantină|colour
e161h|Zeaxanthin|Zeaxantină|colour
e162|Beetroot red|Roșu de sfeclă|colour
e163|Anthocyanins|Antocianine|colour
e163a|Cyanidin|Cianidină|colour
e163b|Delphinidin|Delphinidină|colour
e163c|Malvidin|Malvidină|colour
e163d|Pelargonidin|Pelargonidină|colour
e163e|Peonidin|Peonidină|colour
e163f|Petunidin||colour
e164|Saffron|Șofran|
e165|Gardenia Blue|Albastru de gardénia|
e166|Sandalwood|Lemn de santal|
e170|Calcium carbonates|Carbonați de calciu|
e171|Titanium dioxide|Dioxid de titan|colour
e172|Iron oxides and iron hydroxides|Oxizi și hidroxizi de fier|colour
e173|Aluminium|Aluminiu|
e174|Silver|Argint|
e175|Gold|Aur|
e180|Litholrubine bk|Litolrubină bk|
e181|Tannin|Tanin|emulsifier
e182|Orcein|Orchil|
e200|Sorbic acid|Acid sorbic|preservative
e201|Sodium sorbate|Sorbat de sodiu|preservative
e202|Potassium sorbate|Sorbat de potasiu|preservative
e203|Calcium sorbate|Sorbat de calciu|preservative
e209|Heptylparaben|Heptilparaben|
e210|Benzoic acid|Acid benzoic|preservative
e211|Sodium benzoate|Benzoat de sodiu|preservative
e212|Potassium benzoate|Benzoat de potasiu|preservative
e213|Calcium benzoate|Benzoat de calciu|preservative
e214|Ethyl p-hydroxybenzoate|P-hidroxibenzoat de etil|preservative
e215|Sodium ethyl p-hydroxybenzoate|Sarea de sodiu a p-hidroxibenzoatului de etil|
e216|Propyl para-hydroxybenzoate|Propil para-hidroxibenzoat|
e217|Sodium propyl para-hydroxybenzoate|Sarea de sodiu a p-hidroxibenzoatului de propil|
e218|Methyl p-hydroxybenzoate|P-hidroxibenzoat de metil|preservative
e219|Sodium methyl p-hydroxybenzoate|Sarea de sodiu a p-hidroxibenzoatului de metil|
e220|Sulphur dioxide|Dioxid de sulf|antioxidant
e221|Sodium sulphite|Sulfit de sodiu|antioxidant
e222|Sodium bisulphite|Bisulfit de sodiu|antioxidant
e223|Sodium metabisulphite|Metabisulfit de sodiu|antioxidant
e224|Potassium metabisulphite|Metabisulfit de potasiu|antioxidant
e225|Calcium Disulphite|Disulfit de calciu|antioxidant
e226|Calcium sulphite|Sulfit de calciu|
e227|Calcium bisulphite|Bisulfit de calciu|
e228|Potassium bisulphite|Bisulfit de potasiu|
e230|Biphenyl|Bifenil|preservative
e231|Orthophenyl phenol|Ortofenil fenol|preservative
e232|Sodium orthophenyl phenol|Ortofenilfenolat de sodiu|preservative
e233|Thiabendazole|Thiabendazol|
e234|Nisin|Nisină|preservative
e235|Natamycin|Natamicină|preservative
e236|Formic acid|Acid formic|
e237|Sodium formiate|Formiat de sodiu|
e238|Calcium formiate|Formiat de calciu|
e239|Hexamethylene tetramine|Hexametilentetramină|preservative
e240|Formaldehyde|Formaldehidă|
e241|Gum Guaicum|Gumă Guaicum|
e242|Dimethyl dicarbonate|Dicarbonat de dimetil|preservative
e243|Ethyl lauroyl arginate|Etil lauroil arginat|preservative
e246|Glycolipids|Glicolipide|
e249|Potassium nitrite|Nitrit de potasiu|preservative
e250|Sodium nitrite|Nitrit de sodiu|preservative
e251|Sodium nitrate|Nitrat de sodiu i.|preservative
e252|Potassium nitrate|Nitrat de potasiu|preservative
e260|Acetic acid|Acid acetic|preservative
e261|Potassium acetates|Acetat de potasiu|preservative
e262|Sodium acetates|Acetați de sodiu|preservative
e263|Calcium acetate|Acetat de calciu|preservative
e264|Ammonium acetate|Acetat de amoniu|
e265|Dehydroacetic acid|Acid dehidroacetic|
e266|Sodium dehydroacetate|Dehidroacetat de sodiu|
e267|Buffered vinegar|Oțet tamponat|
e270|Lactic acid|Acid lactic|
e280|Propionic acid|Acid propionic|preservative
e281|Sodium propionate|Propionat de sodiu|preservative
e282|Calcium propionate|Propionat de calciu|preservative
e283|Potassium propionate|Propionat de potasiu|preservative
e284|Boric acid|Acid boric|
e285|Sodium tetraborate (borax)|Tetraborat de sodiu (borax)|
e290|Carbon dioxide|Dioxid de carbon|preservative
e296|Malic acid|Acid malic|
e297|Fumaric acid|Acid fumaric|
e300|Ascorbic acid|Acid ascorbic|antioxidant
e301|Sodium ascorbate|Ascorbat de sodiu|antioxidant
e302|Calcium ascorbate|Ascorbat de calciu|antioxidant
e303|Potassium ascorbate|Ascorbat de potasiu|
e304|Fatty acid esters of ascorbic acid|Esteri ai acizilor grași ai acidului ascorbic|antioxidant
e306|Tocopherol-rich extract|Extract bogat în tocoferol|
e307|Alpha-tocopherol|Alfa-tocoferol|
e307a|D-Alpha-tocopherol|D-Alpha-tocoferol|antioxidant
e307b|Concentrated tocopherol|Tocoferol concentrat|antioxidant
e307c|DL-Alpha-tocopherol|DL-alfa-tocoferol|antioxidant
e308|Gamme-tocopherol|Gamma-tocoferol|
e309|Delta-tocopherol|Delta-tocoferol|
e310|Propyl gallate|Galat de propil|antioxidant
e311|Octyl gallate|Galat de octil|
e312|Dodecyl gallate|Galat de dodecil|
e313|Ethyl gallate|Gelat de etil|
e314|Guaiacum|Rășină de guaiac|antioxidant
e315|Erythorbic acid|Acid eritorbic|antioxidant
e316|Sodium erythorbate|Eritorbat de sodiu|antioxidant
e317|Erythorbin acid||
e318|Calcium erythorbin|Isoascorbat de calciu|
e319|Tertiary-butylhydroquinone (tbhq)|Butilhidrochinonă terțiară (tbhq)|antioxidant
e320|Butylated hydroxyanisole (bha)|Butilhidroxianisol (bha)|antioxidant
e321|Butylated hydroxytoluene|Butilhidroxitoluen (bht)|antioxidant
e322|Lecithins|Lecitine|emulsifier
e322a|Oat lecithin|Lecitină de ovăz|
e323|Anoxomer||
e324|Ethoxyquin|Etoxiquină|
e325|Sodium lactate|Lactat de sodiu|emulsifier
e326|Potassium lactate|Lactat de potasiu|emulsifier
e327|Calcium lactate|Lactat de calciu|thickener
e328|Ammonium lactate|Lactat de amoniu|
e329|Magnesium lactate|Lactat de magneziu|
e330|Citric acid|Acid citric|antioxidant
e331|Sodium citrates|Citrați de sodiu|emulsifier
e332|Potassium citrates|Citrați de potasiu|sequestrant
e333|Calcium citrates||sequestrant
e334|L(+)-tartaric acid|Acid l(+)- tartric|antioxidant
e335|Sodium tartrates|Tartrati de sodiu|sequestrant
e336|Potassium tartrates||
e337|Potassium sodium tartrate|Tartrat de sodiu și potasiu|sequestrant
e338|Phosphoric acid|Acid fosforic|antioxidant
e339|Sodium phosphates|Fosfat de sodiu|emulsifier
e340|Potassium phosphates|Fosfați de potasiu|emulsifier
e341|Calcium phosphates|Fosfați de calciu|emulsifier
e342|Ammonium phosphate|Fosfat de amoniu|stabiliser
e343|Magnesium phosphates|Fosfați de magneziu|stabiliser
e344|Lecithin citrate|Citrat de lecitină|
e345|Magnesium citrate|Citrat de magneziu|
e349|Ammonium malate|Malat de amoniu|
e350|Sodium malates|Malați de sodiu|humectant
e351|Potassium malate|Malat de potasiu|
e352|Calcium malates|Malate de calciu|
e353|Metatartaric acid|Acid metatartric|
e354|Calcium tartrate|Tartrat de calciu|
e355|Adipic acid|Acid adipic|
e356|Sodium adipate|Adipat de sodiu|
e357|Potassium adipate|Adipat de potasiu|
e359|Ammonium adipate|Adipat de amoniu|
e363|Succinic acid|Acid succinic|
e364|Sodium succinates|Succinat de sodiu|
e365|Sodium fumarate|Fumarat de sodiu|
e366|Potassium fumarate|Fumarat de potasiu|
e367|Calcium fumarate|Fumarat de calciu|
e368|Ammonium fumarate|Fumarat de amoniu|
e369|Alanin|Alanină|
e370|1‚4-Heptonolactone|1‚4-Heptonolactonă|
e375|Nicotinic acid|Acid nicotinic|
e380|Triammonium citrate|Citrat de triamoniu|
e381|Ferric ammonium citrate|Citrat feric de amoniu|
e383|Calcium glycerophosphate|Glicerofosfat de calciu|
e384|Isopropyl citrates|Citrați de izopropil|antioxidant
e385|Calcium disodium ethylenediaminetetraacetate|Etilendiaminotetraacetat de calciu disodic|antioxidant
e388|Thiodipropionic acid|Acid tiodipropionic|antioxidant
e391|Phytic acid||
e392|Extracts of rosemary|Extracte de rozmarin|
e399|Calcium lactobionate||
e400|Alginic acid|Acid alginic|emulsifier
e401|Sodium alginate|Alginat de sodiu|emulsifier
e402|Potassium alginate|Alginat de potasiu|emulsifier
e403|Ammonium alginate|Alginat de amoniu|emulsifier
e404|Calcium alginate|Alginat de calciu|carrier
e405|Propane-1‚2-diol alginate|Alginat de 1‚2-propandiol|emulsifier
e406|Agar||emulsifier
e407|Carrageenan|Caragenan|emulsifier
e407a|Processed eucheuma seaweed|Algă eucheuma prelucrată|emulsifier
e408|Bakers yeast glycan||
e409|Arabinogalactan||
e410|Locust bean gum|Gumă din semințe de carruba|emulsifier
e412|Guar gum|Gumă de guar|emulsifier
e413|Tragacanth|Adragant|emulsifier
e414|Acacia gum|Gumă arabică|emulsifier
e415|Xanthan gum|Gumă de xantan|emulsifier
e416|Karaya-gum|Gumă karaya|emulsifier
e417|Tara gum|Gumă tara|stabiliser
e418|Gellan gum|Gumă gellan|stabiliser
e419|Gum ghatti|Gumă ghatti|stabiliser
e420|Sorbitol||humectant
e421|Mannitol|Manitol|humectant
e422|Glycerol|Glicerol|humectant
e424|Curdlan||stabiliser
e425|Konjac||emulsifier
e426|Soybean hemicellulose|Hemiceluloză de soia|
e427|Cassia gum|Gumă cassia|emulsifier
e428|Gelatine|Gelatină|
e429|Peptone||
e430|Polyoxyethylene (8) stearate||emulsifier
e431|Polyoxyethylene (40) stearate|Stearat de polioxietilenă (40)|emulsifier
e432|Polyoxyethylene sorbitan monolaurate|Monolaurat de polioxietilenă sorbitan|emulsifier
e433|Polyoxyethylene sorbitan monooleate|Monooleat de polioxietilenă sorbitan|emulsifier
e434|Polyoxyethylene sorbitan monopalmitate|Monopalmitat de polioxietilenă sorbitan|emulsifier
e435|Polyoxyethylene sorbitan monostearate|Monostearat de polioxietilenă sorbitan|emulsifier
e436|Polyoxyethylene sorbitan tristearate|Tristearat de polioxietilenă sorbitan|emulsifier
e440|Pectins|Pectină|emulsifier
e440a|E440a||emulsifier
e440b|E440b||emulsifier
e441|Superglycerinated hydrogenated rapeseed oil||
e442|Ammonium phosphatides|Fosfatide de amoniu|emulsifier
e443|Brominated vegetable oil|Ulei vegetal bromurat|
e444|Sucrose acetate isobutyrate|Acetat izobutirat de zaharoză|emulsifier
e445|Glycerol esters of wood rosin|Esteri glicerinici ai colofoniului din lemn|emulsifier
e446|Succistearin|Succistearină|
e450|Diphosphates|Difosfați|emulsifier
e451|Triphosphates|Trifosfați|emulsifier
e452|Polyphosphates|Polifosfați|emulsifier
e457|Alpha-Cyclodextrine|Alfa-ciclodextrină|stabiliser
e458|Gamma-Cyclodextrine|Gama-ciclodextrină|stabiliser
e459|Beta-cyclodextrine|Beta-ciclodextrină|carrier
e460|Cellulose|Celuloză|emulsifier
e461|Methyl cellulose|Metilceluloză|emulsifier
e462|Ethyl cellulose|Etilceluloză|carrier
e463|Hydroxypropyl cellulose|Hidroxipropilceluloză|emulsifier
e464|Hydroxypropyl methyl cellulose|Hidroxipropilmetilceluloză|emulsifier
e465|Ethyl methyl cellulose|Etilmetilceluloză|emulsifier
e466|Sodium carboxy methyl cellulose|Carboximetilceluloză de sodiu|emulsifier
e467|Ethulose|Etuloză|emulsifier
e468|Cross-linked sodium carboxymethylcellulose|Carboximetilceluloză de sodiu reticulată|stabiliser
e469|Enzymatically hydrolysed carboxymethylcellulose|Carboximetilceluloză hidrolizată enzimatic|stabiliser
e470|Sodium/potassium/calcium and magnesium salts of fatty acids|Săruri de sodiu potasiu calciu și magneziu ale acizilor grași|emulsifier
e470a|Sodium/potassium and calcium salts of fatty acids|Săruri de sodiu/potasiu și calciu ale acizilor grași|emulsifier
e470b|Magnesium salts of fatty acids|Săruri de magneziu ale acizilor grași|emulsifier
e471|Mono- and diglycerides of fatty acids|Mono- și digliceride ale acizilor grași|emulsifier
e472|Acid esters of mono- and diglycerides of fatty acids|Esteri acizi ai mono- și digliceridelor acizilor grași|
e472a|Acetic acid esters of mono- and diglycerides of fatty acids|Esteri ai acidului acetic cu mono- și digliceridele acizilor grași|emulsifier
e472b|Lactic acid esters of mono- and diglycerides of fatty acids|Esteri ai acidului lactic cu mono- și digliceridele acizilor grași|emulsifier
e472c|Citric acid esters of mono- and diglycerides of fatty acids|Esteri ai acidului citric cu mono- și digliceridele acizilor grași|emulsifier
e472d|Tartaric acid esters of mono- and diglycerides of fatty acids|Esteri ai acidului tartric cu mono- și digliceridele acizilor grași|
e472e|Mono- and diacetyltartaric acid esters of mono- and diglycerides of fatty acids|Esteri ai acizilor mono- și diacetiltartric cu mono- și digliceridele acizilor grași|emulsifier
e472f|Mixed acetic and tartaric acid esters of mono- and diglycerides of fatty acids|Amestec de esteri ai acidului acetic și ai acidului tartric cu mono- și digliceridele acizilor grași|
e472g|Succinylated monoglycerides|Monogliceride succinilate|
e473|Sucrose esters of fatty acids|Esteri ai zaharozei cu acizi grași|emulsifier
e473a|Oligoesters of sucrose type I|Oligoesteri de zaharoză de tip I|emulsifier
e474|Sucroglycerides|Zaharogliceride|emulsifier
e475|Polyglycerol esters of fatty acids|Esteri poliglicerici ai acizilor grași|emulsifier
e476|Polyglycerol polyricinoleate|Poliricinoleat de poliglicerol|emulsifier
e477|Propane-1‚2-diol esters of fatty acids|Esteri 1‚2-propandiolici ai acizilor grași|emulsifier
e478|Lactylated fatty acid esters of glycerol and propane-1|Esteri lactilați ai acizilor grași ai glicerolului și propanului-1|
e479b|Thermally oxidised soya bean oil interacted with mono- and diglycerides of fatty acids|Ulei de soia oxidat termic interacționat cu mono- și digliceridele acizilor grași|emulsifier
e481|Sodium stearoyl-2-lactylate|Stearoil-2-lactilat de sodiu|emulsifier
e482|Calcium stearoyl-2-lactylate|Stearoil-2-lactilat de calciu|emulsifier
e483|Stearyl tartrate|Tartrat de stearil|
e484|Stearyl citrate|Citrat de stearil|emulsifier
e485|Sodium stearoyl fumarate|Fumaratul de stearoil de sodiu|
e486|Calcium stearoyl fumarate|Fumarat de stearoil de calciu|
e487|Sodium dodecyl sulfate|Laurii sulfat de sodiu|
e488|Ethoxylated Mono- and Di-Glycerides|Mono și digliceride etoxilate|
e489|Methyl glucoside-coconut oil ester|Ulei de nucă de cocos și ester de metil glucozidă|
e490|E490||
e491|Sorbitan monostearate|Monostearat de sorbitan|emulsifier
e492|Sorbitan tristearate|Tristearat de sorbitan|emulsifier
e493|Sorbitan monolaurate|Monolaurat de sorbitan|emulsifier
e494|Sorbitan monooleate|Monooleat de sorbitan|emulsifier
e495|Sorbitan monopalmitate|Monopalmitat de sorbitan|emulsifier
e496|Sorbitan trioleate|Sorbitan trioleat|
e500|Sodium carbonates|Carbonati de sodiu|stabiliser
e501|Potassium carbonates|Carbonați de potasiu|stabiliser
e502|Carbonates|Carbonați|
e503|Ammonium carbonates|Carbonați de amoniu|
e504|Magnesium carbonates|Carbonați de magneziu|carrier
e505|Ferrous carbonate|Carbonat ferros|
e507|Hydrochloric acid|Acid clorhidric|
e508|Potassium chloride|Clorură de potasiu|stabiliser
e509|Calcium chloride|Clorură de calciu|stabiliser
e510|Ammonium chloride|Clorură de amoniu|
e511|Magnesium chloride|Clorură de magneziu|stabiliser
e512|Stannous chloride|Clorură stanoasă|antioxidant
e513|Sulphuric acid|Acid sulfuric|
e514|Sodium sulphates|Sulfati de sodiu|
e515|Potassium sulphates|Sulfati de potasiu|
e516|Calcium sulphate|Sulfat de calciu|sequestrant
e517|Ammonium sulphate|Sulfat de amoniu|
e518|Magnesium sulphate|Sulfat de magneziu|
e519|Copper sulphate|Sulfat de cupru|
e520|Aluminium sulphate|Sulfat de aluminiu|
e521|Aluminium sodium sulphate|Sulfat de aluminiu și sodiu|
e522|Aluminium potassium sulphate|Sulfat de aluminiu și potasiu|
e523|Aluminium ammonium sulphate|Sulfat de aluminiu și amoniu|stabiliser
e524|Sodium hydroxide|Hidroxid de sodiu|
e525|Potassium hydroxide|Hidroxid de potasiu|
e526|Calcium hydroxide|Hidroxid de calciu|
e527|Ammonium hydroxide|Hidroxid de amoniu|
e528|Magnesium hydroxide|Hidroxid de magneziu|
e529|Calcium oxide|Oxid de calciu|
e530|Magnesium oxide|Oxid de magneziu|
e535|Sodium ferrocyanide|Ferocianură de sodiu|
e536|Potassium ferrocyanide|Ferocianură de potasiu|
e537|Ferrous hexacyanomanganate|Hexacianomanganat ferros|
e538|Calcium ferrocyanide|Ferocianură de calciu|
e539|Sodium thiosulfate|Tiosulfat de sodiu|antioxidant
e540|E540||
e541|Sodium aluminium phosphate|Fosfat de aluminiu și sodiu|emulsifier
e542|Bone phosphate|Fosfat osos|emulsifier
e544|E544||
e545|E545||
e546|Magnesium pyrophosphate|Pirofosfat de magneziu|
e550|Sodium silicate|Silicat de sodiu|
e551|Silicon dioxide|Dioxid de siliciu|carrier
e552|Calcium silicate|Silicat de calciu|
e553|Magnesium silicates|Silicat de magneziu|thickener
e553a|Synthetic magnesium silicates|Silicați de magneziu sintetici|thickener
e553b|Talc||thickener
e554|Sodium aluminium silicate|Silicat de aluminiu și sodiu|
e555|Potassium aluminium silicate|Silicat de aluminiu și potasiu|
e556|Calcium aluminium silicate|Silicat de aluminiu și calciu|
e557|Hemimorphite||
e558|Bentonite|Bentonit|
e559|Aluminium silicate|Silicat de aluminiu|
e560|Potassium silicate|Silicat de potasiu|
e570|Fatty acids|Acizi grași|
e571|E571|Stearat de amoniu|
e572|Magnesium stearate|Stearat de magneziu|
e573|Aluminium stearate|Stearat de aluminiu|
e574|Gluconic acid|Acid gluconic|
e575|Glucono-delta-lactone|Glucono-delta-lactonă|sequestrant
e576|Sodium gluconate|Gluconat de sodiu|sequestrant
e577|Potassium gluconate|Gluconat de potasiu|sequestrant
e578|Calcium gluconate|Gluconat de calciu|sequestrant
e579|Iron gluconate|Gluconat feros|
e580|Magnesium Gluconate|Gluconat de magneziu|
e585|Ferrous lactate|Lactat feros|
e586|4-hexylresorcinol|4-hexilrezorcinol|
e620|Glutamic acid|Acid glutamic|
e621|Monosodium glutamate|Glutamat monosodic|flavour-enhancer
e622|Monopotassium glutamate|Glutamat monopotasic|
e623|Calcium diglutamate|Diglutamat de calciu|
e624|Monoammonium glutamate|Glutamat monoamonic|
e625|Magnesium diglutamate|Diglutamat de magneziu|
e626|Guanylic acid|Acid guanilic|
e627|Disodium guanylate|Guanilat disodic|
e628|Dipotassium guanylate|Guanilat dipotasic|
e629|Calcium guanylate|Guanilat de calciu|
e630|Inosinic acid|Acid inozinic|
e631|Disodium inosinate|Inozinat disodic|
e632|Dipotassium inosinate|Inozitat dipotasic|
e633|Calcium inosinate|Inozinat de calciu|
e634|Calcium 5’-ribonucleotide|5’-ribonucleotidă de calciu|
e635|Disodium 5’-ribonucleotide|5’-ribonucleotidă disodică|
e636|Maltol||
e637|Ethyl maltol|Etil maltol|
e638|E638|Aspartam de sodiu|
e640|Glycine and its sodium salt|Glicina și sarea sa de sodiu|
e641|Leucine|Leucină|
e642|E642|Clorhidrat de lizină|
e650|Zinc acetate|Acetat de zinc|
e710|Spiramycin|Spiramicină|
e713|Tylosin|Tilosin|
e900|Dimethylpolysiloxane and Methylphenylpolysiloxane|Dimetilpolisiloxan și Metilfenilpolisiloxan|
e900a|Dimethyl polysiloxane|Dimetilpolisiloxan|emulsifier
e900b|Methylphenylpolysiloxane|Metil-fenil-poli-siloxan|
e901|White and yellow beeswax|Ceară de albine albă și galbenă|emulsifier
e902|Candelilla wax|Ceară de candelilla|emulsifier
e903|Carnauba wax|Ceară de carnauba|carrier
e904|Shellac|Șelac|
e905|Synthetic wax|Ceară sintetică|
e905a|Mineral oil|Ulei mineral calitate alimentară|
e905b|Petroleum jelly|Vaselină|
e905c|Petroleum wax|Ceară de petrol|
e905d|Mineral oil high viscosity|Ulei mineral cu vâscozitate mare|
e905e|Mineral oil medium viscosity|Ulei mineral cu vâscozitate medie|
e905f|Mineral oil medium and low viscosity class II|Ulei mineral cu vâscozitate medie și scăzută clasă II|
e905g|Mineral oil medium and low viscosity class III|Ulei mineral cu vâscozitate medie și scăzută clasă III|
e906|Benzoin resin|Gumă de benzoia|
e907|Hydrogenated poly-1-decene|Poli-1-decenă hidrogenată|
e908|Rice bran wax|Ceară de tărâțe dde orez|
e909|Spermaceti|Ceară de spermaceti|
e910|Wax ester|Esteri de ceară|
e911|Fatty acid methyl ester|Metil esteri ai acizilor grași|
e912|Montanic acid esters|Esteri ai acidului montanic|
e913|Lanolin|Lanolină|
e914|Oxidised polyethylene wax|Ceară polietilenică oxidată|
e915|Esters of Colophane|Esterii colofoniului|
e916|Calcium iodate|Iodat de calciu|
e917|Potassium iodate|Iodat de potasiu|
e918|Nitrogen oxides|Oxizi de azot|
e919|Nitrosyl chloride|Clorură de nitrozil|
e920|L-cysteine|L-cisteină|
e921|L-cysteine hydrochloride monohydrate|Cistina hidroclorică și sărurile ei de sodiu și potasiu|
e922|Potassium persulfate|Persulfat de potasiu|
e923|Ammonium persulfate|Persulfat de amoniu|
e924|E924||
e924a|Potassium bromate|Bromat de potasiu|
e924b|Calcium bromate|Bromat de calciu|
e925|Chlorine|Clor|
e926|Chlorine dioxide|Dioxid de clor|
e927|Azodicarbonamide and Carbamide|Azodicarbonamidă Carbamidă|
e927a|Azodicarbonamide|Azodicarbonamidă|
e927b|Carbamide|Carbamidă|
e928|Benzole peroxide|Peroxid de benzoil|preservative
e929|Acetone peroxide|Peroxid de acetonă|
e930|Calcium peroxide|Citrat de monoizopropil|
e931|E931||
e932|Nitrogen oxide|Oxid de azot|
e938|Argon||
e939|Helium|Heliu|
e940|Dichlorodifluoromethane|Diclorodifluoro-metan|
e941|Nitrogen|Azot|propellent-gas
e942|Nitrous oxide|Protoxid de azot|antioxidant
e943a|Butane|Butan|
e943b|Isobutane|Izobutan|
e944|Propane|Propan|
e945|Chloropentafluoroethane|Cloropentafluoro-etan|
e946|Octafluorocyclobutane|Octafluorociclo-butan|
e948|Oxygen|Oxigen|
e949|Hydrogen|Hidrogen|
e950|Acesulfame k|Acesulfam k|sweetener
e951|Aspartame|Aspartam|sweetener
e952|Cyclamic acid and its Na and Ca salts|Acid ciclamic și sărurile sale de na și ca|sweetener
e953|Isomalt|Izomalt|stabiliser
e954|Saccharin and its salts|Saccharin and its na. k and ca salts|sweetener
e955|Sucralose|Sucraloză|sweetener
e956|Alitame|Alitam|sweetener
e957|Thaumatin|Thaumatina|sweetener
e958|Glycyrrhizin|Glicirizină|sweetener
e959|Neohesperidine dihydrochalcone|Dihidrocalconă de neohesperidină|sweetener
e960|Steviol glycosides|Glicozide steviolice|sweetener
e960a|Steviol glycosides from Stevia|Glicozide steviolice din Stevia|sweetener
e960b|Rebaudioside from multiple gene donors expressed in Yarrowia lipolityca||sweetener
e960c|Enzymatically produced steviol glycosides||sweetener
e960d|Glucosylated steviol glycosides|Glicozide steviolice glucozilate|sweetener
e961|Neotame|Neotam|sweetener
e962|Salt of aspartame-acesulfame|Sare de aspartam-acesulfam|sweetener
e963|Tagatose|Tagatoză|sweetener
e964|Polyglycitol syrup|Sirop de poliglicitol|sweetener
e965|Maltitol||emulsifier
e966|Lactitol||emulsifier
e967|Xylitol|Xilitol|emulsifier
e968|Erythritol|Eritritol|humectant
e969|Advantame||sweetener
e999|Quillaia extract|Extract de quillaia|emulsifier
e1000|Cholic acid|Acid colic|
e1001|Choline salt|Esteri și săruri de colină|
e1100|Alpha-Amylase|Amilază|
e1101|Protease|Proteaze|stabiliser
e1102|Glucose oxidase|Glucozoxidază|antioxidant
e1103|Invertase|Invertază|stabiliser
e1104|Lipase|E1104|
e1105|Lysozyme|Lizozim|preservative
e1200|Polydextrose|Polidextroză|humectant
e1201|Polyvinylpyrrolidone|Polivinilpirolidonă|emulsifier
e1202|Polyvinylpolypyrrolidone|Polivinilpolipirolidonă|stabiliser
e1203|Polyvinyl alcohol|Alcool polivinilic|thickener
e1204|Pullulan|Pululan|thickener
e1205|Basic methacrylate copolymer|Copolimer metacrilat bazic|
e1206|Neutral methacrylate copolymer||
e1207|Anionic methacrylate copolymer||
e1208|Polyvinylpyrrolidone-vinyl acetate copolymer||
e1209|Polyvinyl alcohol-polyethylene glycol-graft-co-polymer||
e1210|Carbomer||
e1400|Dextrin|Dextrină|emulsifier
e1401|Acid-treated modified starch|Amidon modificat tratat cu acid|emulsifier
e1402|Alkaline modified starch|Amidon modificat alcalin|emulsifier
e1403|Bleached starch|Amidon alb|emulsifier
e1404|Oxidised starch|Amidon oxidat|emulsifier
e1405|Enzyme treated starch|Amidon tratat cu enzime|emulsifier
e1410|Monostarch phosphate|Fosfat de amidon|emulsifier
e1411|Distarch glycerol|Glicerol de distarce|emulsifier
e1412|Distarch phosphate|Fosfat de diamidon|emulsifier
e1413|Phosphated distarch phosphate|Fosfat de diamidon fosfatat|emulsifier
e1414|Acetylated distarch phosphate|Fosfat de diamidon acetilat|emulsifier
e1420|Acetylated starch|Amidon acetilat|emulsifier
e1421|Mono starch acetate|Mono acetat de amidon|emulsifier
e1422|Acetylated distarch adipate|Adipat de diamidon acetilat|emulsifier
e1423|Acetylated distarch glycerol|Glicerol de amidon acetilat|emulsifier
e1430|Distarch glycerine|Glicerina de distarciu|emulsifier
e1440|Hydroxypropyl starch|Hidroxipropilamidon|emulsifier
e1441|Hydroxy propyl distarch glycerine|Hidroxi propil distar glicerin|emulsifier
e1442|Hydroxypropyl distarch phosphate|Fosfat de diamidon hidroxipropilic|emulsifier
e1443|Hydroxy propyl distarch glycerol|Glicerol de distarce hidroxipropil|emulsifier
e1450|Starch sodium octenyl succinate|Octenilsuccinat de amidon și sodiu|emulsifier
e1451|Acetylated oxidised starch|Amidon oxidat acetilat|emulsifier
e1452|Starch aluminium octenyl succinate|Octenilsuccinat de amidon și aluminiu|emulsifier
e1503|Castor oil|Ulei de ricin|emulsifier
e1504|Ethyl acetate|Acetat de etil|carrier
e1505|Triethyl citrate|Trietilcitrat|emulsifier
e1510|Ethanol|Etanol|
e1517|Glyceryl diacetate|Diacetat de gliceril|
e1518|Glyceryl triacetate|Triacetat de gliceril|emulsifier
e1519|Benzyl alcohol|Alcool benzilic|
e1520|Propylene glycol|Propilenglicol|emulsifier
e1521|Polyethylene glycol|Polietilenglicol|
`;
