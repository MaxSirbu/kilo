<p align="center">
  <img src="docs/icon.png" width="112" alt="Iconița Kilo">
</p>

<h1 align="center">Kilo</h1>

<p align="center">
  Antrenamente și calorii într-o singură aplicație de Android.<br>
  Fără cont, fără server, fără abonament: tot ce scrii rămâne pe telefon.
</p>

<p align="center">
  <img src="docs/screens/today.png" width="24%" alt="Ziua de azi: caloriile rămase, macronutrienții și mesele">
  <img src="docs/screens/workout.png" width="24%" alt="Un antrenament în curs, cu seriile făcute și pauza dintre ele">
  <img src="docs/screens/exercise.png" width="24%" alt="Pagina unui exercițiu, cu imaginea mișcării și mușchii lucrați">
  <img src="docs/screens/progress.png" width="24%" alt="Progresul: antrenamente și volum pe săptămână">
</p>

## Ce știe să facă

### Antrenamente, în stilul Strong

- Tabelul de serii arată ce ai ridicat data trecută lângă ce ai de ridicat acum. Dacă repeți la fel,
  o serie se notează cu o singură apăsare.
- Tastatură proprie, cu pașii unui disc și cu discurile de pus pe bară.
- Pauză între serii, cu numărătoare în notificări și alarmă care sună și cu ecranul stins.
- Șabloane, superserii, serii de încălzire, drop set și până la epuizare, note.
- 277 de exerciții cu nume ca în Strong, imagini pentru 221 dintre ele și desenul mușchilor lucrați.
  Căutarea înțelege și română: „piept”, „gantere”, „spate”. Poți adăuga exercițiile tale.
- Recorduri, 1RM estimat, istoric și grafice pentru fiecare exercițiu.

### Calorii

- Ținta de calorii și macronutrienți se calculează din vârstă, înălțime, greutate, mișcare și scop,
  cu formula Mifflin-St Jeor. O poți scrie și de mână. Este o estimare, nu un sfat medical.
- Cod de bare: produsele ambalate vin din Open Food Facts, apoi rămân pe telefon.
- Listă de alimente de bază în română, care merge fără internet.
- Rețete cu porții, mese salvate, masa de ieri copiată dintr-o apăsare.

### Progres

- Antrenamente, volum și calorii pe săptămâni, mușchii lucrați în ultimele 7 zile.
- Greutate și măsurători ale corpului.
- Copie completă într-un fișier și înapoi, plus antrenamentele ca tabel CSV.

<p align="center">
  <img src="docs/screens/food.png" width="24%" alt="Căutarea unui aliment">
  <img src="docs/screens/amount.png" width="24%" alt="Alegerea cantității, cu valorile nutritive">
  <img src="docs/screens/history.png" width="24%" alt="Istoricul antrenamentelor, cu calendarul lunii">
  <img src="docs/screens/dark.png" width="24%" alt="Tema întunecată">
</p>

Persoana din capturi nu există; datele ei sunt inventate de `src/dev/demo.ts`.

## Instalare

Aplicația cere Android 8 sau mai nou.

1. Deschide pe telefon [ultima versiune](https://github.com/MaxSirbu/kilo/releases/latest) și descarcă
   fișierul `.apk`.
2. Deschide fișierul. Prima dată Android întreabă dacă browserul are voie să instaleze aplicații.

De aici înainte se actualizează singură. Când o deschizi, te anunță dacă a apărut o versiune nouă pe
GitHub; prima dată îi dai voie să instaleze. După aceea, pe Android 12 sau mai nou, caută și instalează
singură de două ori pe zi, prin Wi-Fi, numai când nu o folosești și nu ai un antrenament în curs. Pe
Android 8–11, telefonul cere confirmarea ta la fiecare versiune. Poți căuta și din Setări.

## Cum se construiește

Ai nevoie de Node 24, JDK 21 și Android SDK 37.

```sh
npm install
npm run pictures            # aduce imaginile exercițiilor, vezi mai jos
npm run dev                 # în browser, la http://localhost:5230
npm run android -- debug    # APK de test, în release/
```

`http://localhost:5230/?demo` umple aplicația cu datele din capturi. Șterge tot ce era în ea, dar numai
în browser.

Pentru un APK semnat, pune cheia ta în `android/keystore.properties`, apoi rulează `npm run android`:

```properties
storeFile=kilo.keystore
alias=kilo
password=…
```

Fișierele cheii nu ajung în git. Păstrează-le: fără ele, o versiune nouă nu se mai poate instala peste
cea veche.

### O versiune nouă

`npm run release -- 1.1.0` verifică totul, face APK-ul semnat și trimite pe GitHub commitul și
eticheta. Apoi publici acolo versiunea cu cele două fișiere din `release/`: `kilo-1.1.0.apk` și
`latest.json`. Al doilea spune telefoanelor ce versiune este, cât are fișierul și ce sumă SHA-256.
Fără el, aplicațiile instalate nu află de versiunea nouă.

## Cum este făcut

```
src/core/     calcule fără ecran și fără bază de date: 1RM, discuri, recorduri, calorii, ținte
src/data/     ce se salvează pe telefon, antrenamentul în curs, copia de siguranță, listele
src/native/   ce știe telefonul: alarmă, vibrații, scanner, fișiere
src/ui/       piesele: pagini, foi, câmpuri, grafice, desenul corpului
src/screens/  ecranele
android/      aplicația Android și alarma de pauză (Java)
test/         teste pentru calcule, salvare, mese și liste
```

React, TypeScript și Vite, împachetate cu Capacitor. Datele stau în IndexedDB. Antrenamentul în curs se
scrie la fiecare schimbare, deci nu se pierde dacă telefonul închide aplicația.

**Alarma de pauză** nu depinde de pagină: Android oprește cronometrele din ea când se stinge ecranul.
Pagina dă telefonului ora la care se termină pauza, iar `AlarmManager` sună exact atunci. Cât timp te
uiți la aplicație, sună și vibrează fără să mai acopere ecranul cu o notificare.

**Ce iese din telefon**: codul scanat sau numele căutat în Open Food Facts, și numai când cauți acolo.
Pentru actualizări, aplicația citește versiunea nouă de pe GitHub, fără să trimită ceva din datele tale.
Copia automată a telefonului în cloud este oprită pentru aplicație.

```sh
npm test
npm run typecheck
npm run lint
```

## Imagini și date ale altora

- Imaginile exercițiilor: [Exercise data by RepDB (repdb.co)](https://repdb.co). Se pot folosi în
  aplicații cu această mențiune, dar nu se pot republica, așa că nu sunt în depozit.
- Produsele ambalate: [Open Food Facts](https://world.openfoodfacts.org), licența ODbL.
- Desenul corpului: [react-native-body-highlighter](https://github.com/HichamELBSI/react-native-body-highlighter), MIT.
- Iconițele: [Material Symbols](https://github.com/google/material-design-icons), Apache 2.0.

Detalii în [THIRD-PARTY.md](THIRD-PARTY.md). Kilo nu are legătură cu aplicația Strong. Codul este liber,
sub [licența MIT](LICENSE).
