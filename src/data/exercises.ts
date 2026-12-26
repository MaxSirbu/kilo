import { languageNow, type Pair, texts } from '../core/language.ts';
import type { Equipment, Exercise, Muscle, Tracking } from '../core/types.ts';

const MUSCLE_NAMES: Record<Muscle, Pair> = {
  chest: ['Chest', 'Piept'],
  back: ['Back', 'Spate'],
  shoulders: ['Shoulders', 'Umeri'],
  biceps: ['Biceps', 'Biceps'],
  triceps: ['Triceps', 'Triceps'],
  forearms: ['Forearms', 'Antebrațe'],
  core: ['Core', 'Abdomen'],
  quads: ['Quads', 'Cvadriceps'],
  hamstrings: ['Hamstrings', 'Femurali'],
  glutes: ['Glutes', 'Fesieri'],
  calves: ['Calves', 'Gambe'],
  full: ['Full body', 'Tot corpul'],
  cardio: ['Cardio', 'Cardio'],
};
export const MUSCLES = texts(MUSCLE_NAMES);

const EQUIPMENT_NAMES: Record<Equipment, Pair> = {
  barbell: ['Barbell', 'Bară'],
  dumbbell: ['Dumbbell', 'Gantere'],
  machine: ['Machine', 'Aparat'],
  cable: ['Cable', 'Cablu'],
  smith: ['Smith machine', 'Aparat Smith'],
  kettlebell: ['Kettlebell', 'Kettlebell'],
  band: ['Resistance band', 'Bandă elastică'],
  bodyweight: ['Bodyweight', 'Greutatea corpului'],
  other: ['Other', 'Altele'],
};
export const EQUIPMENT = texts(EQUIPMENT_NAMES);

export const TRACKING: Record<Tracking, string> = texts({
  weight: ['Weight and reps', 'Greutate și repetări'],
  reps: ['Reps only', 'Doar repetări'],
  weighted: ['Bodyweight + weight', 'Corp + greutate'],
  assisted: ['Assisted (weight taken off)', 'Cu ajutor (greutate scăzută)'],
  duration: ['Time only', 'Doar timp'],
  cardio: ['Distance and time', 'Distanță și timp'],
});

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

/** name | main muscle | other muscles | variants | Romanian words | steps | steps in Romanian */
const LIST = `
Bench Press | chest | triceps shoulders | bb db sm mc | împins culcat bancă orizontală | Lie on the bench with your feet on the floor and your shoulder blades squeezed together. / Lower under control to the middle of your chest, elbows at about 45° from your body. / Press until your arms are straight, without lifting your hips off the bench. | Întinde-te pe bancă, cu tălpile pe podea și omoplații strânși. / Coboară controlat până la mijlocul pieptului, cu coatele la aproximativ 45° de corp. / Împinge până se întind brațele, fără să ridici șezutul de pe bancă.
Incline Bench Press | chest | shoulders triceps | bb db sm mc | împins înclinat bancă înclinată | Set the backrest to 30-45° and squeeze your shoulder blades together. / Lower towards your upper chest. / Press up and slightly back towards your head, with straight wrists. | Pune spătarul la 30-45° și strânge omoplații. / Coboară spre partea de sus a pieptului. / Împinge în sus și puțin spre cap, cu încheieturile drepte.
Decline Bench Press | chest | triceps | bb db sm | împins declinat | Secure your feet and lie on the decline bench. / Lower towards your lower chest. / Press until your arms are straight, without slamming your elbows. | Fixează picioarele și întinde-te pe banca declinată. / Coboară spre partea de jos a pieptului. / Împinge până se întind brațele, fără să izbești coatele.
Close Grip Bench Press | triceps | chest shoulders | bb sm | împins priză îngustă | Grip the bar at about shoulder width. / Lower towards your lower chest, elbows close to your body. / Press, feeling your triceps work. | Prinde bara cam la lățimea umerilor. / Coboară spre partea de jos a pieptului, cu coatele aproape de corp. / Împinge simțind tricepsul.
Floor Press | chest | triceps | bb db | împins de pe podea | Lie on the floor with your knees bent. / Lower until your upper arms gently touch the floor. / Pause for a moment, then press. | Întinde-te pe podea, cu genunchii îndoiți. / Coboară până când brațele ating ușor podeaua. / Oprește-te o clipă, apoi împinge.
Chest Press | chest | triceps shoulders | mc cb bd | împins la aparat | Set the seat so the handles are at chest height. / Press without raising your shoulders. / Return slowly, without letting the weight rest. | Reglează scaunul ca mânerele să fie la nivelul pieptului. / Împinge fără să ridici umerii. / Revino încet, fără să lași greutatea să se sprijine.
Chest Fly | chest | shoulders | db cb mc bd | fluturări deschideri | Keep your elbows slightly bent through the whole movement. / Open your arms until you feel a stretch in your chest. / Bring your hands together as if hugging someone. | Ține coatele ușor îndoite pe toată mișcarea. / Deschide brațele până simți întinderea în piept. / Adu mâinile una spre alta ca într-o îmbrățișare.
Incline Chest Fly | chest | shoulders | db cb | fluturări înclinat deschideri | Set the backrest to about 30°. / Open your arms with your elbows slightly bent. / Bring your hands together above your upper chest. | Pune spătarul la aproximativ 30°. / Deschide brațele cu coatele ușor îndoite. / Adu mâinile deasupra pieptului de sus.
Push Up | chest | triceps shoulders core | bw plus | flotări | Place your hands slightly wider than your shoulders, body straight. / Lower until you are close to the floor. / Push up without letting your hips sag. | Pune palmele puțin mai larg decât umerii, cu corpul drept. / Coboară până aproape de podea. / Împinge fără să lași bazinul să cadă.
Incline Push Up | chest | triceps shoulders | bw | flotări înclinate ușoare | Place your hands on a bench, body straight. / Lower your chest towards the bench. / Push until your arms are straight. | Pune mâinile pe o bancă, cu corpul drept. / Coboară pieptul spre bancă. / Împinge până se întind brațele.
Decline Push Up | chest | shoulders triceps | bw | flotări cu picioarele sus | Place your feet on a bench and your hands on the floor. / Lower while keeping your body straight. / Push up under control. | Pune picioarele pe o bancă și palmele pe podea. / Coboară păstrând corpul drept. / Împinge controlat.
Chest Dip | chest | triceps shoulders | bw plus help | flotări la paralele | Support yourself on the parallel bars and lean your torso slightly forward. / Lower until your shoulders are about level with your elbows. / Push up without swinging. | Sprijină-te pe paralele și apleacă trunchiul puțin în față. / Coboară până când umerii ajung cam la nivelul coatelor. / Împinge în sus fără să te balansezi.
Pullover | chest | back triceps | db cb | pullover peste cap | Hold the weight above your chest, elbows slightly bent. / Lower it behind your head as far as your shoulders allow. / Return along the same path. | Ține greutatea deasupra pieptului, cu coatele puțin îndoite. / Coboar-o în spatele capului cât îți permit umerii. / Revino pe același drum.
Deadlift | back | hamstrings glutes forearms | bb db tb sm | îndreptări | Stand with the bar over the middle of your feet and grip it next to your shins. / Lift your chest, keep your back straight and push the floor away. / Stand up tall, then lower the bar close to your legs. | Stai cu bara deasupra mijlocului tălpii și prinde-o lângă tibii. / Umflă pieptul, ține spatele drept și împinge podeaua. / Ridică-te până ești drept, apoi coboară bara lipită de picioare.
Rack Pull | back | glutes hamstrings forearms | bb | îndreptări din suport | Set the bar in the rack just below your knees. / Keep your back straight and lift until you stand tall. / Lower it to the rack under control. | Pune bara în suport, puțin sub genunchi. / Ține spatele drept și ridică până ești drept. / Coboară controlat pe suport.
Bent Over Row | back | biceps forearms | bb db sm cb | ramat aplecat | Hinge at the hips with a straight back. / Pull towards your belly button, elbows close to your body. / Lower under control, without raising your torso. | Apleacă-te din șold, cu spatele drept. / Trage spre buric, cu coatele pe lângă corp. / Coboară controlat, fără să te ridici cu trunchiul.
Pendlay Row | back | biceps | bb | ramat de pe podea | Keep your torso parallel to the floor, with the bar on the ground. / Pull explosively towards your lower chest. / Put the bar back on the floor after every rep. | Ține trunchiul paralel cu podeaua și bara jos. / Trage exploziv spre partea de jos a pieptului. / Lasă bara pe podea după fiecare repetare.
One Arm Row | back | biceps | db cb | ramat cu un braț | Support one hand and one knee on the bench. / Pull your elbow towards your hip. / Lower until your arm is straight, without rotating your torso. | Sprijină o mână și un genunchi pe bancă. / Trage cotul spre șold. / Coboară până se întinde brațul, fără să rotești trunchiul.
T Bar Row | back | biceps | ot mc | ramat la bara t | Stand with the bar between your legs and your back straight. / Pull towards your chest, squeezing your shoulder blades. / Lower slowly. | Stai cu bara între picioare și spatele drept. / Trage spre piept strângând omoplații. / Coboară încet.
Seated Row | back | biceps | cb mc bd | ramat din șezut | Sit tall, knees slightly bent. / Pull the handle towards your belly button and squeeze your shoulder blades. / Straighten your arms without leaning forward. | Stai drept, cu genunchii puțin îndoiți. / Trage mânerul spre buric și strânge omoplații. / Întinde brațele fără să te lași în față.
Chest Supported Row | back | biceps | db mc | ramat cu pieptul sprijinit | Rest your chest on the incline bench. / Pull your elbows back. / Lower until your arms are straight. | Sprijină pieptul pe banca înclinată. / Trage coatele în spate. / Coboară până se întind brațele.
Inverted Row | back | biceps core | bw plus | ramat inversat australian | Hang under a bar fixed at waist height, body straight. / Pull your chest to the bar. / Lower under control. | Atârnă sub o bară fixată la nivelul taliei, cu corpul drept. / Trage pieptul spre bară. / Coboară controlat.
Lat Pulldown | back | biceps | cb mc bd | tracțiuni la aparat helcometru | Grip the bar wider than your shoulders and secure your thighs. / Pull towards your upper chest, elbows down. / Return until your arms are straight. | Prinde bara mai larg decât umerii și fixează coapsele. / Trage spre partea de sus a pieptului, cu coatele în jos. / Revino până se întind brațele.
Close Grip Lat Pulldown | back | biceps | cb | helcometru priză îngustă | Use the narrow handle. / Pull towards your chest without leaning far back. / Return slowly until you feel the stretch. | Folosește mânerul îngust. / Trage spre piept fără să te lași mult pe spate. / Revino încet, până simți întinderea.
Straight Arm Pulldown | back | triceps | cb bd | tras cu brațele întinse | Stand leaning slightly forward, arms almost straight. / Pull the bar towards your thighs with your back, not your arms. / Return to head height. | Stai puțin aplecat, cu brațele aproape întinse. / Trage bara spre coapse din spate, nu din brațe. / Revino până la nivelul capului.
Pull Up | back | biceps forearms | bw plus help | tracțiuni | Hang with your palms facing forward, slightly wider than your shoulders. / Pull until your chin passes the bar. / Lower until your arms are straight, without swinging. | Atârnă cu palmele înainte, puțin mai larg decât umerii. / Trage până trece bărbia de bară. / Coboară până se întind brațele, fără balans.
Chin Up | back | biceps | bw plus help | tracțiuni priză inversă | Hang with your palms facing you, at shoulder width. / Pull until your chin passes the bar. / Lower under control. | Atârnă cu palmele spre tine, la lățimea umerilor. / Trage până trece bărbia de bară. / Coboară controlat.
Back Extension | back | glutes hamstrings | bw plus mc | extensii lombare spate | Set the pad below your hips. / Lower your torso with a straight back. / Rise until you are in line with your legs, no higher. | Reglează perna sub șolduri. / Coboară trunchiul cu spatele drept. / Ridică-te până ești în linie cu picioarele, nu mai sus.
Good Morning | hamstrings | back glutes | bb | aplecări cu bara | Hold the bar on your shoulders, as for a squat. / Push your hips back with your knees slightly bent. / Rise when you feel the stretch in your hamstrings. | Ține bara pe umeri, ca la genuflexiuni. / Împinge șoldurile în spate cu genunchii puțin îndoiți. / Ridică-te când simți întinderea în spatele coapsei.
Shrug | back | forearms | bb db mc sm cb | ridicări de umeri trapez | Hold the weight with straight arms. / Raise your shoulders straight up. / Lower slowly, without rolling them. | Ține greutatea cu brațele întinse. / Ridică umerii drept în sus. / Coboară încet, fără să-i rotești.
Overhead Press | shoulders | triceps core | bb db sm mc | presă militară umeri deasupra capului | Hold the weight at shoulder height and brace your core. / Press straight up until your arms are straight. / Lower to chin height, without arching your back. | Ține greutatea la nivelul umerilor și încordează abdomenul. / Împinge drept în sus, până se întind brațele. / Coboară la nivelul bărbiei, fără să arcuiești spatele.
Seated Overhead Press | shoulders | triceps | bb db | presă umeri din șezut | Sit with your back supported. / Press up without slamming your elbows. / Lower to ear height. | Stai cu spatele sprijinit. / Împinge în sus fără să izbești coatele. / Coboară până la nivelul urechilor.
Arnold Press | shoulders | triceps | db | presă arnold | Start with the dumbbells in front of your shoulders, palms facing you. / Turn your palms forward as you press. / Return along the same path. | Pornește cu ganterele în fața umerilor, cu palmele spre tine. / Rotește palmele spre înainte în timp ce împingi. / Revino pe același drum.
Push Press | shoulders | triceps quads | bb db kb | împins cu avânt | Hold the bar on your shoulders and bend your knees slightly. / Drive with your legs and continue with your arms. / Lower the bar to your shoulders, absorbing it with your knees. | Ține bara pe umeri și îndoaie puțin genunchii. / Împinge din picioare și continuă cu brațele. / Coboară bara pe umeri, amortizând din genunchi.
Lateral Raise | shoulders |  | db cb mc bd | ridicări laterale | Keep your elbows slightly bent. / Raise your arms to the sides up to shoulder height. / Lower slowly, without swinging. | Ține coatele puțin îndoite. / Ridică brațele în lateral până la nivelul umerilor. / Coboară încet, fără avânt.
Front Raise | shoulders | chest | db cb bb pl | ridicări frontale | Hold the weight in front of your thighs. / Raise it to shoulder height. / Lower slowly, without leaning back. | Ține greutatea în fața coapselor. / Ridică până la nivelul umerilor. / Coboară încet, fără să te lași pe spate.
Reverse Fly | shoulders | back | db cb mc bd | fluturări inverse umăr posterior | Hinge at the hips with a straight back. / Open your arms to the sides with your elbows slightly bent. / Return slowly. | Apleacă-te din șold, cu spatele drept. / Deschide brațele în lateral cu coatele puțin îndoite. / Revino încet.
Face Pull | shoulders | back | cb bd | tras spre față | Set the rope at eye level. / Pull towards your face, elbows high and out to the sides. / Pause for a moment with your shoulder blades squeezed. | Pune frânghia la nivelul ochilor. / Trage spre față, cu coatele sus și în lateral. / Oprește-te o clipă cu omoplații strânși.
Upright Row | shoulders | back biceps | bb db cb | ramat vertical | Grip the weight at shoulder width. / Pull it along your body up to chest height. / Stop if you feel discomfort in your shoulders. | Prinde greutatea la lățimea umerilor. / Trage pe lângă corp până la nivelul pieptului. / Oprește-te dacă simți disconfort în umeri.
Landmine Press | shoulders | chest triceps | bb | împins cu bara în colț | Hold the end of the bar at your shoulder. / Press up and forward. / Lower to your shoulder under control. | Ține capătul barei la umăr. / Împinge în sus și înainte. / Coboară controlat la umăr.
Handstand Push Up | shoulders | triceps core | bw | flotări în mâini | Stand on your hands with your heels against the wall. / Lower your head towards the floor. / Push until your arms are straight. | Stai în mâini, cu călcâiele sprijinite de perete. / Coboară capul spre podea. / Împinge până se întind brațele.
Bicep Curl | biceps | forearms | bb ez db cb mc bd | flexii biceps | Keep your elbows close to your body. / Lift the weight without moving your shoulders. / Lower until your arms are straight. | Ține coatele lipite de corp. / Ridică greutatea fără să miști umerii. / Coboară până se întind brațele.
Hammer Curl | biceps | forearms | db cb | flexii ciocan | Keep your palms facing each other. / Lift without turning your wrists. / Lower slowly. | Ține palmele față în față. / Ridică fără să rotești încheietura. / Coboară încet.
Incline Curl | biceps | forearms | db | flexii pe banca înclinată | Sit on a bench inclined to 45-60°, arms hanging down. / Lift without moving your elbows. / Lower until you feel the stretch. | Stai pe banca înclinată la 45-60°, cu brațele atârnate. / Ridică fără să miști coatele. / Coboară până simți întinderea.
Preacher Curl | biceps | forearms | bb ez db mc | flexii la pupitru | Rest your arms on the pad. / Lift until your forearms are almost vertical. / Lower under control, without dropping your elbows. | Sprijină brațele pe pupitru. / Ridică până aproape de verticală. / Coboară controlat, fără să trântești coatele.
Concentration Curl | biceps |  | db | flexii concentrate | Rest your elbow on the inside of your thigh. / Lift towards your shoulder. / Lower slowly all the way down. | Sprijină cotul de interiorul coapsei. / Ridică spre umăr. / Coboară încet până la capăt.
Spider Curl | biceps |  | db ez | flexii cu pieptul pe bancă | Rest your chest on the incline bench, arms hanging down. / Lift without moving your elbows. / Lower under control. | Sprijină pieptul pe banca înclinată, cu brațele atârnate. / Ridică fără să miști coatele. / Coboară controlat.
Reverse Curl | forearms | biceps | bb ez db cb | flexii priză inversă | Grip the bar with your palms down. / Lift while keeping your wrists straight. / Lower slowly. | Prinde bara cu palmele în jos. / Ridică ținând încheieturile drepte. / Coboară încet.
Wrist Curl | forearms |  | bb db cb | flexii încheieturi | Rest your forearms on your thighs, palms up. / Bend only your wrists. / Lower all the way down. | Sprijină antebrațele pe coapse, cu palmele în sus. / Îndoaie doar încheieturile. / Coboară până la capăt.
Reverse Wrist Curl | forearms |  | bb db | extensii încheieturi | Rest your forearms on your thighs, palms down. / Raise the back of your hands. / Lower slowly. | Sprijină antebrațele pe coapse, cu palmele în jos. / Ridică dosul palmei. / Coboară încet.
Farmer's Walk | forearms | back core full | db kb tb | mers cu greutăți fermier | Pick up the weights with a straight back. / Walk with short steps, shoulders pulled back. / Count your steps as reps. | Ridică greutățile cu spatele drept. / Mergi cu pași scurți, cu umerii trași în spate. / Numără pașii ca repetări.
Tricep Pushdown | triceps |  | cb bd | extensii triceps la scripete | Keep your elbows close to your body. / Push down until your arms are straight. / Return to 90°, without moving your shoulders. | Ține coatele lipite de corp. / Împinge în jos până se întind brațele. / Revino până la 90°, fără să miști umerii.
Overhead Tricep Extension | triceps |  | db cb ez | extensii deasupra capului | Hold the weight above your head. / Lower it behind your head, elbows close together. / Straighten your arms. | Ține greutatea deasupra capului. / Coboar-o în spatele capului, cu coatele apropiate. / Întinde brațele.
Skullcrusher | triceps |  | bb ez db | extensii culcat franceză | Lie on the bench with your arms above your chest. / Lower the weight towards your forehead, moving only your forearms. / Straighten your arms. | Întinde-te pe bancă, cu brațele deasupra pieptului. / Coboară greutatea spre frunte, mișcând doar antebrațele. / Întinde brațele.
Tricep Kickback | triceps |  | db cb | extensii în spate | Lean forward with your upper arm close to your body. / Straighten your elbow backwards. / Return slowly. | Apleacă-te, cu brațul lipit de corp. / Întinde cotul spre spate. / Revino încet.
Tricep Dip | triceps | chest shoulders | bw plus help | flotări la paralele triceps | Keep your torso upright and your elbows close to your body. / Lower until your elbows are at 90°. / Push up. | Ține trunchiul drept și coatele aproape de corp. / Coboară până la 90° în cot. / Împinge în sus.
Bench Dip | triceps | shoulders | bw plus | flotări la bancă | Place your hands on the edge of the bench behind you. / Lower until your elbows are at 90°. / Push up, keeping your back close to the bench. | Sprijină palmele pe marginea băncii, în spatele tău. / Coboară până la 90° în cot. / Împinge în sus, cu spatele aproape de bancă.
Diamond Push Up | triceps | chest | bw | flotări diamant | Bring your hands together under your chest, thumbs touching. / Lower with your elbows next to your body. / Push up while keeping your body straight. | Apropie palmele sub piept, cu degetele mari atinse. / Coboară cu coatele lângă corp. / Împinge păstrând corpul drept.
Squat | quads | glutes hamstrings core | bb db sm kb bw | genuflexiuni | Hold the bar on your upper back, feet at shoulder width. / Lower until your thighs are at least parallel to the floor. / Stand up by pushing the floor away, knees in line with your toes. | Ține bara pe trapez, cu tălpile la lățimea umerilor. / Coboară până când coapsele sunt cel puțin paralele cu podeaua. / Ridică-te împingând podeaua, cu genunchii în direcția vârfurilor.
Front Squat | quads | glutes core | bb sm | genuflexiuni cu bara în față | Hold the bar on the front of your shoulders, elbows high. / Lower with your torso as upright as possible. / Stand up without letting your elbows drop. | Ține bara pe umeri, în față, cu coatele sus. / Coboară cu trunchiul cât mai drept. / Ridică-te fără să lași coatele să cadă.
Goblet Squat | quads | glutes core | db kb | genuflexiuni cu greutatea la piept | Hold the weight against your chest. / Lower with your knees out. / Stand up while keeping your chest high. | Ține greutatea lipită de piept. / Coboară cu genunchii în afară. / Ridică-te păstrând pieptul sus.
Box Squat | quads | glutes hamstrings | bb | genuflexiuni la cutie | Sit back until you touch the box. / Pause for a moment without relaxing. / Stand up explosively. | Coboară în spate până atingi cutia. / Oprește-te o clipă fără să te relaxezi. / Ridică-te exploziv.
Hack Squat | quads | glutes | mc bb | genuflexiuni hack | Press your back against the backrest. / Lower as far as you can without lifting your hips. / Push through your whole foot. | Lipește spatele de spătar. / Coboară cât poți fără să ridici bazinul. / Împinge din toată talpa.
Leg Press | quads | glutes hamstrings | mc | presă picioare | Place your feet at shoulder width. / Lower to about 90°, hips against the seat. / Push without locking your knees. | Pune tălpile la lățimea umerilor. / Coboară până la aproximativ 90°, cu bazinul lipit de scaun. / Împinge fără să blochezi genunchii.
Leg Extension | quads |  | mc cb | extensii picioare | Set the backrest so your knee lines up with the pivot. / Straighten your legs and pause for a moment at the top. / Lower slowly. | Reglează spătarul ca genunchiul să fie în dreptul axului. / Întinde picioarele și oprește-te o clipă sus. / Coboară încet.
Lunge | quads | glutes hamstrings | bw db bb | fandări | Take a big step forward. / Lower until your back knee almost touches the floor. / Push through your front heel and return. | Fă un pas mare în față. / Coboară până când genunchiul din spate aproape atinge podeaua. / Împinge în călcâiul din față și revino.
Walking Lunge | quads | glutes hamstrings | bw db bb | fandări în mers | Take a big step and lower yourself. / Rise straight into the next step. / Keep your torso upright. | Fă un pas mare și coboară. / Ridică-te direct în pasul următor. / Ține trunchiul drept.
Reverse Lunge | quads | glutes hamstrings | bw db bb | fandări în spate | Step back and lower yourself. / Keep your weight on your front leg. / Return to standing. | Fă un pas în spate și coboară. / Ține greutatea pe piciorul din față. / Revino în picioare.
Bulgarian Split Squat | quads | glutes hamstrings | bw db bb sm | fandări bulgărești | Place your back foot on a bench. / Lower straight down. / Rise by pushing through your front foot. | Pune piciorul din spate pe o bancă. / Coboară drept în jos. / Ridică-te împingând în piciorul din față.
Step Up | quads | glutes | bw db bb | urcări pe cutie | Place your whole foot on the box. / Rise using only the top leg. / Lower under control. | Pune toată talpa pe cutie. / Ridică-te doar din piciorul de sus. / Coboară controlat.
Pistol Squat | quads | glutes core | bw plus | genuflexiuni într-un picior | Extend one leg in front of you. / Lower on the other one as far as you can. / Stand up without wobbling. | Întinde un picior în față. / Coboară pe celălalt cât poți de jos. / Ridică-te fără să te clatini.
Romanian Deadlift | hamstrings | glutes back | bb db sm kb | îndreptări românești | Start standing, knees slightly bent. / Push your hips back and lower the weight along your legs. / Rise when you feel the stretch in your hamstrings. | Pornește din picioare, cu genunchii puțin îndoiți. / Împinge șoldurile în spate și coboară greutatea pe lângă picioare. / Ridică-te când simți întinderea în spatele coapsei.
Stiff Leg Deadlift | hamstrings | glutes back | bb db | îndreptări cu picioarele întinse | Keep your knees almost straight and your back flat. / Lower as far as your mobility allows. / Rise from your hips. | Ține genunchii aproape întinși și spatele drept. / Coboară cât îți permite mobilitatea. / Ridică-te din șold.
Single Leg Romanian Deadlift | hamstrings | glutes core | db kb bw | îndreptări într-un picior | Stand on one leg, knee slightly bent. / Hinge at the hips with your other leg behind you. / Return without rotating your hips. | Stai pe un picior, cu genunchiul puțin îndoit. / Apleacă-te din șold, cu celălalt picior în spate. / Revino fără să rotești bazinul.
Lying Leg Curl | hamstrings | calves | mc | flexii femurali culcat | Lie down with your knees slightly off the bench. / Pull your heels towards your glutes. / Lower slowly. | Întinde-te cu genunchii puțin în afara băncii. / Trage călcâiele spre șezut. / Coboară încet.
Seated Leg Curl | hamstrings | calves | mc | flexii femurali din șezut | Secure your thighs under the pad. / Pull your heels down and back. / Return slowly. | Fixează coapsele sub pernă. / Trage călcâiele în jos și în spate. / Revino încet.
Nordic Curl | hamstrings | glutes | bw | flexii nordice | Kneel with your ankles secured. / Lower your torso as slowly as you can. / Help yourself back up with your hands. | Stai în genunchi, cu gleznele fixate. / Coboară trunchiul cât mai încet. / Ajută-te cu mâinile ca să revii.
Glute Ham Raise | hamstrings | glutes back | bw plus | ridicări femurali fesieri | Secure your feet in the machine. / Lower your torso with your hips extended. / Return by pulling with your hamstrings. | Fixează picioarele în aparat. / Coboară trunchiul cu șoldurile întinse. / Revino trăgând din femurali.
Sumo Deadlift | glutes | hamstrings quads back | bb kb | îndreptări sumo | Stand with your feet wide and your toes pointing out. / Grip the bar between your legs, chest high. / Stand up while pushing your knees out. | Stai cu picioarele larg și vârfurile în afară. / Prinde bara între picioare, cu pieptul sus. / Ridică-te împingând genunchii în afară.
Hip Thrust | glutes | hamstrings | bb db sm mc | împins din șold podul | Rest your shoulder blades on the bench and place the weight on your hips. / Raise your hips until your torso is parallel to the floor. / Pause at the top, chin tucked in. | Sprijină omoplații de bancă și pune greutatea pe șolduri. / Ridică bazinul până când trunchiul e paralel cu podeaua. / Oprește-te o clipă sus, cu bărbia în piept.
Glute Bridge | glutes | hamstrings | bw bb bd | podul fesieri | Lie on your back with your knees bent. / Raise your hips while squeezing your glutes. / Lower slowly. | Întinde-te pe spate, cu genunchii îndoiți. / Ridică bazinul strângând fesierii. / Coboară încet.
Glute Kickback | glutes | hamstrings | cb mc bw | extensii fesieri în spate | Keep your back straight. / Push your heel back from the hip. / Return under control. | Ține spatele drept. / Împinge călcâiul în spate, din șold. / Revino controlat.
Hip Abduction | glutes |  | mc cb bd | abducții picioare în afară | Sit with your back against the seat. / Push your knees apart. / Return slowly, without letting the weight drop. | Stai cu spatele lipit de scaun. / Depărtează genunchii. / Revino încet, fără să lași greutatea să cadă.
Hip Adduction | quads | glutes | mc cb | aducții interiorul coapsei | Sit with your back against the seat. / Bring your knees together. / Return slowly. | Stai cu spatele lipit de scaun. / Apropie genunchii. / Revino încet.
Standing Calf Raise | calves |  | mc db bb sm bw | ridicări pe vârfuri în picioare | Place the balls of your feet on a step. / Rise as high as you can. / Lower your heels below the step. | Pune vârfurile pe o treaptă. / Ridică-te cât poți de sus. / Coboară călcâiele sub nivelul treptei.
Seated Calf Raise | calves |  | mc db | ridicări pe vârfuri din șezut | Place the pad on your knees. / Rise onto your toes and pause for a moment. / Lower until you feel the stretch. | Pune perna pe genunchi. / Ridică-te pe vârfuri și oprește-te o clipă. / Coboară până simți întinderea.
Calf Press | calves |  | mc | gambe la presă | Place only the balls of your feet on the platform. / Push from your ankles, knees almost straight. / Return slowly. | Pune doar vârfurile pe platformă. / Împinge din gleznă, cu genunchii aproape întinși. / Revino încet.
Crunch | core |  | bw cb mc | abdomene | Lie down with your knees bent. / Lift your shoulder blades off the floor. / Lower without pulling on your head. | Întinde-te cu genunchii îndoiți. / Ridică omoplații de pe podea. / Coboară fără să tragi de cap.
Sit Up | core |  | bw plus | ridicări de trunchi | Lie down with your knees bent. / Raise your torso to your knees. / Lower slowly. | Întinde-te cu genunchii îndoiți. / Ridică trunchiul până la genunchi. / Coboară încet.
Bicycle Crunch | core |  | bw | abdomene bicicleta | Keep your hands at your temples and lift your legs. / Bring your elbow to the opposite knee. / Alternate without rushing. | Ține mâinile la tâmple și ridică picioarele. / Adu cotul spre genunchiul opus. / Alternează fără grabă.
Leg Raise | core |  | bw | ridicări de picioare | Lie on your back with your lower back against the floor. / Raise your legs until they are vertical. / Lower without touching the floor. | Întinde-te pe spate, cu mijlocul lipit de podea. / Ridică picioarele până la verticală. / Coboară fără să atingi podeaua.
Hanging Leg Raise | core | forearms | bw plus | ridicări de picioare din atârnat | Hang from the bar without swinging. / Raise your legs to hip height. / Lower under control. | Atârnă de bară fără balans. / Ridică picioarele până la nivelul șoldurilor. / Coboară controlat.
Hanging Knee Raise | core | forearms | bw | ridicări de genunchi din atârnat | Hang from the bar. / Pull your knees towards your chest. / Lower slowly. | Atârnă de bară. / Trage genunchii spre piept. / Coboară încet.
Ab Wheel | core | shoulders | bw | rola roata abdomen | Kneel with your hands on the wheel. / Roll forward as far as you can with a straight back. / Return by pulling with your abs. | Stai în genunchi, cu mâinile pe roată. / Întinde-te în față cât poți cu spatele drept. / Revino trăgând din abdomen.
Russian Twist | core |  | bw pl db | răsuciri rusești | Sit with your torso leaning slightly back. / Rotate your torso from side to side. / Move your shoulders, not just your hands. | Stai pe șezut, cu trunchiul lăsat puțin pe spate. / Rotește trunchiul dintr-o parte în alta. / Mișcă umerii, nu doar mâinile.
Side Bend | core |  | db cb | aplecări laterale | Hold the weight in one hand. / Bend to the side. / Return using your abs. | Ține greutatea într-o mână. / Apleacă-te în lateral. / Revino folosind abdomenul.
Wood Chop | core | shoulders | cb bd | răsuciri diagonale la cablu | Stand sideways to the cable. / Pull diagonally, rotating your torso. / Return under control. | Stai în lateral față de cablu. / Trage diagonal, rotind trunchiul. / Revino controlat.
Pallof Press | core |  | cb bd | împins antirotație | Stand sideways to the cable, with the handle at your chest. / Straighten your arms without rotating. / Return to your chest. | Stai în lateral față de cablu, cu mânerul la piept. / Întinde brațele fără să te rotești. / Revino la piept.
Plank | core | shoulders | time | scândura | Support yourself on your forearms and toes. / Keep your body straight and your core tight. / Stop when your hips start to sag. | Sprijină-te pe antebrațe și vârfuri. / Ține corpul drept și abdomenul încordat. / Oprește-te când bazinul începe să cadă.
Side Plank | core |  | time | scândura laterală | Support yourself on one forearm. / Raise your hips until your body is in a straight line. / Switch sides. | Sprijină-te pe un antebraț. / Ridică bazinul până ești în linie dreaptă. / Schimbă partea.
Wall Sit | quads | glutes | time | scaunul la perete | Rest your back against the wall, knees at 90°. / Hold the position. / Breathe normally. | Sprijină spatele de perete, cu genunchii la 90°. / Ține poziția. / Respiră normal.
Dead Hang | forearms | back | time | atârnat la bară | Hang from the bar with straight arms. / Keep your shoulders active. / Come down before your grip slips. | Atârnă de bară cu brațele întinse. / Ține umerii activi. / Coboară înainte să-ți scape priza.
Hollow Hold | core |  | time | poziția hollow | Lie on your back and press your lower back into the floor. / Raise your shoulders and legs. / Hold the position. | Întinde-te pe spate și lipește mijlocul de podea. / Ridică umerii și picioarele. / Ține poziția.
Mountain Climber | core | cardio shoulders | bw | alpinistul | Start in a push-up position. / Bring your knees to your chest one at a time. / Keep your hips low. | Stai în poziție de flotare. / Adu pe rând genunchii spre piept. / Ține bazinul jos.
Burpee | full | cardio chest quads | bw | burpees | Drop into a push-up position. / Bring your feet back under you. / Jump with your arms up. | Coboară în poziție de flotare. / Adu picioarele înapoi sub tine. / Sari cu brațele sus.
Jumping Jack | full | cardio | bw | sărituri cu depărtarea picioarelor | Jump while spreading your legs and raising your arms. / Jump back to the start. / Land softly. | Sari depărtând picioarele și ridicând brațele. / Revino printr-o săritură. / Aterizează moale.
Box Jump | quads | glutes calves | bw | sărituri pe cutie | Stand one step away from the box. / Jump and land with your knees bent. / Step down, do not jump. | Stai la un pas de cutie. / Sari și aterizează cu genunchii îndoiți. / Coboară cu pasul, nu sărind.
Clean | full | back quads shoulders | bb db kb | aruncat la piept | Start as in a deadlift. / Pull explosively and drive your elbows under the bar. / Catch the bar on your shoulders. | Pornește ca la îndreptări. / Trage exploziv și treci coatele pe sub bară. / Prinde bara pe umeri.
Power Clean | full | back quads shoulders | bb | aruncat la piept în putere | Start as in a deadlift. / Pull explosively when the bar passes your knees. / Catch the bar on your shoulders, knees slightly bent. | Pornește ca la îndreptări. / Trage exploziv când bara trece de genunchi. / Prinde bara pe umeri, cu genunchii puțin îndoiți.
Clean and Jerk | full | shoulders quads | bb | aruncat | Bring the bar to your shoulders. / Bend your knees slightly and drive the bar explosively overhead. / Stabilize before you lower it. | Ridică bara la piept. / Îndoaie puțin genunchii și împinge exploziv deasupra capului. / Stabilizează-te înainte să cobori.
Snatch | full | shoulders back quads | bb db kb | smuls | Grip the bar wide. / Pull explosively in a single movement. / Catch the bar overhead with straight arms. | Prinde bara larg. / Trage exploziv, dintr-o singură mișcare. / Prinde bara deasupra capului, cu brațele întinse.
Thruster | full | quads shoulders | bb db kb | genuflexiune cu împins | Lower into a squat with the bar on your shoulders. / Stand up explosively. / Continue the movement by pressing overhead. | Coboară într-o genuflexiune cu bara pe umeri. / Ridică-te exploziv. / Continuă mișcarea împingând deasupra capului.
Kettlebell Swing | glutes | hamstrings back core | ot | balans cu kettlebell | Hinge at the hips with the weight between your legs. / Drive your hips forward. / Let the weight rise to chest height. | Apleacă-te din șold, cu greutatea între picioare. / Împinge șoldurile în față. / Lasă greutatea să urce până la nivelul pieptului.
Turkish Get Up | full | shoulders core | kb db | ridicare turcească | Lie down with the weight above your shoulder. / Get up step by step, arm straight. / Go down along the same path. | Întinde-te cu greutatea deasupra umărului. / Ridică-te pas cu pas, cu brațul întins. / Coboară pe același drum.
Battle Ropes | full | shoulders cardio | time | frânghii | Stand with your knees slightly bent. / Move the ropes in waves. / Keep your core tight. | Stai cu genunchii puțin îndoiți. / Mișcă frânghiile în valuri. / Ține abdomenul încordat.
Jump Rope | cardio | calves | time | sărit coarda | Take small jumps on your toes. / Turn the rope from your wrists. / Keep a steady pace. | Sari puțin, pe vârfuri. / Rotește coarda din încheieturi. / Ține un ritm constant.
Running | cardio | quads calves | run | alergare afară | Start slowly. / Keep a pace at which you can talk. / Finish with a few minutes of walking. | Pornește încet. / Ține un ritm la care poți vorbi. / Încheie cu câteva minute de mers.
Treadmill | cardio | quads calves | run | bandă de alergare | Start with a few minutes of walking. / Increase the speed gradually. / Do not hold on to the rails. | Pornește cu câteva minute de mers. / Crește viteza treptat. / Nu te ține de bare.
Walking | cardio | calves | run | mers pe jos plimbare | Walk at a brisk pace. / Keep your back straight. / Log the distance and the time. | Mergi într-un ritm vioi. / Ține spatele drept. / Notează distanța și timpul.
Hiking | cardio | quads glutes calves | run | drumeție munte | Take water with you. / Keep a steady pace uphill. / Log the distance and the time. | Ia apă la tine. / Ține un ritm constant la urcare. / Notează distanța și timpul.
Cycling | cardio | quads | run | bicicletă afară | Set the saddle at hip height. / Keep a steady cadence. / Log the distance and the time. | Reglează șaua la înălțimea șoldului. / Ține o cadență constantă. / Notează distanța și timpul.
Stationary Bike | cardio | quads | run | bicicletă staționară | Set the saddle at hip height. / Keep a steady cadence. / Change the resistance in intervals. | Reglează șaua la înălțimea șoldului. / Ține o cadență constantă. / Schimbă rezistența pe intervale.
Elliptical | cardio | quads glutes | run | bicicletă eliptică | Stand tall. / Push and pull with your arms. / Keep a steady pace. | Stai drept. / Împinge și trage cu brațele. / Ține un ritm constant.
Rowing | cardio | back quads | gym | aparat de vâslit | Push with your legs first, then pull with your arms. / Return in the reverse order. / Keep your back straight. | Împinge întâi din picioare, apoi trage cu brațele. / Revino în ordinea inversă. / Ține spatele drept.
Stair Climber | cardio | glutes quads | time | scări stepper | Step with your whole foot. / Do not lean on the rails. / Keep a steady pace. | Calcă cu toată talpa. / Nu te sprijini pe bare. / Ține un ritm constant.
Swimming | cardio | back shoulders | run | înot | Warm up with a few easy lengths. / Keep your breathing regular. / Log the distance and the time. | Încălzește-te cu câteva lungimi ușoare. / Păstrează o respirație regulată. / Notează distanța și timpul.
Yoga | full | core | time | yoga | Choose a sequence that suits your level. / Breathe slowly. / Log the duration. | Alege o secvență potrivită nivelului tău. / Respiră lent. / Notează durata.
Stretching | full |  | time | întinderi stretching | Ease into each position slowly. / Hold for 20-40 seconds. / Do not push into pain. | Intră încet în fiecare poziție. / Ține 20-40 de secunde. / Nu forța până la durere.
`;

const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/'/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const romanianSteps = new Map<string, string[]>();

function read(line: string): Exercise[] {
  const [name = '', muscle, also = '', variants = '', words = '', steps = '', romanian = ''] = line
    .split('|')
    .map((part) => part.trim());
  const codes = variants.split(' ') as (keyof typeof VARIANTS)[];
  return codes.map((code) => {
    const [suffix, equipment, tracking] = VARIANTS[code];
    const full = suffix ? `${name} (${suffix})` : name;
    const id = slug(full);
    romanianSteps.set(id, romanian.split(' / '));
    return {
      id,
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

/** How the exercise is done, in the language of the app. */
export const stepsOf = ({ id, steps }: Exercise) =>
  languageNow() === 'ro' ? (romanianSteps.get(id) ?? steps) : steps;

/** Short names that people type and that are not in the names of the muscles. */
const NICKNAMES: Partial<Record<Muscle, string>> = {
  chest: 'pecs',
  back: 'lats traps',
  shoulders: 'delts',
  core: 'abs',
};

/** The words of the search: muscles and equipment can be typed in both languages. */
export const wordsOf = (exercise: Exercise) =>
  [
    exercise.words,
    NICKNAMES[exercise.muscle] ?? '',
    ...[exercise.muscle, ...exercise.also].flatMap((muscle) => MUSCLE_NAMES[muscle]),
    ...EQUIPMENT_NAMES[exercise.equipment],
  ].join(' ');
