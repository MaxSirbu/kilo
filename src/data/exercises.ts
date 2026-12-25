import type { Equipment, Exercise, Muscle, Tracking } from '../core/types.ts';

export const MUSCLES: Record<Muscle, string> = {
  chest: 'Piept',
  back: 'Spate',
  shoulders: 'Umeri',
  biceps: 'Biceps',
  triceps: 'Triceps',
  forearms: 'Antebrațe',
  core: 'Abdomen',
  quads: 'Cvadriceps',
  hamstrings: 'Femurali',
  glutes: 'Fesieri',
  calves: 'Gambe',
  full: 'Tot corpul',
  cardio: 'Cardio',
};

export const EQUIPMENT: Record<Equipment, string> = {
  barbell: 'Bară',
  dumbbell: 'Gantere',
  machine: 'Aparat',
  cable: 'Cablu',
  smith: 'Aparat Smith',
  kettlebell: 'Kettlebell',
  band: 'Bandă elastică',
  bodyweight: 'Greutatea corpului',
  other: 'Altele',
};

export const TRACKING: Record<Tracking, string> = {
  weight: 'Greutate și repetări',
  reps: 'Doar repetări',
  weighted: 'Corp + greutate',
  assisted: 'Cu ajutor (greutate scăzută)',
  duration: 'Doar timp',
  cardio: 'Distanță și timp',
};

type Variant = [suffix: string, equipment: Equipment, tracking: Tracking];

const VARIANTS = {
  bb: ['Barbell', 'barbell', 'weight'],
  ez: ['EZ Bar', 'barbell', 'weight'],
  tb: ['Trap Bar', 'barbell', 'weight'],
  db: ['Dumbbell', 'dumbbell', 'weight'],
  mc: ['Machine', 'machine', 'weight'],
  cb: ['Cable', 'cable', 'weight'],
  sm: ['Smith Machine', 'smith', 'weight'],
  kb: ['Kettlebell', 'kettlebell', 'weight'],
  bd: ['Band', 'band', 'reps'],
  pl: ['Plate', 'other', 'weight'],
  ot: ['', 'other', 'weight'],
  bw: ['', 'bodyweight', 'reps'],
  plus: ['Weighted', 'bodyweight', 'weighted'],
  help: ['Assisted', 'machine', 'assisted'],
  time: ['', 'bodyweight', 'duration'],
  run: ['', 'other', 'cardio'],
  gym: ['Machine', 'machine', 'cardio'],
} satisfies Record<string, Variant>;

/** name | main muscle | other muscles | variants | Romanian words | steps */
const LIST = `
Bench Press | chest | triceps shoulders | bb db sm mc | împins culcat bancă orizontală | Întinde-te pe bancă, cu tălpile pe podea și omoplații strânși. / Coboară controlat până la mijlocul pieptului, cu coatele la aproximativ 45° de corp. / Împinge până se întind brațele, fără să ridici șezutul de pe bancă.
Incline Bench Press | chest | shoulders triceps | bb db sm mc | împins înclinat bancă înclinată | Pune spătarul la 30-45° și strânge omoplații. / Coboară spre partea de sus a pieptului. / Împinge în sus și puțin spre cap, cu încheieturile drepte.
Decline Bench Press | chest | triceps | bb db sm | împins declinat | Fixează picioarele și întinde-te pe banca declinată. / Coboară spre partea de jos a pieptului. / Împinge până se întind brațele, fără să izbești coatele.
Close Grip Bench Press | triceps | chest shoulders | bb sm | împins priză îngustă | Prinde bara cam la lățimea umerilor. / Coboară spre partea de jos a pieptului, cu coatele aproape de corp. / Împinge simțind tricepsul.
Floor Press | chest | triceps | bb db | împins de pe podea | Întinde-te pe podea, cu genunchii îndoiți. / Coboară până când brațele ating ușor podeaua. / Oprește-te o clipă, apoi împinge.
Chest Press | chest | triceps shoulders | mc cb bd | împins la aparat | Reglează scaunul ca mânerele să fie la nivelul pieptului. / Împinge fără să ridici umerii. / Revino încet, fără să lași greutatea să se sprijine.
Chest Fly | chest | shoulders | db cb mc bd | fluturări deschideri | Ține coatele ușor îndoite pe toată mișcarea. / Deschide brațele până simți întinderea în piept. / Adu mâinile una spre alta ca într-o îmbrățișare.
Incline Chest Fly | chest | shoulders | db cb | fluturări înclinat deschideri | Pune spătarul la aproximativ 30°. / Deschide brațele cu coatele ușor îndoite. / Adu mâinile deasupra pieptului de sus.
Push Up | chest | triceps shoulders core | bw plus | flotări | Pune palmele puțin mai larg decât umerii, cu corpul drept. / Coboară până aproape de podea. / Împinge fără să lași bazinul să cadă.
Incline Push Up | chest | triceps shoulders | bw | flotări înclinate ușoare | Pune mâinile pe o bancă, cu corpul drept. / Coboară pieptul spre bancă. / Împinge până se întind brațele.
Decline Push Up | chest | shoulders triceps | bw | flotări cu picioarele sus | Pune picioarele pe o bancă și palmele pe podea. / Coboară păstrând corpul drept. / Împinge controlat.
Chest Dip | chest | triceps shoulders | bw plus help | flotări la paralele | Sprijină-te pe paralele și apleacă trunchiul puțin în față. / Coboară până când umerii ajung cam la nivelul coatelor. / Împinge în sus fără să te balansezi.
Pullover | chest | back triceps | db cb | pullover peste cap | Ține greutatea deasupra pieptului, cu coatele puțin îndoite. / Coboar-o în spatele capului cât îți permit umerii. / Revino pe același drum.
Deadlift | back | hamstrings glutes forearms | bb db tb sm | îndreptări | Stai cu bara deasupra mijlocului tălpii și prinde-o lângă tibii. / Umflă pieptul, ține spatele drept și împinge podeaua. / Ridică-te până ești drept, apoi coboară bara lipită de picioare.
Rack Pull | back | glutes hamstrings forearms | bb | îndreptări din suport | Pune bara în suport, puțin sub genunchi. / Ține spatele drept și ridică până ești drept. / Coboară controlat pe suport.
Bent Over Row | back | biceps forearms | bb db sm cb | ramat aplecat | Apleacă-te din șold, cu spatele drept. / Trage spre buric, cu coatele pe lângă corp. / Coboară controlat, fără să te ridici cu trunchiul.
Pendlay Row | back | biceps | bb | ramat de pe podea | Ține trunchiul paralel cu podeaua și bara jos. / Trage exploziv spre partea de jos a pieptului. / Lasă bara pe podea după fiecare repetare.
One Arm Row | back | biceps | db cb | ramat cu un braț | Sprijină o mână și un genunchi pe bancă. / Trage cotul spre șold. / Coboară până se întinde brațul, fără să rotești trunchiul.
T Bar Row | back | biceps | ot mc | ramat la bara t | Stai cu bara între picioare și spatele drept. / Trage spre piept strângând omoplații. / Coboară încet.
Seated Row | back | biceps | cb mc bd | ramat din șezut | Stai drept, cu genunchii puțin îndoiți. / Trage mânerul spre buric și strânge omoplații. / Întinde brațele fără să te lași în față.
Chest Supported Row | back | biceps | db mc | ramat cu pieptul sprijinit | Sprijină pieptul pe banca înclinată. / Trage coatele în spate. / Coboară până se întind brațele.
Inverted Row | back | biceps core | bw plus | ramat inversat australian | Atârnă sub o bară fixată la nivelul taliei, cu corpul drept. / Trage pieptul spre bară. / Coboară controlat.
Lat Pulldown | back | biceps | cb mc bd | tracțiuni la aparat helcometru | Prinde bara mai larg decât umerii și fixează coapsele. / Trage spre partea de sus a pieptului, cu coatele în jos. / Revino până se întind brațele.
Close Grip Lat Pulldown | back | biceps | cb | helcometru priză îngustă | Folosește mânerul îngust. / Trage spre piept fără să te lași mult pe spate. / Revino încet, până simți întinderea.
Straight Arm Pulldown | back | triceps | cb bd | tras cu brațele întinse | Stai puțin aplecat, cu brațele aproape întinse. / Trage bara spre coapse din spate, nu din brațe. / Revino până la nivelul capului.
Pull Up | back | biceps forearms | bw plus help | tracțiuni | Atârnă cu palmele înainte, puțin mai larg decât umerii. / Trage până trece bărbia de bară. / Coboară până se întind brațele, fără balans.
Chin Up | back | biceps | bw plus help | tracțiuni priză inversă | Atârnă cu palmele spre tine, la lățimea umerilor. / Trage până trece bărbia de bară. / Coboară controlat.
Back Extension | back | glutes hamstrings | bw plus mc | extensii lombare spate | Reglează perna sub șolduri. / Coboară trunchiul cu spatele drept. / Ridică-te până ești în linie cu picioarele, nu mai sus.
Good Morning | hamstrings | back glutes | bb | aplecări cu bara | Ține bara pe umeri, ca la genuflexiuni. / Împinge șoldurile în spate cu genunchii puțin îndoiți. / Ridică-te când simți întinderea în spatele coapsei.
Shrug | back | forearms | bb db mc sm cb | ridicări de umeri trapez | Ține greutatea cu brațele întinse. / Ridică umerii drept în sus. / Coboară încet, fără să-i rotești.
Overhead Press | shoulders | triceps core | bb db sm mc | presă militară umeri deasupra capului | Ține greutatea la nivelul umerilor și încordează abdomenul. / Împinge drept în sus, până se întind brațele. / Coboară la nivelul bărbiei, fără să arcuiești spatele.
Seated Overhead Press | shoulders | triceps | bb db | presă umeri din șezut | Stai cu spatele sprijinit. / Împinge în sus fără să izbești coatele. / Coboară până la nivelul urechilor.
Arnold Press | shoulders | triceps | db | presă arnold | Pornește cu ganterele în fața umerilor, cu palmele spre tine. / Rotește palmele spre înainte în timp ce împingi. / Revino pe același drum.
Push Press | shoulders | triceps quads | bb db kb | împins cu avânt | Ține bara pe umeri și îndoaie puțin genunchii. / Împinge din picioare și continuă cu brațele. / Coboară bara pe umeri, amortizând din genunchi.
Lateral Raise | shoulders | | db cb mc bd | ridicări laterale | Ține coatele puțin îndoite. / Ridică brațele în lateral până la nivelul umerilor. / Coboară încet, fără avânt.
Front Raise | shoulders | chest | db cb bb pl | ridicări frontale | Ține greutatea în fața coapselor. / Ridică până la nivelul umerilor. / Coboară încet, fără să te lași pe spate.
Reverse Fly | shoulders | back | db cb mc bd | fluturări inverse umăr posterior | Apleacă-te din șold, cu spatele drept. / Deschide brațele în lateral cu coatele puțin îndoite. / Revino încet.
Face Pull | shoulders | back | cb bd | tras spre față | Pune frânghia la nivelul ochilor. / Trage spre față, cu coatele sus și în lateral. / Oprește-te o clipă cu omoplații strânși.
Upright Row | shoulders | back biceps | bb db cb | ramat vertical | Prinde greutatea la lățimea umerilor. / Trage pe lângă corp până la nivelul pieptului. / Oprește-te dacă simți disconfort în umeri.
Landmine Press | shoulders | chest triceps | bb | împins cu bara în colț | Ține capătul barei la umăr. / Împinge în sus și înainte. / Coboară controlat la umăr.
Handstand Push Up | shoulders | triceps core | bw | flotări în mâini | Stai în mâini, cu călcâiele sprijinite de perete. / Coboară capul spre podea. / Împinge până se întind brațele.
Bicep Curl | biceps | forearms | bb ez db cb mc bd | flexii biceps | Ține coatele lipite de corp. / Ridică greutatea fără să miști umerii. / Coboară până se întind brațele.
Hammer Curl | biceps | forearms | db cb | flexii ciocan | Ține palmele față în față. / Ridică fără să rotești încheietura. / Coboară încet.
Incline Curl | biceps | forearms | db | flexii pe banca înclinată | Stai pe banca înclinată la 45-60°, cu brațele atârnate. / Ridică fără să miști coatele. / Coboară până simți întinderea.
Preacher Curl | biceps | forearms | bb ez db mc | flexii la pupitru | Sprijină brațele pe pupitru. / Ridică până aproape de verticală. / Coboară controlat, fără să trântești coatele.
Concentration Curl | biceps | | db | flexii concentrate | Sprijină cotul de interiorul coapsei. / Ridică spre umăr. / Coboară încet până la capăt.
Spider Curl | biceps | | db ez | flexii cu pieptul pe bancă | Sprijină pieptul pe banca înclinată, cu brațele atârnate. / Ridică fără să miști coatele. / Coboară controlat.
Reverse Curl | forearms | biceps | bb ez db cb | flexii priză inversă | Prinde bara cu palmele în jos. / Ridică ținând încheieturile drepte. / Coboară încet.
Wrist Curl | forearms | | bb db cb | flexii încheieturi | Sprijină antebrațele pe coapse, cu palmele în sus. / Îndoaie doar încheieturile. / Coboară până la capăt.
Reverse Wrist Curl | forearms | | bb db | extensii încheieturi | Sprijină antebrațele pe coapse, cu palmele în jos. / Ridică dosul palmei. / Coboară încet.
Farmer's Walk | forearms | back core full | db kb tb | mers cu greutăți fermier | Ridică greutățile cu spatele drept. / Mergi cu pași scurți, cu umerii trași în spate. / Numără pașii ca repetări.
Tricep Pushdown | triceps | | cb bd | extensii triceps la scripete | Ține coatele lipite de corp. / Împinge în jos până se întind brațele. / Revino până la 90°, fără să miști umerii.
Overhead Tricep Extension | triceps | | db cb ez | extensii deasupra capului | Ține greutatea deasupra capului. / Coboar-o în spatele capului, cu coatele apropiate. / Întinde brațele.
Skullcrusher | triceps | | bb ez db | extensii culcat franceză | Întinde-te pe bancă, cu brațele deasupra pieptului. / Coboară greutatea spre frunte, mișcând doar antebrațele. / Întinde brațele.
Tricep Kickback | triceps | | db cb | extensii în spate | Apleacă-te, cu brațul lipit de corp. / Întinde cotul spre spate. / Revino încet.
Tricep Dip | triceps | chest shoulders | bw plus help | flotări la paralele triceps | Ține trunchiul drept și coatele aproape de corp. / Coboară până la 90° în cot. / Împinge în sus.
Bench Dip | triceps | shoulders | bw plus | flotări la bancă | Sprijină palmele pe marginea băncii, în spatele tău. / Coboară până la 90° în cot. / Împinge în sus, cu spatele aproape de bancă.
Diamond Push Up | triceps | chest | bw | flotări diamant | Apropie palmele sub piept, cu degetele mari atinse. / Coboară cu coatele lângă corp. / Împinge păstrând corpul drept.
Squat | quads | glutes hamstrings core | bb db sm kb bw | genuflexiuni | Ține bara pe trapez, cu tălpile la lățimea umerilor. / Coboară până când coapsele sunt cel puțin paralele cu podeaua. / Ridică-te împingând podeaua, cu genunchii în direcția vârfurilor.
Front Squat | quads | glutes core | bb sm | genuflexiuni cu bara în față | Ține bara pe umeri, în față, cu coatele sus. / Coboară cu trunchiul cât mai drept. / Ridică-te fără să lași coatele să cadă.
Goblet Squat | quads | glutes core | db kb | genuflexiuni cu greutatea la piept | Ține greutatea lipită de piept. / Coboară cu genunchii în afară. / Ridică-te păstrând pieptul sus.
Box Squat | quads | glutes hamstrings | bb | genuflexiuni la cutie | Coboară în spate până atingi cutia. / Oprește-te o clipă fără să te relaxezi. / Ridică-te exploziv.
Hack Squat | quads | glutes | mc bb | genuflexiuni hack | Lipește spatele de spătar. / Coboară cât poți fără să ridici bazinul. / Împinge din toată talpa.
Leg Press | quads | glutes hamstrings | mc | presă picioare | Pune tălpile la lățimea umerilor. / Coboară până la aproximativ 90°, cu bazinul lipit de scaun. / Împinge fără să blochezi genunchii.
Leg Extension | quads | | mc cb | extensii picioare | Reglează spătarul ca genunchiul să fie în dreptul axului. / Întinde picioarele și oprește-te o clipă sus. / Coboară încet.
Lunge | quads | glutes hamstrings | bw db bb | fandări | Fă un pas mare în față. / Coboară până când genunchiul din spate aproape atinge podeaua. / Împinge în călcâiul din față și revino.
Walking Lunge | quads | glutes hamstrings | bw db bb | fandări în mers | Fă un pas mare și coboară. / Ridică-te direct în pasul următor. / Ține trunchiul drept.
Reverse Lunge | quads | glutes hamstrings | bw db bb | fandări în spate | Fă un pas în spate și coboară. / Ține greutatea pe piciorul din față. / Revino în picioare.
Bulgarian Split Squat | quads | glutes hamstrings | bw db bb sm | fandări bulgărești | Pune piciorul din spate pe o bancă. / Coboară drept în jos. / Ridică-te împingând în piciorul din față.
Step Up | quads | glutes | bw db bb | urcări pe cutie | Pune toată talpa pe cutie. / Ridică-te doar din piciorul de sus. / Coboară controlat.
Pistol Squat | quads | glutes core | bw plus | genuflexiuni într-un picior | Întinde un picior în față. / Coboară pe celălalt cât poți de jos. / Ridică-te fără să te clatini.
Romanian Deadlift | hamstrings | glutes back | bb db sm kb | îndreptări românești | Pornește din picioare, cu genunchii puțin îndoiți. / Împinge șoldurile în spate și coboară greutatea pe lângă picioare. / Ridică-te când simți întinderea în spatele coapsei.
Stiff Leg Deadlift | hamstrings | glutes back | bb db | îndreptări cu picioarele întinse | Ține genunchii aproape întinși și spatele drept. / Coboară cât îți permite mobilitatea. / Ridică-te din șold.
Single Leg Romanian Deadlift | hamstrings | glutes core | db kb bw | îndreptări într-un picior | Stai pe un picior, cu genunchiul puțin îndoit. / Apleacă-te din șold, cu celălalt picior în spate. / Revino fără să rotești bazinul.
Lying Leg Curl | hamstrings | calves | mc | flexii femurali culcat | Întinde-te cu genunchii puțin în afara băncii. / Trage călcâiele spre șezut. / Coboară încet.
Seated Leg Curl | hamstrings | calves | mc | flexii femurali din șezut | Fixează coapsele sub pernă. / Trage călcâiele în jos și în spate. / Revino încet.
Nordic Curl | hamstrings | glutes | bw | flexii nordice | Stai în genunchi, cu gleznele fixate. / Coboară trunchiul cât mai încet. / Ajută-te cu mâinile ca să revii.
Glute Ham Raise | hamstrings | glutes back | bw plus | ridicări femurali fesieri | Fixează picioarele în aparat. / Coboară trunchiul cu șoldurile întinse. / Revino trăgând din femurali.
Sumo Deadlift | glutes | hamstrings quads back | bb kb | îndreptări sumo | Stai cu picioarele larg și vârfurile în afară. / Prinde bara între picioare, cu pieptul sus. / Ridică-te împingând genunchii în afară.
Hip Thrust | glutes | hamstrings | bb db sm mc | împins din șold podul | Sprijină omoplații de bancă și pune greutatea pe șolduri. / Ridică bazinul până când trunchiul e paralel cu podeaua. / Oprește-te o clipă sus, cu bărbia în piept.
Glute Bridge | glutes | hamstrings | bw bb bd | podul fesieri | Întinde-te pe spate, cu genunchii îndoiți. / Ridică bazinul strângând fesierii. / Coboară încet.
Glute Kickback | glutes | hamstrings | cb mc bw | extensii fesieri în spate | Ține spatele drept. / Împinge călcâiul în spate, din șold. / Revino controlat.
Hip Abduction | glutes | | mc cb bd | abducții picioare în afară | Stai cu spatele lipit de scaun. / Depărtează genunchii. / Revino încet, fără să lași greutatea să cadă.
Hip Adduction | quads | glutes | mc cb | aducții interiorul coapsei | Stai cu spatele lipit de scaun. / Apropie genunchii. / Revino încet.
Standing Calf Raise | calves | | mc db bb sm bw | ridicări pe vârfuri în picioare | Pune vârfurile pe o treaptă. / Ridică-te cât poți de sus. / Coboară călcâiele sub nivelul treptei.
Seated Calf Raise | calves | | mc db | ridicări pe vârfuri din șezut | Pune perna pe genunchi. / Ridică-te pe vârfuri și oprește-te o clipă. / Coboară până simți întinderea.
Calf Press | calves | | mc | gambe la presă | Pune doar vârfurile pe platformă. / Împinge din gleznă, cu genunchii aproape întinși. / Revino încet.
Crunch | core | | bw cb mc | abdomene | Întinde-te cu genunchii îndoiți. / Ridică omoplații de pe podea. / Coboară fără să tragi de cap.
Sit Up | core | | bw plus | ridicări de trunchi | Întinde-te cu genunchii îndoiți. / Ridică trunchiul până la genunchi. / Coboară încet.
Bicycle Crunch | core | | bw | abdomene bicicleta | Ține mâinile la tâmple și ridică picioarele. / Adu cotul spre genunchiul opus. / Alternează fără grabă.
Leg Raise | core | | bw | ridicări de picioare | Întinde-te pe spate, cu mijlocul lipit de podea. / Ridică picioarele până la verticală. / Coboară fără să atingi podeaua.
Hanging Leg Raise | core | forearms | bw plus | ridicări de picioare din atârnat | Atârnă de bară fără balans. / Ridică picioarele până la nivelul șoldurilor. / Coboară controlat.
Hanging Knee Raise | core | forearms | bw | ridicări de genunchi din atârnat | Atârnă de bară. / Trage genunchii spre piept. / Coboară încet.
Ab Wheel | core | shoulders | bw | rola roata abdomen | Stai în genunchi, cu mâinile pe roată. / Întinde-te în față cât poți cu spatele drept. / Revino trăgând din abdomen.
Russian Twist | core | | bw pl db | răsuciri rusești | Stai pe șezut, cu trunchiul lăsat puțin pe spate. / Rotește trunchiul dintr-o parte în alta. / Mișcă umerii, nu doar mâinile.
Side Bend | core | | db cb | aplecări laterale | Ține greutatea într-o mână. / Apleacă-te în lateral. / Revino folosind abdomenul.
Wood Chop | core | shoulders | cb bd | răsuciri diagonale la cablu | Stai în lateral față de cablu. / Trage diagonal, rotind trunchiul. / Revino controlat.
Pallof Press | core | | cb bd | împins antirotație | Stai în lateral față de cablu, cu mânerul la piept. / Întinde brațele fără să te rotești. / Revino la piept.
Plank | core | shoulders | time | scândura | Sprijină-te pe antebrațe și vârfuri. / Ține corpul drept și abdomenul încordat. / Oprește-te când bazinul începe să cadă.
Side Plank | core | | time | scândura laterală | Sprijină-te pe un antebraț. / Ridică bazinul până ești în linie dreaptă. / Schimbă partea.
Wall Sit | quads | glutes | time | scaunul la perete | Sprijină spatele de perete, cu genunchii la 90°. / Ține poziția. / Respiră normal.
Dead Hang | forearms | back | time | atârnat la bară | Atârnă de bară cu brațele întinse. / Ține umerii activi. / Coboară înainte să-ți scape priza.
Hollow Hold | core | | time | poziția hollow | Întinde-te pe spate și lipește mijlocul de podea. / Ridică umerii și picioarele. / Ține poziția.
Mountain Climber | core | cardio shoulders | bw | alpinistul | Stai în poziție de flotare. / Adu pe rând genunchii spre piept. / Ține bazinul jos.
Burpee | full | cardio chest quads | bw | burpees | Coboară în poziție de flotare. / Adu picioarele înapoi sub tine. / Sari cu brațele sus.
Jumping Jack | full | cardio | bw | sărituri cu depărtarea picioarelor | Sari depărtând picioarele și ridicând brațele. / Revino printr-o săritură. / Aterizează moale.
Box Jump | quads | glutes calves | bw | sărituri pe cutie | Stai la un pas de cutie. / Sari și aterizează cu genunchii îndoiți. / Coboară cu pasul, nu sărind.
Clean | full | back quads shoulders | bb db kb | aruncat la piept | Pornește ca la îndreptări. / Trage exploziv și treci coatele pe sub bară. / Prinde bara pe umeri.
Power Clean | full | back quads shoulders | bb | aruncat la piept în putere | Pornește ca la îndreptări. / Trage exploziv când bara trece de genunchi. / Prinde bara pe umeri, cu genunchii puțin îndoiți.
Clean and Jerk | full | shoulders quads | bb | aruncat | Ridică bara la piept. / Îndoaie puțin genunchii și împinge exploziv deasupra capului. / Stabilizează-te înainte să cobori.
Snatch | full | shoulders back quads | bb db kb | smuls | Prinde bara larg. / Trage exploziv, dintr-o singură mișcare. / Prinde bara deasupra capului, cu brațele întinse.
Thruster | full | quads shoulders | bb db kb | genuflexiune cu împins | Coboară într-o genuflexiune cu bara pe umeri. / Ridică-te exploziv. / Continuă mișcarea împingând deasupra capului.
Kettlebell Swing | glutes | hamstrings back core | ot | balans cu kettlebell | Apleacă-te din șold, cu greutatea între picioare. / Împinge șoldurile în față. / Lasă greutatea să urce până la nivelul pieptului.
Turkish Get Up | full | shoulders core | kb db | ridicare turcească | Întinde-te cu greutatea deasupra umărului. / Ridică-te pas cu pas, cu brațul întins. / Coboară pe același drum.
Battle Ropes | full | shoulders cardio | time | frânghii | Stai cu genunchii puțin îndoiți. / Mișcă frânghiile în valuri. / Ține abdomenul încordat.
Jump Rope | cardio | calves | time | sărit coarda | Sari puțin, pe vârfuri. / Rotește coarda din încheieturi. / Ține un ritm constant.
Running | cardio | quads calves | run | alergare afară | Pornește încet. / Ține un ritm la care poți vorbi. / Încheie cu câteva minute de mers.
Treadmill | cardio | quads calves | run | bandă de alergare | Pornește cu câteva minute de mers. / Crește viteza treptat. / Nu te ține de bare.
Walking | cardio | calves | run | mers pe jos plimbare | Mergi într-un ritm vioi. / Ține spatele drept. / Notează distanța și timpul.
Hiking | cardio | quads glutes calves | run | drumeție munte | Ia apă la tine. / Ține un ritm constant la urcare. / Notează distanța și timpul.
Cycling | cardio | quads | run | bicicletă afară | Reglează șaua la înălțimea șoldului. / Ține o cadență constantă. / Notează distanța și timpul.
Stationary Bike | cardio | quads | run | bicicletă staționară | Reglează șaua la înălțimea șoldului. / Ține o cadență constantă. / Schimbă rezistența pe intervale.
Elliptical | cardio | quads glutes | run | bicicletă eliptică | Stai drept. / Împinge și trage cu brațele. / Ține un ritm constant.
Rowing | cardio | back quads | gym | aparat de vâslit | Împinge întâi din picioare, apoi trage cu brațele. / Revino în ordinea inversă. / Ține spatele drept.
Stair Climber | cardio | glutes quads | time | scări stepper | Calcă cu toată talpa. / Nu te sprijini pe bare. / Ține un ritm constant.
Swimming | cardio | back shoulders | run | înot | Încălzește-te cu câteva lungimi ușoare. / Păstrează o respirație regulată. / Notează distanța și timpul.
Yoga | full | core | time | yoga | Alege o secvență potrivită nivelului tău. / Respiră lent. / Notează durata.
Stretching | full | | time | întinderi stretching | Intră încet în fiecare poziție. / Ține 20-40 de secunde. / Nu forța până la durere.
`;

const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/'/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

function read(line: string): Exercise[] {
  const [name = '', muscle, also = '', variants = '', words = '', steps = ''] = line
    .split('|')
    .map((part) => part.trim());
  const codes = variants.split(' ') as (keyof typeof VARIANTS)[];
  return codes.map((code) => {
    const [suffix, equipment, tracking] = VARIANTS[code];
    const full = suffix ? `${name} (${suffix})` : name;
    return {
      id: slug(full),
      name: full,
      muscle: muscle as Muscle,
      also: also.split(' ').filter(Boolean) as Muscle[],
      equipment,
      tracking,
      steps: steps.split(' / '),
      words,
    };
  });
}

export const CATALOG: readonly Exercise[] = LIST.trim()
  .split('\n')
  .flatMap(read)
  .sort((a, b) => a.name.localeCompare(b.name, 'en'));

/** The words of the search: muscles and equipment can be typed in Romanian. */
export const wordsOf = (exercise: Exercise) =>
  [
    exercise.words,
    MUSCLES[exercise.muscle],
    ...exercise.also.map((muscle) => MUSCLES[muscle]),
    EQUIPMENT[exercise.equipment],
  ].join(' ');
