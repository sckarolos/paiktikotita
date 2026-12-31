# ΤΙ? ΠΑΙΚΤΙΚΟΤΗΤΑ;

**Το κουίζ της παρέας**: πόσο ξεδιάντροπα παίζεις;

20 ερωτήσεις σε κάθε παρτίδα (από 36) για DMZ, Red Alert 2, AoE 2, AoE 4, Counter-Strike, Diablo 2, WoW και PUBG, σε 10 γύρους των 2.

## Πώς παίζεται

- Κάθε απάντηση δίνει 0 έως 3 πόντους. Η πιο ξεδιάντροπη δίνει 3, άρα το μέγιστο είναι 60.
- Οι ερωτήσεις και οι απαντήσεις ανακατεύονται σε κάθε παρτίδα.
- Κάθε γύρος δίνει έναν από τους 5 τίτλους και ένα κουτί. Με το πάτημα βγάζει μία εικόνα της παρέας στην τύχη.
- Μετά τους 10 γύρους, τα **αποτελέσματα** δείχνουν την παιχτικότητα και την επίδοση ανά παιχνίδι.
- Η πρόοδος μένει στον browser. Μετά από refresh, το **Συνέχεια** σε γυρίζει εκεί που ήσουν.

## Τοπικά

Δεν χρειάζεται εγκατάσταση. Σέρβιρε τον φάκελο με οποιονδήποτε web server, π.χ.:

```bash
npx http-server -p 8000
```

και άνοιξε το http://localhost:8000. Το `index.html?reset` σβήνει την αποθηκευμένη παρτίδα.
Το `index.html?results` ανοίγει κατευθείαν τα αποτελέσματα με τυχαίο σκορ, για να βλέπεις πώς δείχνουν, και δεν πειράζει την παρτίδα.

## Αλλαγές στο περιεχόμενο

Όλα είναι στο `js/quiz-data.js`:

| Τι | Πού |
|---|---|
| Ερωτήσεις, απαντήσεις και ονόματα της παρέας | `QUIZ_QUESTIONS` (η σειρά των απαντήσεων δίνει τους πόντους: 0, 1, 2, 3) |
| Τίτλοι | `QUIZ_RANKS` (από τη χαμηλότερη παιχτικότητα στην υψηλότερη) |
| Παιχνίδια | `QUIZ_GAMES` (εξώφυλλο `cover` και screenshot `shot`) |
| Εικόνες των κουτιών | `QUIZ_PICS` (από το `img/pics/extras`) |
| Εικόνα των αποτελεσμάτων | `finalImage` στο `QUIZ_MEDIA` (`img/finale.jfif`) |
| Εικόνα κάθε τίτλου στα αποτελέσματα | `image` στο `QUIZ_RANKS` (από το `img/pics/results`) |
| Βίντεο (προαιρετικά) | `QUIZ_MEDIA` |

Όταν αλλάζεις CSS ή JS, άλλαξε και το `?v=...` στο `index.html`, αλλιώς οι browsers μπορεί να δείχνουν την παλιά έκδοση.

## Αρχεία

```
index.html          η σελίδα και η οθόνη φόρτωσης
css/style3.css      η εμφάνιση
js/quiz-data.js     το περιεχόμενο
js/quiz.js          το παιχνίδι: εισαγωγή, ερωτήσεις, βαθμολογία, κουτιά, αποτελέσματα
js/main3.js         οι κύκλοι και τα animations
js/sounds.js        ηχητικά εφέ και μουσική
js/page-loader.js   η οθόνη φόρτωσης
img/games/          οι εικόνες των παιχνιδιών, σε μέγεθος για web
img/pics/           οι αρχικές εικόνες (το παιχνίδι χρησιμοποιεί μόνο όσες είναι στο extras/)
sounds/             η μουσική: «The Most Powerful English Templar War Chant…mp3» (όνομα στο MUSIC_FILE, js/sounds.js).
                    Τα παλιά bgmusic.mp3 και bgmusic.m4a δεν χρησιμοποιούνται, μην τα ανεβάσεις
```

## Credits

- [Cubes Advent Calendar](https://tympanus.net/Development/CubesAdventCalendar/) by [Codrops](https://tympanus.net/codrops/) ([licence](https://tympanus.net/codrops/licensing/))
- [anime.js](https://animejs.com/) by Julian Garnier, [Charming.js](https://github.com/yuanqing/charming) by Yuan Qing
- Loader by [alexruix on Uiverse.io](https://uiverse.io/alexruix/white-cat-50)
- Fonts: Lilita One, M PLUS Rounded 1c, Roboto Condensed (Google Fonts)
