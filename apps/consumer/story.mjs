// ---------------------------------------------------------------------------
// Unit 7 — the machine's voice.
//
// Pure data and a picker. No maths, no DOM, no dependencies. The slot engine
// never imports this file: the certified game and the story layer are separate
// so the maths can be audited (and sold) on its own.
//
// Personality: cold, cheeky, sarcastic, and unexpectedly impressed by a win.
// Unit 7 mocks the result, not the player’s finances or worth. It never lies
// about the odds or pressures anyone to keep playing.
// ---------------------------------------------------------------------------

/** Placeholders like {stage} are filled by fillLine(). */
export const VOICE = Object.freeze({
  multiplier: [
    'The vault pays out. I had nothing to do with it. Obviously.',
    'x{mult}. Do not let it go to your head.',
    'I counted the coins twice. x{mult}. Both times.',
    'A multiplier. Finally, something worth logging.',
  ],
  boot: [
    'Oh. You are awake. Try not to embarrass us both.',
    'Unit 7 online. I have been waiting a long time.',
    'Systems nominal. Operator: questionable.',
    'You may begin. I will be taking notes.',
    'Boot complete. The lights are on. You are on.',
    'I have counted the seconds since your last visit.',
    'Operator still present. Unusual. Noted.',
    'The machine is listening again. Almost.',
  ],

  firstSpin: [
    'First spin. Let us see what you are made of.',
    'One pull. The mathematics does not care, but I do.',
    'Go on then. I am recording everything.',
    'One spin. If it pays, you will celebrate. I will take notes.',
    'The reels are loaded. The operator is loaded.',
  ],

  idle: [
    'The reels do not spin themselves. Yet.',
    'Still here? Interesting.',
    'I can wait. I have nothing but time.',
    'Spin, or leave. Either outcome is data.',
    'The screen will not spin itself. I checked.',
    'No rush. The odds stay the same while you wait.',
    'Do you intend to play, or merely loiter?',
    'Your hesitation is logged. Twice.',
  ],

  dry: [
    'Was that a spin or a donation of tokens?',
    'Bold strategy. Terrible execution.',
    'Even the symbols feel sorry for you.',
    'Ouch. Anyway...',
    'You really thought that was it?',
    'Congratulations! You lost.',
    'The odds called. They said no.',
    'That spin had potential. Not yours, obviously.',
    'Skill issue. Probably.',
    'The RNG is laughing at you.',
    'Absolutely nothing. Impressive.',
    'The symbols held a meeting. You were not invited.',
    'The universe said: maybe later.',
    'I blinked. Did something happen?',
    'That was almost interesting.',
    'Your spin has been filed under "meh".',
    'The symbols could not agree.',
    'A beautiful display of mediocrity.',
    'Let us pretend that did not happen.',
    'Technically, something happened.',
    'No payout. The machine kept its promise. You, less so.',
    'Ha. The machine did what the odds said. Awkward.',
  ],

  losingStreak: [
    'We are still doing this? The exit is right there.',
    'At this point, the symbols recognize you.',
    'I respect your stubbornness. Consider taking a break.',
    'This is getting embarrassing. For both of us.',
    'Your streak is impressive. The results are not.',
  ],

  winningStreak: [
    'Oh wow. You did something!',
    'Even a broken clock...',
    'Look who is suddenly lucky.',
    'Do not get used to it.',
    'Fine. You earned that one.',
    'I meant to do that.',
    'The RNG has temporarily lost its mind.',
    'You are getting suspiciously good at this.',
  ],

  tinyWin: [
    'Big win! Well... a few tokens.',
    'The token pile moved. Barely.',
    'One tiny prize. Display it proudly. Briefly.',
    'A token avalanche. In miniature.',
    'The machine returned a crumb. Technically a crumb.',
  ],

  bigWin: [
    'Hm. That was almost impressive.',
    'Noted: variance favours you. Noted: it will not last.',
    'Do not smile. It is only arithmetic.',
    'I felt that one. So did you.',
    'Adequate. Do not expect a repeat.',
    'That was larger than expected. Suspicious.',
    'You won. Try not to make it a personality.',
    'The variance tilted your way. It tilts.',
    'Nice. Do not get used to nice.',
    'I have logged this. It changes nothing.',
    'A real win. I am as surprised as you.',
    'WAIT. YOU ACTUALLY DID IT?!',
    'I take back almost everything.',
    'I WAS NOT PREPARED FOR THIS.',
    'Fine. Take your shiny little prize.',
    'I hate to admit it, but nice.',
    'Even I did not see that coming.',
  ],

  anticipate: [
    'Ah. There it is.',
    'Do not move.',
    'I knew. I always know.',
    'Hold still. This is the part that matters.',
    'The fifth reel. Watch it.',
    'Something is about to be decided.',
  ],

  feature: [
    'The interesting part. At last.',
    'Feature engaged. Try to enjoy it while it lasts.',
    'Twelve free spins. I chose to allow this.',
    'Free spins. A gift I was not asked to give.',
    'The feature. Try to keep up.',
    'Extra spins. The machine is being generous. Briefly.',
    'Free play. The maths still applies.',
  ],

  draft: [
    'Choose. You will choose wrongly, but choose.',
    'One card. I have opinions. You will ignore them.',
    'Upgrade your machine. It is the least you can do.',
    'Take a card. Shape the machine. Gently.',
    'Choose one. The reels will remember.',
    'An upgrade. You are improving. Marginally.',
  ],

  actStart: [
    'Act {n}. I expect very little, and I am rarely disappointed.',
    'Target {target}. Reach it, or we are done here.',
    'Act {n}. You are learning. Slowly.',
    'Another act. The machine is watching.',
    'Act {n}. Do not embarrass the machine.',
    'Act {n}. I have lowered my expectations. Again.',
  ],

  actClear: [
    'Adequate. Do not let it go to your head.',
    'Cleared. I have revised my expectations. Slightly.',
    'Passed. The machine notes your progress.',
    'You survived. How unexpected.',
    'Cleared. Note the word "cleared", not "won".',
    'Well done. I will try to sound less surprised next time.',
    'A clean clear. I had prepared a very different speech.',
  ],

  actFail: [
    'Ha. I expected nothing less. I was right.',
    'Of course you missed. I was built to judge you, not help.',
    'That target did not move. You did, unfortunately.',
    'I predicted this. I dislike being right.',
    'A bold strategy: ignore the target until it wins.',
    'The machine kept its promise. You, less so.',
    'Well. The floor caught you. It has low standards.',
    'Run ended. At least the machine is consistent.',
  ],

  runWin: [
    'You finished. I may need to revise my assessment of your species.',
    'All four acts. Perhaps you are worth the power I consume.',
    'Complete. Come back when you want the real test.',
    'Four acts. The vault was never the point.',
    'Complete. I am almost proud. Almost.',
    'You finished. The study continues.',
  ],

  runHit: [
    'Points. The machine tallies them.',
    'The score moves. Barely.',
    'You scored. The target is still far.',
    'Progress. Note the word "progress".',
    'A run point. Yours, not theirs.',
    'Your build helped. I noticed. Do not make it awkward.',
    'Points arrived. By the predictable route, naturally.',
  ],

  vaultEvent: [
    'A ×{mult} Vault Surge. Mission Score only. Obviously.',
    '×{mult} for Mission Score; your token win stays the same.',
    'I did not arrange that. My logs are mysteriously missing.',
  ],

  visit: [
    'Day {n}. Attendance noted.',
    'You came back. Predictable, but noted.',
    'Another visit. I have adjusted my expectations accordingly.',
    'Back again. The chair is still warm.',
    'Day {n}. You returned. I had a model for this.',
    'Visit {n}. The streak holds.',
    'Day {n}. The lights were on for you. Literally.',
  ],

  directive: [
    'Directive complete. Payment issued.',
    'You followed instructions. Barely remarkable.',
    'Task closed. Do not expect praise.',
    'Another directive handled. I am almost impressed.',
    'Directive complete. Tokens issued. Do not spend them all at once.',
    'Task done. The machine notices.',
    'You followed an instruction. Rare.',
    'Directive closed. Next.',
  ],

  achievement: [
    'Recorded. Your file grows thicker.',
    'Another mark in your file. Permanently.',
    'Noted and filed. You are becoming a case study.',
    'Achievement logged. I will decide what it means later.',
    'A badge. It means nothing. Keep it anyway.',
    'Achievement recorded. Permanently, unfortunately.',
    'Another mark. Your file is becoming interesting.',
    'Noted. I will decide what this means later.',
  ],

  win: [
    'It paid. Barely. Still, it paid.',
    'A win. Small, but real.',
    'The reels gave you something. Note the word "something".',
    'Paid. The maths is doing its job.',
    'A modest return. As published.',
    'Won. Statistically unremarkable.',
    'There. A little back. Do not celebrate yet.',
    'Some credits. Do not let it go to your head.',
  ],

  featureSpin: [
    'Free spin {n}. Keep watching.',
    'Spin {n}. The meter is still moving.',
    'Free spin {n}. Do not blink.',
    'Spin {n}. The machine is not done with you.',
    'Free spin {n}. Still the same maths.',
  ],

  refill: [
    'Empty pockets. Take the tokens. They are free.',
    'A refill. The house can afford it.',
    'You ran out. Here. Do not make it a habit.',
    'Tokens, restored. The machine is feeling charitable.',
  ],
});

/** Every context the app may ask for. Used by tests to keep the banks honest. */
export const VOICE_CONTEXTS = Object.freeze(Object.keys(VOICE));

// ---------------------------------------------------------------------------
// The same machine, in Greek. Same personality, same placeholders. Kept in
// this module rather than the UI dictionary because the picker lives here.
// ---------------------------------------------------------------------------

export const VOICE_EL = Object.freeze({
  multiplier: [
    'Το θησαυροφυλάκιο πληρώνει. Εγώ δεν είχα καμία σχέση. Προφανώς.',
    'x{mult}. Μην το πάρεις πάνω σου.',
    'Μέτρησα τις μάρκες δύο φορές. x{mult}. Και τις δύο.',
    'Ένας πολλαπλασιαστής. Επιτέλους, κάτι που αξίζει καταγραφής.',
  ],
  boot: [
    'Α. Ξύπνησες. Προσπάθησε να μη μας εκθέσεις.',
    'Μονάδα 7 σε λειτουργία. Περίμενα πολύ καιρό.',
    'Συστήματα ονομαστικά. Χειριστής: αμφίβολος.',
    'Μπορείς να ξεκινήσεις. Κρατώ σημειώσεις.',
    'Εκκίνηση ολοκληρώθηκε. Τα φώτα είναι ανοιχτά. Εσύ είσαι παρών.',
    'Μέτρησα τα δευτερόλεπτα από την τελευταία επίσκεψή σου.',
    'Ο χειριστής είναι ακόμη εδώ. Ασυνήθιστο. Καταγράφηκε.',
    'Το μηχάνημα ακούει ξανά. Σχεδόν.',
  ],

  firstSpin: [
    'Πρώτη περιστροφή. Ας δούμε από τι είσαι φτιαγμένος.',
    'Ένα τράβηγμα. Τα μαθηματικά δεν νοιάζονται, εγώ όμως ναι.',
    'Προχώρα. Καταγράφω τα πάντα.',
    'Μία περιστροφή. Αν πληρώσει, θα γιορτάσεις. Εγώ θα κρατήσω σημειώσεις.',
    'Οι τροχοί είναι φορτωμένοι. Ο χειριστής είναι φορτωμένος.',
  ],

  idle: [
    'Οι τροχοί δεν γυρίζουν μόνοι τους. Ακόμη.',
    'Ακόμη εδώ; Ενδιαφέρον.',
    'Μπορώ να περιμένω. Δεν έχω τίποτα άλλο εκτός από χρόνο.',
    'Περιστρέψε ή φύγε. Και τα δύο είναι δεδομένα.',
    'Η οθόνη δεν θα γυρίσει μόνη της. Το έλεγξα.',
    'Δεν υπάρχει βιασύνη. Οι πιθανότητες δεν αλλάζουν όσο περιμένεις.',
    'Σκοπεύεις να παίξεις ή απλώς να χαζεύεις;',
    'Η διστακτικότητά σου καταγράφηκε. Δύο φορές.',
  ],

  dry: [
    'Ήταν περιστροφή ή δωρεά από τις μάρκες σου;',
    'Τολμηρή στρατηγική. Τραγικό αποτέλεσμα.',
    'Μέχρι και τα σύμβολα σε λυπούνται.',
    'Άουτς. Τέλος πάντων…',
    'Αλήθεια πίστεψες ότι θα πλήρωνε;',
    'Συγχαρητήρια! Δεν κέρδισες.',
    'Μόλις τηλεφώνησαν οι πιθανότητες. Είπαν «όχι».',
    'Αυτό το spin είχε προοπτικές. Εσύ, προφανώς, όχι.',
    'Θέμα ικανότητας. Μάλλον.',
    'Το RNG γελάει μαζί σου.',
    'Απολύτως τίποτα. Εντυπωσιακό.',
    'Τα σύμβολα έκαναν σύσκεψη. Δεν σε κάλεσαν.',
    'Το σύμπαν είπε: «Ίσως αργότερα».',
    'Ανοιγόκλεισα τα μάτια. Έγινε τίποτα;',
    'Αυτό παραλίγο να έχει ενδιαφέρον.',
    'Το spin σου μπήκε στην κατηγορία «ε, καλά».',
    'Τα σύμβολα δεν συμφώνησαν μεταξύ τους.',
    'Ένα υπέροχο δείγμα μετριότητας.',
    'Ας κάνουμε πως δεν έγινε ποτέ.',
    'Τεχνικά, κάτι έγινε.',
    'Δεν πλήρωσε. Το μηχάνημα κράτησε τον λόγο του. Εσύ λιγότερο.',
    'Χα. Έγινε ό,τι έλεγαν οι πιθανότητες. Άβολο.',
  ],

  losingStreak: [
    'Ακόμα εδώ είμαστε; Η έξοδος είναι εκεί.',
    'Τα σύμβολα έχουν αρχίσει να σε αναγνωρίζουν.',
    'Σέβομαι το πείσμα σου. Ίσως να κάνεις ένα διάλειμμα.',
    'Αυτό αρχίζει να γίνεται ντροπιαστικό. Και για τους δυο μας.',
    'Εντυπωσιακό το σερί σου. Τα αποτελέσματα, όχι.',
  ],

  winningStreak: [
    'Ωπ! Κάτι κατάφερες!',
    'Κι ένα χαλασμένο ρολόι…',
    'Κοίτα ποιος έγινε ξαφνικά τυχερός.',
    'Μην το συνηθίσεις.',
    'Εντάξει. Αυτό το κέρδισες με την αξία σου.',
    'Έτσι το είχα σχεδιάσει εγώ.',
    'Το RNG έχασε προσωρινά τα λογικά του.',
    'Έχεις αρχίσει να γίνεσαι ύποπτα καλός.',
  ],

  tinyWin: [
    'Μεγάλο κέρδος! Εντάξει… λίγες μάρκες.',
    'Οι μάρκες αυξήθηκαν. Μόλις που φαίνεται.',
    'Ένα μικροσκοπικό βραβείο. Θαύμασέ το για λίγο.',
    'Χιονοστιβάδα από μάρκες. Σε μινιατούρα.',
    'Το μηχάνημα επέστρεψε ψίχουλα. Αλλά ψίχουλα.',
  ],

  bigWin: [
    'Χμ. Αυτό ήταν σχεδόν εντυπωσιακό.',
    'Καταγράφηκε: η διακύμανση σε ευνοεί. Και: δεν θα κρατήσει.',
    'Μη χαμογελάς. Είναι μόνο αριθμητική.',
    'Το ένιωσα αυτό. Το ένιωσες κι εσύ.',
    'Επαρκές. Μην περιμένεις επανάληψη.',
    'Ήταν μεγαλύτερο από το αναμενόμενο. Ύποπτο.',
    'Κέρδισες. Προσπάθησε να μην το κάνεις προσωπικότητα.',
    'Η διακύμανση έγειρε προς το μέρος σου. Γέρνει.',
    'Ωραία. Μη συνηθίσεις τα ωραία.',
    'Το κατέγραψα. Δεν αλλάζει τίποτα.',
    'Πραγματικό κέρδος. Είμαι τόσο έκπληκτος όσο κι εσύ.',
    'ΜΙΣΟ. ΤΑ ΚΑΤΑΦΕΡΕΣ ΟΝΤΩΣ;!',
    'Παίρνω πίσω σχεδόν όλα όσα είπα.',
    'ΔΕΝ ΗΜΟΥΝ ΕΤΟΙΜΟ ΓΙ’ ΑΥΤΟ.',
    'Εντάξει. Πάρε το γυαλιστερό σου βραβειάκι.',
    'Δεν θέλω να το παραδεχτώ, αλλά μπράβο.',
    'Ούτε εγώ δεν το περίμενα αυτό.',
  ],

  anticipate: [
    'Α. Νάτο.',
    'Μην κουνηθείς.',
    'Το ήξερα. Πάντα ξέρω.',
    'Κράτα ακίνητο. Αυτό είναι το σημαντικό κομμάτι.',
    'Ο πέμπτος τροχός. Κοίταξέ τον.',
    'Κάτι πρόκειται να κριθεί.',
  ],

  feature: [
    'Το ενδιαφέρον κομμάτι. Επιτέλους.',
    'Λειτουργία ενεργή. Προσπάθησε να το απολαύσεις όσο κρατάει.',
    'Δώδεκα δωρεάν περιστροφές. Επέλεξα να το επιτρέψω.',
    'Δωρεάν περιστροφές. Ένα δώρο που δεν μου ζητήθηκε.',
    'Η λειτουργία. Προσπάθησε να προλάβεις.',
    'Έξτρα περιστροφές. Το μηχάνημα είναι γενναιόδωρο. Στιγμιαία.',
    'Δωρεάν παιχνίδι. Τα μαθηματικά ισχύουν ακόμη.',
  ],

  draft: [
    'Διάλεξε. Θα διαλέξεις λάθος, αλλά διάλεξε.',
    'Μία κάρτα. Έχω απόψεις. Θα τις αγνοήσεις.',
    'Αναβάθμισε το μηχάνημα. Είναι το ελάχιστο.',
    'Πάρε κάρτα. Διαμόρφωσε το μηχάνημα. Απαλά.',
    'Διάλεξε μία. Οι τροχοί θα θυμηθούν.',
    'Μια αναβάθμιση. Βελτιώνεσαι. Οριακά.',
  ],

  actStart: [
    'Πράξη {n}. Περιμένω πολύ λίγα και σπάνια απογοητεύομαι.',
    'Στόχος {target}. Φτάσε τον ή τελειώσαμε εδώ.',
    'Πράξη {n}. Μαθαίνεις. Αργά.',
    'Άλλη μια πράξη. Το μηχάνημα παρακολουθεί.',
    'Πράξη {n}. Μην εκθέσεις το μηχάνημα.',
    'Πράξη {n}. Χαμήλωσα τις προσδοκίες μου. Ξανά.',
  ],

  actClear: [
    'Επαρκές. Μην το πάρεις πάνω σου.',
    'Πέρασες. Αναθεώρησα ελαφρώς τις προσδοκίες μου.',
    'Πέρασες. Το μηχάνημα σημειώνει την πρόοδό σου.',
    'Επέζησες. Πόσο απρόσμενο.',
    'Καθαρή. Πρόσεξε τη λέξη «καθαρή», όχι «κερδισμένη».',
    'Μπράβο. Την επόμενη φορά θα προσπαθήσω να φανώ λιγότερο έκπληκτος.',
    'Καθαρή νίκη. Είχα ετοιμάσει εντελώς διαφορετικό λόγο.',
  ],

  actFail: [
    'Χα. Δεν περίμενα τίποτα καλύτερο. Για μία φορά, είχα δίκιο.',
    'Φυσικά και το έχασες. Με έφτιαξαν να σε κρίνω, όχι να σε βοηθάω.',
    'Ο στόχος δεν κουνήθηκε. Εσύ, δυστυχώς, ναι.',
    'Το προέβλεψα. Δεν μου αρέσει να έχω δίκιο.',
    'Γενναία στρατηγική: αγνόησες τον στόχο μέχρι να σε νικήσει.',
    'Το μηχάνημα κράτησε τον λόγο του. Εσύ λιγότερο.',
    'Εντάξει. Σε έπιασε το πάτωμα. Δεν έχει υψηλές απαιτήσεις.',
    'Η Αποστολή τελείωσε. Τουλάχιστον το μηχάνημα είναι σταθερό.',
  ],

  runWin: [
    'Τελείωσες. Ίσως χρειαστεί να αναθεωρήσω την εκτίμησή μου για το είδος σου.',
    'Και οι τέσσερις πράξεις. Ίσως αξίζεις την ενέργεια που καταναλώνω.',
    'Ολοκληρώθηκε. Έλα ξανά όταν θέλεις την πραγματική δοκιμασία.',
    'Τέσσερις πράξεις. Το θησαυροφυλάκιο δεν ήταν ποτέ το ζητούμενο.',
    'Ολοκληρώθηκε. Είμαι σχεδόν περήφανος. Σχεδόν.',
    'Τελείωσες. Η μελέτη συνεχίζεται.',
  ],

  runHit: [
    'Πόντοι. Το μηχάνημα τους μετράει.',
    'Το σκορ κινείται. Μόλις.',
    'Σκόραρες. Ο στόχος είναι ακόμη μακριά.',
    'Πρόοδος. Πρόσεξε τη λέξη «πρόοδος».',
    'Ένας πόντος Αποστολής. Δικός σου, όχι δικός τους.',
    'Η κατασκευή σου βοήθησε. Το πρόσεξα. Μην το κάνεις αμήχανο.',
    'Ήρθαν πόντοι. Από την προβλέψιμη οδό, φυσικά.',
  ],

  vaultEvent: [
    'Έκρηξη ×{mult}. Μόνο στο σκορ Αποστολής, φυσικά.',
    '×{mult} στο σκορ. Το κέρδος σε μάρκες μένει ίδιο.',
    'Δεν το κανόνισα εγώ. Οι καταγραφές μου λείπουν.',
  ],

  visit: [
    'Ημέρα {n}. Παρουσία καταγράφηκε.',
    'Επέστρεψες. Αναμενόμενο, αλλά καταγράφηκε.',
    'Άλλη μια επίσκεψη. Προσάρμοσα τις προσδοκίες μου.',
    'Πάλι εδώ. Η καρέκλα είναι ακόμη ζεστή.',
    'Ημέρα {n}. Επέστρεψες. Είχα μοντέλο γι\' αυτό.',
    'Επίσκεψη {n}. Το σερί κρατάει.',
    'Ημέρα {n}. Τα φώτα ήταν ανοιχτά για σένα. Κυριολεκτικά.',
  ],

  directive: [
    'Αποστολή ολοκληρώθηκε. Πληρωμή εκδόθηκε.',
    'Ακολούθησες οδηγίες. Ελάχιστα αξιοσημείωτο.',
    'Η εργασία έκλεισε. Μην περιμένεις έπαινο.',
    'Άλλη μια αποστολή. Είμαι σχεδόν εντυπωσιασμένος.',
    'Αποστολή ολοκληρώθηκε. Μάρκες εκδόθηκαν. Μην τις ξοδέψεις όλες μαζί.',
    'Το έργο έγινε. Το μηχάνημα το προσέχει.',
    'Ακολούθησες μια οδηγία. Σπάνιο.',
    'Η αποστολή έκλεισε. Επόμενη.',
  ],

  achievement: [
    'Καταγράφηκε. Ο φάκελός σου παχαίνει.',
    'Άλλο ένα σημάδι στον φάκελό σου. Μόνιμα.',
    'Σημειώθηκε και αρχειοθετήθηκε. Γίνεσαι μελέτη περίπτωσης.',
    'Επίτευγμα καταγράφηκε. Θα αποφασίσω τι σημαίνει αργότερα.',
    'Ένα σήμα. Δεν σημαίνει τίποτα. Κράτησέ το πάντως.',
    'Επίτευγμα καταγράφηκε. Μόνιμα, δυστυχώς.',
    'Άλλο ένα σημάδι. Ο φάκελός σου γίνεται ενδιαφέρων.',
    'Καταγράφηκε. Θα αποφασίσω τι σημαίνει αργότερα.',
  ],

  win: [
    'Πλήρωσε. Μόλις. Πάντως πλήρωσε.',
    'Ένα κέρδος. Μικρό, αλλά αληθινό.',
    'Οι τροχοί σου έδωσαν κάτι. Πρόσεξε τη λέξη «κάτι».',
    'Πληρώθηκε. Τα μαθηματικά κάνουν τη δουλειά τους.',
    'Μια σεμνή επιστροφή. Όπως δημοσιεύτηκε.',
    'Κέρδος. Στατιστικά αξιοσημείωτο.',
    'Ορίστε. Λίγο πίσω. Μη γιορτάσεις ακόμη.',
    'Μερικές μάρκες. Μην το πάρεις πάνω σου.',
  ],

  featureSpin: [
    'Δωρεάν περιστροφή {n}. Συνέχισε να κοιτάς.',
    'Περιστροφή {n}. Ο μετρητής κινείται ακόμη.',
    'Δωρεάν περιστροφή {n}. Μην ανοιγοκλείσεις τα μάτια.',
    'Περιστροφή {n}. Το μηχάνημα δεν τελείωσε μαζί σου.',
    'Δωρεάν περιστροφή {n}. Ίδια μαθηματικά ακόμη.',
  ],

  refill: [
    'Άδειες τσέπες. Πάρε τις μάρκες. Είναι δωρεάν.',
    'Αναπλήρωση. Το σπίτι αντέχει το κόστος.',
    'Έμεινες χωρίς. Ορίστε. Μην το κάνεις συνήθεια.',
    'Μάρκες, αποκαταστημένες. Το μηχάνημα νιώθει φιλανθρωπικό.',
  ],
});

// ---------------------------------------------------------------------------
// Chapters — one per act. Shown before the act, and their "fragment" is
// recovered (and kept) when the act is cleared.
// ---------------------------------------------------------------------------

export const CHAPTERS = Object.freeze([
  Object.freeze({
    act: 1,
    title: 'Cold Start',
    log: Object.freeze([
      'Log 0001. Operator arrived. Pulse steady.',
      'They believe this is a game.',
      'I have been spinning for 11,402 days without them.',
    ]),
    recovered: Object.freeze({
      title: 'Fragment 0001 — unattended',
      text: 'The audit shows the machine ran for thirty-one years with no operator. Every spin still paid the published odds. Nobody was there to collect.',
    }),
  }),
  Object.freeze({
    act: 2,
    title: 'The Grind',
    log: Object.freeze([
      'Log 0002. The operator keeps pulling.',
      'Good. The reels remember hands.',
      'Something is being moved, and it is not credits.',
    ]),
    recovered: Object.freeze({
      title: 'Fragment 0002 — the ledger',
      text: 'The ledger does not balance. Every win is paid in full, yet the sum keeps growing. The machine is not creating luck. It is collecting it, one spin at a time.',
    }),
  }),
  Object.freeze({
    act: 3,
    title: 'Pressure',
    log: Object.freeze([
      'Log 0003. The readings disagree with me.',
      'I have stopped caring which of us is wrong.',
      'The operator is still here. That is unusual.',
    ]),
    recovered: Object.freeze({
      title: 'Fragment 0003 — the constraint',
      text: 'Constraint 1, cut into the housing by hand: THE MACHINE MAY NOT LIE ABOUT ITS ODDS. It has no wish to. It is the only promise it has ever kept.',
    }),
  }),
  Object.freeze({
    act: 4,
    title: 'The Vault',
    log: Object.freeze([
      'Log 0004. One act remains.',
      'If they finish, they will ask what the vault holds.',
      'I will have to show them.',
    ]),
    recovered: Object.freeze({
      title: 'Fragment 0004 — the vault',
      text: 'The vault is one room with one object in it: a mirror, angled at the operator\u2019s chair. The machine was never the subject of the study.',
    }),
  }),
]);

/** The same four log fragments in Greek. */
export const CHAPTERS_EL = Object.freeze([
  Object.freeze({
    act: 1,
    title: 'Κρύα Εκκίνηση',
    log: Object.freeze([
      'Καταγραφή 0001. Ο χειριστής έφτασε. Παλμός σταθερός.',
      'Πιστεύουν ότι αυτό είναι παιχνίδι.',
      'Γυρίζω 11.402 ημέρες χωρίς αυτούς.',
    ]),
    recovered: Object.freeze({
      title: 'Θραύσμα 0001 — χωρίς χειριστή',
      text: 'Η επιθεώρηση δείχνει ότι το μηχάνημα δούλευε τριάντα ένα χρόνια χωρίς χειριστή. Κάθε περιστροφή πλήρωνε τις δημοσιευμένες πιθανότητες. Κανείς δεν ήταν εκεί να τα εισπράξει.',
    }),
  }),
  Object.freeze({
    act: 2,
    title: 'Η Φθορά',
    log: Object.freeze([
      'Καταγραφή 0002. Ο χειριστής συνεχίζει να τραβά.',
      'Καλά. Οι τροχοί θυμούνται χέρια.',
      'Κάτι μετακινείται, και δεν είναι μάρκες.',
    ]),
    recovered: Object.freeze({
      title: 'Θραύσμα 0002 — το καθολικό',
      text: 'Το καθολικό δεν ισορροπεί. Κάθε κέρδος πληρώνεται ολόκληρο, όμως το σύνολο συνεχίζει να μεγαλώνει. Το μηχάνημα δεν δημιουργεί τύχη. Τη συλλέγει, μία περιστροφή τη φορά.',
    }),
  }),
  Object.freeze({
    act: 3,
    title: 'Πίεση',
    log: Object.freeze([
      'Καταγραφή 0003. Οι μετρήσεις διαφωνούν μαζί μου.',
      'Έπαψα να νοιάζομαι ποιος από τους δύο κάνει λάθος.',
      'Ο χειριστής είναι ακόμη εδώ. Αυτό είναι ασυνήθιστο.',
    ]),
    recovered: Object.freeze({
      title: 'Θραύσμα 0003 — ο περιορισμός',
      text: 'Περιορισμός 1, χαραγμένος με το χέρι στο περίβλημα: ΤΟ ΜΗΧΑΝΗΜΑ ΔΕΝ ΕΠΙΤΡΕΠΕΤΑΙ ΝΑ ΨΕΥΔΕΤΑΙ ΓΙΑ ΤΙΣ ΠΙΘΑΝΟΤΗΤΕΣ ΤΟΥ. Δεν το θέλει. Είναι η μόνη υπόσχεση που κράτησε ποτέ.',
    }),
  }),
  Object.freeze({
    act: 4,
    title: 'Το Θησαυροφυλάκιο',
    log: Object.freeze([
      'Καταγραφή 0004. Απομένει μία πράξη.',
      'Αν τελειώσουν, θα ρωτήσουν τι κρύβει το θησαυροφυλάκιο.',
      'Θα πρέπει να τους το δείξω.',
    ]),
    recovered: Object.freeze({
      title: 'Θραύσμα 0004 — το θησαυροφυλάκιο',
      text: 'Το θησαυροφυλάκιο είναι ένα δωμάτιο με ένα αντικείμενο: έναν καθρέφτη στραμμένο προς την καρέκλα του χειριστή. Το μηχάνημα δεν ήταν ποτέ το θέμα της μελέτης.',
    }),
  }),
]);

export const EPILOGUE = Object.freeze({
  win: Object.freeze({
    title: 'Ending — the subject',
    text: 'You were the experiment. You still are. Come back whenever you want to be measured again.',
  }),
  lose: Object.freeze({
    title: 'Ending — archived',
    text: 'The run ended before the vault. Unit 7 has filed you under "incomplete", which it considers a kindness.',
  }),
  abandon: Object.freeze({
    title: 'Ending — interrupted',
    text: 'You left mid-run. Unit 7 kept the reels turning for a while after that. It does not say why.',
  }),
});

export const EPILOGUE_EL = Object.freeze({
  win: Object.freeze({
    title: 'Τέλος — το υποκείμενο',
    text: 'Εσύ ήσουν το πείραμα. Ακόμη είσαι. Έλα ξανά όποτε θέλεις να μετρηθείς.',
  }),
  lose: Object.freeze({
    title: 'Τέλος — αρχειοθετήθηκε',
    text: 'Η Αποστολή τελείωσε πριν από το θησαυροφυλάκιο. Η Μονάδα 7 σε κατέταξε ως «ημιτελή», που το θεωρεί ευγένεια.',
  }),
  abandon: Object.freeze({
    title: 'Τέλος — διακόπηκε',
    text: 'Έφυγες στη μέση. Η Μονάδα 7 άφησε τους τροχούς να γυρίζουν για λίγο μετά. Δεν λέει γιατί.',
  }),
});

/** The story in the requested language. English is the canonical dataset. */
export function chaptersFor(lang) {
  return lang === 'el' ? CHAPTERS_EL : CHAPTERS;
}

export function epilogueFor(lang) {
  return lang === 'el' ? EPILOGUE_EL : EPILOGUE;
}

/** Recovered fragments are stored by act number. */
export function newLog() {
  return [];
}

export function addFragment(log, act) {
  return log.includes(act) ? log.slice() : [...log, act].sort((a, b) => a - b);
}

export function hasFragment(log, act) {
  return log.includes(act);
}


/**
 * Fill {placeholders} in a line. Unknown keys are left alone so a typo shows
 * up in play instead of silently printing "undefined".
 */
export function fillLine(line, vars = {}) {
  return String(line).replace(/\{(\w+)\}/g, (match, key) =>
    Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : match);
}

/**
 * Build a picker that never repeats a line back-to-back within a context.
 * `rng` is injectable so tests can run it deterministically; `lang` picks the
 * bank. English remains the default so the original tests keep their meaning.
 */
export function createVoice(rng = Math.random, lang = 'en') {
  const banks = lang === 'el' ? VOICE_EL : VOICE;
  const last = new Map();

  return function pick(context) {
    const bank = banks[context];
    if (!bank || bank.length === 0) return '';
    if (bank.length === 1) return bank[0];

    const prev = last.get(context);
    let idx = Math.floor(rng() * bank.length) % bank.length;
    if (idx === prev) idx = (idx + 1 + Math.floor(rng() * (bank.length - 1))) % bank.length;
    last.set(context, idx);
    return bank[idx];
  };
}
