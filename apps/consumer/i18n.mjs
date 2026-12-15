// ---------------------------------------------------------------------------
// Copy and language.
//
// One flat key -> text map per language. The app never hard-codes a user-facing
// string that belongs here; Greek falls back to English if a key is missing, so
// a missing translation can never break the screen. No DOM, no storage: the app
// owns which language is active and remembers it.
//
// Greek is longer than English, so callers must let text wrap. Tests assert that
// both languages carry the same keys and the same placeholders.
//
// The content tables at the bottom translate the data modules (missions,
// achievements, run cards/stages/tags) whose own exports stay English: those
// files are shared with the tests and the certified maths, and are not UI copy.
// ---------------------------------------------------------------------------

export const LANGS = Object.freeze(['en', 'el']);
export const DEFAULT_LANG = 'en';
export const LANG_LABEL = Object.freeze({ en: 'EN', el: 'ΕΛ' });

const EN = Object.freeze({
  'tutorial.welcome.title': 'Welcome to Slot Lab',
  'tutorial.welcome.body':
    'This is a slot machine you cannot lose money on. It runs on tokens — free play credits. You start with 1,000.',
  'tutorial.welcome.rate':
    'Over time it pays back 96% of everything bet. That is the payout rate — not a promise for any single spin.',
  'tutorial.welcome.start': 'Show me how',
  'tutorial.welcome.skip': 'Skip tips',

  'tutorial.spin.title': 'Press SPIN',
  'tutorial.spin.body':
    'Each spin bets your current bet — 20 tokens by default. The reels decide; nothing is hidden.',

  'tutorial.win.title': 'That is a win',
  'tutorial.win.body':
    'Winnings go straight back to your token balance. The bet is gone either way — that is how the machine works.',

  'tutorial.loss.title': 'No win this time',
  'tutorial.loss.body':
    'Most spins do not pay. The bet is gone; that is the house edge. Tokens are free, and the refill gives you 1,000 if you run out.',

  'tutorial.bet.note':
    'Betting: use − and +. Smaller bets last longer; bigger bets swing more.',

  'tutorial.done.title': 'That is the basics',
  'tutorial.done.body': 'Use the tabs at the top to find everything:',
  'tutorial.tab.play': 'Play — the machine and your session.',
  'tutorial.tab.run':
    'Run — a free four-act challenge. No tokens are wagered; clearing acts pays tokens.',
  'tutorial.tab.goals':
    'Goals — three missions, a daily bonus and 14 achievements. Nothing expires.',
  'tutorial.tab.info':
    'How it works — the paytable, the exact odds and the fairness proof.',
  'tutorial.done.action': 'Got it',

  'tip.close': 'Close',

  'help.button': 'How to play',
  'help.title': 'How to play',
  'help.tokens.title': 'Tokens',
  'help.tokens.body':
    'Tokens are free play credits. You cannot buy them, and they are not money. Out of tokens? The refill in How it works gives you 1,000 free.',
  'help.spin.title': 'Spinning',
  'help.spin.body':
    'SPIN uses your current bet. The result is random; one spin can pay nothing, a little, or a lot.',
  'help.rtp.title': 'RTP, in plain English',
  'help.rtp.body':
    'RTP means Return to Player. At 96% RTP, over a huge number of spins the game returns about 96 tokens for every 100 wagered. It is an average—not a promise for your next spin.',
  'help.pay.title': 'Paying lines',
  'help.pay.body':
    'Winning lines pay left to right. Land 3 SCATTER symbols anywhere in the grid to unlock {count} free spins. The banner above the reels counts them for you.',
  'help.buy.title': 'Buying the round',
  'help.buy.body':
    'Pay for the free-spin round instead of waiting for 3 SCATTERs: {price}× your bet, returning {rtp}% on average. Same round, same maths, paid in tokens — never real money.',
  'help.run.title': 'Run',
  'help.run.body':
    'Run is a separate challenge: 15 spins per act, four acts, and no tokens wagered. Clearing an act pays tokens.',
  'help.goals.title': 'Goals',
  'help.goals.body':
    'Grow your goals: three missions at a time, a daily visit bonus, and 14 lifetime achievements. Nothing expires.',
  'help.odds.title': 'The proof',
  'help.odds.body':
    'How it works shows the theoretical and actual payout, the paytable, and the fairness proof behind every spin.',
  'help.close': 'Close',

  'ui.tokens': 'Tokens',
  'ui.bet': 'Bet',
  'ui.betDown': 'Lower bet',
  'ui.betUp': 'Raise bet',
  'ui.sound': 'Sound',
  'ui.soundOff': 'Sound off',
  'ui.language': 'Language',
  'ui.help': 'How to play',
  'ui.tab.play': 'Play',
  'ui.tab.run': 'Run',
  'ui.tab.goals': 'Goals',
  'ui.tab.info': 'How it works',
  'ui.footer': 'Token game — no real money, no purchases, no ads.',
  'ui.footer.maths': 'Maths verified by simulation.',
  'ui.spinSub.free': '{bet} tokens · free play',
  'ui.spinSub.run': 'Act {n} · {spins} left · no tokens',
  'ui.spinSub.mission': 'no tokens',
  'ui.auto.offRun': 'Auto-spin is off during a run',
  'ui.auto.mission': 'Auto-spin during Mission',
  'ui.auto.missionHint': 'In Mission, Auto stops at each upgrade choice. Choose a card, then start Auto again if you want.',
  'ui.auto.act': 'This act · {spins} spins',
  'ui.auto.actOne': 'This act · 1 spin',
  'ui.featureHint': '3 gold-star SCATTERs anywhere → {count} free spins',
  'ui.auto.stop': 'Stop auto-spin',
  'ui.auto.start': 'Auto-spin',
  'ui.auto.10': '10 spins',
  'ui.auto.25': '25 spins',
  'ui.auto.50': '50 spins',
  'ui.auto.100': '100 spins',
  'ui.auto.custom': 'Custom',
  'ui.auto.go': 'Go',
  'ui.auto.until': 'Until I stop',
  'ui.auto.menu': 'Auto-spin count',
  'ui.target': 'target',
  'ui.tip.close': 'Close tip',

  'info.pay': 'Paytable',
  'info.odds': 'The odds',
  'info.fair': 'Fairness',

  'play.title': 'Play',
  'play.intro':
    'SPIN bets {bet} tokens from your balance. Tokens are free play credits — not money.',
  'play.spins': 'Spins this visit',
  'play.return': 'Session return',
  'play.biggest': 'Biggest win',
  'play.balance': 'Token balance',
  'play.learn': 'New here? Open the full how-to-play card.',
  'play.helpBtn': 'How to play',
  'play.info': 'The paytable, the exact odds and the fairness proof live in How it works.',

  'pay.title': 'Paytable',
  'pay.symbol': 'Symbol',
  'pay.five': '5 of a kind',
  'pay.four': '4 of a kind',
  'pay.three': '3 of a kind',
  'pay.perLine':
    'Line wins are paid per line: your bet is split across 20 lines, so at the 20-token bet the table is exact. At a higher bet, multiply by bet ÷ 20.',
  'pay.scatter':
    '3+ gold-star SCATTERs anywhere unlock {count} free spins · retrigger +{retrigger}, ×{mult} · SCATTER pays {a}x / {b}x / {c}x bet',

  'lab.title': 'The Lab',
  'lab.theoretical': 'Theoretical return',
  'lab.session': 'Session return',
  'lab.spins': 'Spins',
  'lab.rtpExplain':
    'RTP means Return to Player. {rtp}% means about {rtp} tokens returned per 100 wagered over a huge number of spins—not on every spin.',
  'lab.body':
    'A payline wins about {hit}% of spins · free spins trigger about once in {trigger} spins · biggest line prize is {max}x your bet · free spins provide about {share}% of long-run returns.',
  'lab.refill': 'Out of tokens — take 1,000 free',

  'fair.title': 'Provably fair',
  'fair.serverCommit': 'Server seed commitment:',
  'fair.clientSeed': 'Client seed:',
  'fair.serverSeed': 'Server seed:',
  'fair.note':
    'Spin N uses HMAC-SHA256(serverSeed, clientSeed + ":" + N). The nonce starts at 0 and increments every round.',
  'fair.rotate': 'Rotate seeds',
  'fair.tokenNote': 'Tokens are not money. You cannot buy them, sell them or cash them out. Run out and the refill gives you 1,000 more.',

  'run.title': 'Run',
  'run.jobTag': 'Your job',
  'run.intro': 'Reach the score target in 15 spins. No tokens are taken.',
  'run.why': 'Clear an act for tokens and a card. Cards lift the score only — payouts and RTP never change.',
  'run.rulesSummary': 'How Run works',
  'run.rules': 'No tokens are wagered. Each act gives you 15 spins to reach its score target. Clear it to choose one permanent upgrade and earn tokens. A Vault Event may multiply Mission Score, never token payouts. Clear all four for a 1,000-token bonus.',
  'run.storySummary': 'Unit 7’s log · {got} / {total} recovered',
  'run.start': 'Start Run',
  'run.resume': 'Saved Run · Act {act}',
  'run.resumeAction': 'Continue mission',
  'run.checkpointNote': 'Optional act-start save. Costs tokens; resume consumes it once.',
  'run.savedAt': 'Saved {time}',
  'run.discardSave': 'Discard checkpoint',
  'run.saveAct': 'Save Run · {cost} tokens',
  'run.replaceSave': 'Replace checkpoint · {cost} tokens',
  'run.saveInsufficient': 'You need {cost} tokens to save this checkpoint.',
  'run.savedToast': 'Run checkpoint saved · {cost} tokens',
  'run.saveDiscarded': 'Saved checkpoint discarded.',
  'run.saveMissing': 'No saved mission is available.',
  'run.saveResumeNote': 'This checkpoint is one-use. Continuing consumes it; you may pay to save again at any act start.',
  'run.stageReward': '+{reward} tokens',
  'run.stageNumber': 'Act {n}',
  'run.actGoal': 'Reach {target} in 15 spins for +{reward} tokens.',
  'run.free': 'Free challenge · no bet is taken. Clearing acts earns tokens.',
  'run.best': 'Best mission:',
  'run.bestWon': 'cleared all four acts',
  'run.bestActsOne': '{n} act',
  'run.bestActsMany': '{n} acts',
  'run.act': 'Act {n} · {stage}',
  'run.ofTarget': 'of {target}x · {spins} spins left',
  'run.ofTargetOne': 'of {target}x · {spins} spin left',
  'run.spinsLeft': '{spins} spins left',
  'run.spinsLeftOne': '{spins} spin left',
  'run.yourMachine': 'Your machine',
  'run.rtpExact': 'Exact long-run slot RTP',
  'run.rtpPlain': 'RTP is an average over many spins. It does not predict your next spin.',
  'run.vsCert': 'vs certified 96.00%',
  'run.yield': 'Symbol yield / spin',
  'run.yieldShort': '≈{n}x per spin',
  'run.routeSummary': 'Route · 4 acts',
  'run.scoreSummary': 'What Mission Score counts',
  'run.eventOdds': 'Unit 7 stirs on {any}% of spins: ×2 on {two}%, ×3 on {three}% — about once in {oneIn}.',
  'run.trigger': 'Feature trigger',
  'run.machineDetails': 'Machine details — RTP, odds and seed',
  'win.partLines': 'lines {n}',
  'win.partYield': 'yield {n}',
  'win.yieldOnly': 'Yield +{n} pts',
  'run.scoreNote':
    'Mission Score adds line wins and symbol bonuses. A Vault Event may multiply this score only; token payouts and slot RTP never change.',
  'mission.event.steady': 'Unit 7 sleeps',
  'mission.event.surge': 'Unit 7 sniffs',
  'mission.event.flare': 'Unit 7 strikes',
  'mission.event.multiplier': '×{n} SCORE',
  'mission.event.note': 'Mission score only · token payouts and slot RTP stay unchanged',
  'run.seed': 'Run seed',
  'run.modeActive':
    'The big <b>SPIN</b> button is playing this run right now. Leave the Run tab — the run keeps its place in the cabinet.',
  'run.abandon': 'Abandon run',
  'run.over': 'Run over',
  'run.complete': 'Run complete',
  'run.abandoned': 'Run abandoned',
  'run.stepped': 'You stepped away',
  'run.allFour': 'All four acts',
  'run.allFourCleared': 'All four acts cleared',
  'run.fell': 'Fell in act {n}',
  'run.actsCleared': '{cleared} of {total} acts cleared · {points} points',
  'run.actsClearedShort': '{cleared} of {total} acts · {points} points',
  'run.newBest': 'New best run',
  'run.finalRtp': 'Final build RTP',
  'run.bestSoFar': 'Best run so far',
  'run.fragments': 'Log fragments',
  'run.finalMachine': 'Final machine',
  'run.again': 'Run again',
  'run.back': 'Back to the machine',
  'run.finishFirst': 'Finish the current spin first.',
  'run.started': 'Run started · Act 1, target {target}x',
  'run.actToast': 'Act {n} · {stage} — target {target}x',
  'run.utility': 'utility',
  'run.yieldChip': 'yield ×{mult}',
  'run.noArchetype': 'No archetype yet — every card starts one.',
  'run.noneYet': 'None yet.',
  'run.pts': 'pts',
  'run.oneIn': '1 in {n}',

  'draft.title': 'Act {n} cleared',
  'draft.body': 'Target: {target}x',
  'draft.scoreLabel': 'ACT SCORE',
  'draft.choose': 'Pick one to keep.',
  'draft.rtpQuick': 'RTP = tokens returned per 100 wagered over many spins—not a promise for this spin.',
  'draft.rtpChip': '+{points} pts RTP',
  'draft.rtpChipTitle': 'Long-run machine RTP {before}% → {after}%',
  'draft.utilityChip': 'RTP unchanged',
  'draft.logSummary': 'Story fragment found · tap to read',
  'draft.impactLabel': 'BUILD IMPACT',
  'draft.currentRtp': 'Long-run machine RTP',
  'draft.rtpChange': '{before}% → {after}%',
  'draft.rtpDelta': '{sign}{points} pts',
  'draft.runOnly': 'Run upgrade · slot RTP unchanged',
  'draft.owned': 'owned ×{n}',
  'draft.stackCount': 'Owned {owned} / {max}',
  'draft.reroll': 'Reroll',
  'draft.rerollCount': 'Reroll ({n})',
  'draft.rerollNone': '— none left',
  'draft.next': 'Next target:',

  'chapter.tag': 'Act {n} · Chapter',
  'chapter.target': 'Target {target}x · {spins} spins',
  'chapter.begin': 'Begin act',
  'chapter.moreLog': 'More of the log · {n}',
  'chapter.logRecovered': 'Log recovered',
  'chapter.notebook': "Unit 7's log",
  'chapter.fragments': 'Fragments recovered: <b>{got} / {total}</b>',
  'chapter.sealed': 'Act {n} · sealed',

  'goals.title': 'Goals',
  'goals.daysOne': 'day in a row',
  'goals.daysMany': 'days in a row',
  'goals.logged': "Today's visit is logged: <b>+{n} tokens</b>.",
  'goals.notLogged': 'Today is not logged yet.',
  'goals.bestOne': 'Best {best} · {days} visit in total.',
  'goals.bestMany': 'Best {best} · {days} visits in total.',
  'goals.missed': 'A missed day starts the streak again; you lose the bonus, nothing else.',
  'goals.logVisit': "Log today's visit",
  'goals.missions': 'Missions',
  'goals.missionsNote':
    'Three at a time. They never expire, and they only track what the maths really did.',
  'goals.valueTitle': 'What your tokens buy',
  'goals.valueSpins': '{n} spins at {bet}',
  'goals.valueNote': 'No top-up, no cash-out, no card.',
  'goals.completed': 'Completed:',
  'goals.achievements': 'Achievements · {n} / {total}',
  'goals.lifetime': 'Lifetime',
  'goals.stat.spins': 'Spins',
  'goals.stat.wins': 'Wins',
  'goals.stat.streak': 'Best streak',
  'goals.stat.features': 'Features',
  'goals.stat.tokens': 'Tokens won',
  'goals.stat.acts': 'Acts cleared',
  'goals.stat.runs': 'Runs won',
  'goals.stat.missions': 'Missions',
  'goals.footer':
    'Missions pay tokens; achievements are a record and pay nothing. Tokens are free — the refill gives you more if you run out.',

  'toast.outOfTokens': 'Out of tokens — the refill gives you 1,000 free, or lower your bet.',
  'toast.autoOffRun': 'Auto-spin is off during a run — every spin is a decision.',
  'toast.autoStopOut': 'Auto-spin stopped — out of tokens.',
  'toast.autoDone': 'Auto finished · {spins} spins · net {sign}{net} tokens',
  'toast.autoMissionDone': 'Auto finished · {spins} Mission spins.',
  'toast.autoActStop': 'Auto paused at the upgrade choice. Pick a card, then start it again.',
  'toast.autoWait': 'Finish the current spin or choice first, then start Auto.',
  'toast.secondWind': 'Second Wind — the stage gives you {n} more spins.',
  'toast.refill': '1,000 free tokens added. They are tokens, not money.',
  'toast.actCleared': 'Act cleared · +{n} tokens',
  'toast.fragmentRecovered': 'log fragment recovered',
  'toast.directiveOne': '{name} complete · +{paid} tokens',
  'toast.directiveMany': '{n} missions complete · +{paid} tokens',
  'toast.achievementOne': 'achievement · {name}',
  'toast.achievementMany': '{n} achievements · {names}',
  'toast.visit': 'Day {n} in a row · +{reward} tokens',

  'win.unit.tokens': 'tokens',
  'win.unit.runPoints': 'run points',
  'win.missionScore': 'Mission Score',
  'win.none': 'no win',
  'win.noLine': 'no line',
  'win.eventTimes': '{base} × {mult}',
  'win.tier.big': 'BIG WIN',
  'win.tier.mega': 'MEGA WIN',
  'win.tier.legendary': 'LEGENDARY',

  'feature.unlocked': '3 SCATTERs → {count} FREE SPINS UNLOCKED',
  'feature.gateTitle': 'THE VAULT OPENS',
  'feature.gateSpins': '{count} FREE SPINS',
  'feature.gateSub': 'Line wins pay ×{mult} in here.',
  'feature.gateTap': 'tap to continue',
  'feature.label': 'FREE SPIN {n} / {total}',
  'feature.done': 'FREE SPINS DONE',
  'feature.sub': 'spin {n} of {total}',
  'feature.summary': '{total} free spins · ×{mult}',
  'feature.retriggerOne': '+{n} retrigger',
  'feature.retriggerMany': '+{n} retriggers',
  'feature.skip': 'SKIP',

  'buy.open': 'Buy it',
  'buy.why': 'Pay for the free-spin round now instead of waiting for the trigger',
  'buy.title': 'Buy the vault round',
  'buy.price': 'You pay',
  'buy.round': 'You get',
  'buy.roundValue': '{count} free spins, line wins ×{mult}',
  'buy.average': 'Average return',
  'buy.note': 'A bought round returns {rtp}% of its price on average. The price is rounded down, so that is a hair above the floor - the same maths, not a better one. Nothing here is real money.',
  'buy.confirm': 'Pay {price}',
  'buy.cancel': 'Not now',
  'buy.insufficient': 'A bought round costs {price} tokens. You have {balance}.',
  'buy.notInMission': 'The vault is shut during a Mission. Buy once you are back on the floor.',
  'buy.result': 'paid {price} · won {win} · net {net}',
  'shop.title': 'Vault Shop',
  'shop.lede': 'Cosmetics for Unit 7, paid with tokens you earned. Nothing here can change a spin.',
  'shop.equip': 'Equip',
  'shop.equipped': 'Equipped',
  'shop.owned': 'Owned',
  'shop.locked': 'Not owned',
  'shop.buy': 'Buy · {price}',
  'shop.noFunds': 'Not enough tokens.',
  'shop.bought': '{name} equipped.',
  'shop.eye.teal': 'Teal eyes',
  'shop.eye.ice': 'Ice eyes',
  'shop.eye.violet': 'Violet eyes',
  'shop.eye.amber': 'Amber eyes',
});

const EL = Object.freeze({
  'tutorial.welcome.title': 'Καλώς ήρθες στο Slot Lab',
  'tutorial.welcome.body':
    'Αυτό είναι ένα φρουτάκι όπου δεν χάνεις χρήματα. Παίζεται με μάρκες — δωρεάν credits παιχνιδιού. Ξεκινάς με 1.000.',
  'tutorial.welcome.rate':
    'Μακροπρόθεσμα επιστρέφει το 96% όσων ποντάρεις. Είναι το ποσοστό επιστροφής — όχι υπόσχεση για κάθε περιστροφή.',
  'tutorial.welcome.start': 'Δείξε μου πώς',
  'tutorial.welcome.skip': 'Παράλειψη',

  'tutorial.spin.title': 'Πάτησε SPIN',
  'tutorial.spin.body':
    'Κάθε περιστροφή ποντάρει το τρέχον ποντάρισμα — 20 μάρκες αρχικά. Οι τροχοί αποφασίζουν· τίποτα δεν κρύβεται.',

  'tutorial.win.title': 'Αυτό είναι κέρδος',
  'tutorial.win.body':
    'Τα κέρδη επιστρέφουν απευθείας στις μάρκες σου. Το ποντάρισμα χάνεται έτσι κι αλλιώς — έτσι δουλεύει το μηχάνημα.',

  'tutorial.loss.title': 'Αυτή τη φορά τίποτα',
  'tutorial.loss.body':
    'Οι περισσότερες περιστροφές δεν πληρώνουν. Το ποντάρισμα χάνεται· αυτό είναι το πλεονέκτημα του σπιτιού. Οι μάρκες είναι δωρεάν και η αναπλήρωση σου δίνει 1.000 αν μείνεις χωρίς.',

  'tutorial.bet.note':
    'Ποντάρισμα: με − και +. Μικρότερα ποντάσματα διαρκούν περισσότερο· μεγαλύτερα έχουν μεγαλύτερες διακυμάνσεις.',

  'tutorial.done.title': 'Αυτά είναι τα βασικά',
  'tutorial.done.body': 'Χρησιμοποίησε τις καρτέλες στην κορυφή για να βρεις ό,τι χρειάζεσαι:',
  'tutorial.tab.play': 'Παιχνίδι — το μηχάνημα και η περίοδός σου.',
  'tutorial.tab.run':
    'Αποστολή — δωρεάν πρόκληση τεσσάρων πράξεων. Χωρίς ποντάρισμα μαρκών· κάθε πράξη πληρώνει μάρκες.',
  'tutorial.tab.goals':
    'Στόχοι — τρεις αποστολές, ημερήσιο μπόνους και 14 διακρίσεις. Τίποτα δεν λήγει.',
  'tutorial.tab.info':
    'Πώς παίζεται — πληρωμές, ακριβείς πιθανότητες και απόδειξη δικαιοσύνης.',
  'tutorial.done.action': 'Το έπιασα',

  'tip.close': 'Κλείσιμο',

  'help.button': 'Πώς παίζεται',
  'help.title': 'Πώς παίζεται',
  'help.tokens.title': 'Μάρκες',
  'help.tokens.body':
    'Οι μάρκες είναι δωρεάν credits παιχνιδιού. Δεν αγοράζονται και δεν είναι χρήματα. Αν μείνεις χωρίς, η αναπλήρωση στο «Πώς παίζεται» σου δίνει 1.000 δωρεάν.',
  'help.spin.title': 'Περιστροφή',
  'help.spin.body':
    'Το SPIN χρησιμοποιεί το τρέχον ποντάρισμα. Κάθε αποτέλεσμα είναι τυχαίο: μια περιστροφή μπορεί να μην πληρώσει, να δώσει λίγα ή πολλά.',
  'help.rtp.title': 'RTP με απλά λόγια',
  'help.rtp.body':
    'RTP σημαίνει επιστροφή στον παίκτη. Με RTP 96%, σε πάρα πολλές περιστροφές το παιχνίδι επιστρέφει περίπου 96 μάρκες για κάθε 100 που ποντάρονται. Είναι μέσος όρος, όχι υπόσχεση για την επόμενη περιστροφή.',
  'help.pay.title': 'Πληρωμές',
  'help.pay.body':
    'Οι γραμμές πληρώνουν από αριστερά προς δεξιά. Βάλε 3 σύμβολα SCATTER οπουδήποτε στο πλέγμα για να πάρεις {count} δωρεάν περιστροφές. Η μπάρα πάνω από τους τροχούς τις μετρά για σένα.',
  'help.buy.title': 'Αγορά του γύρου',
  'help.buy.body':
    'Πλήρωσε για τον γύρο δωρεάν περιστροφών αντί να περιμένεις 3 SCATTER: {price}× το ποντάρισμα, μέση επιστροφή {rtp}%. Ίδιος γύρος, ίδια μαθηματικά, σε μάρκες — ποτέ πραγματικά χρήματα.',
  'help.run.title': 'Αποστολή',
  'help.run.body':
    'Η Αποστολή είναι ξεχωριστή πρόκληση: 15 περιστροφές ανά πράξη, τέσσερις πράξεις, χωρίς ποντάρισμα μαρκών. Κάθε πράξη που περνάς πληρώνει μάρκες.',
  'help.goals.title': 'Στόχοι',
  'help.goals.body':
    'Τρεις αποστολές κάθε φορά, ένα ημερήσιο μπόνους επίσκεψης και 14 διακρίσεις. Τίποτα δεν λήγει.',
  'help.odds.title': 'Απόδειξη',
  'help.odds.body':
    'Το «Πώς παίζεται» δείχνει τη θεωρητική και την πραγματική απόδοση, τον πίνακα πληρωμών και την απόδειξη δικαιοσύνης κάθε περιστροφής.',
  'help.close': 'Κλείσιμο',

  'ui.tokens': 'Μάρκες',
  'ui.bet': 'Ποντάρισμα',
  'ui.betDown': 'Μείωση ποντάσματος',
  'ui.betUp': 'Αύξηση ποντάσματος',
  'ui.sound': 'Ήχος',
  'ui.soundOff': 'Ήχος ανενεργός',
  'ui.language': 'Γλώσσα',
  'ui.help': 'Πώς παίζεται',
  'ui.tab.play': 'Παιχνίδι',
  'ui.tab.run': 'Αποστολή',
  'ui.tab.goals': 'Στόχοι',
  'ui.tab.info': 'Πώς παίζεται',
  'ui.footer': 'Παιχνίδι με μάρκες — χωρίς πραγματικά χρήματα, αγορές ή διαφημίσεις.',
  'ui.footer.maths': 'Τα μαθηματικά επαληθεύονται με προσομοίωση.',
  'ui.spinSub.free': '{bet} μάρκες · δωρεάν παιχνίδι',
  'ui.spinSub.run': 'Πράξη {n} · {spins} απομένουν · χωρίς μάρκες',
  'ui.spinSub.mission': 'χωρίς μάρκες',
  'ui.auto.offRun': 'Το αυτόματο είναι ανενεργό στην Αποστολή',
  'ui.auto.mission': 'Αυτόματο στην Αποστολή',
  'ui.auto.missionHint': 'Στην Αποστολή, το αυτόματο σταματά σε κάθε επιλογή αναβάθμισης. Διάλεξε κάρτα και ξεκίνησέ το ξανά αν θέλεις.',
  'ui.auto.act': 'Αυτή η πράξη · {spins} περιστροφές',
  'ui.auto.actOne': 'Αυτή η πράξη · 1 περιστροφή',
  'ui.featureHint': '3 χρυσά αστέρια SCATTER → {count} δωρεάν περιστροφές',
  'ui.auto.stop': 'Διακοπή αυτόματου',
  'ui.auto.start': 'Αυτόματο',
  'ui.auto.10': '10 περιστροφές',
  'ui.auto.25': '25 περιστροφές',
  'ui.auto.50': '50 περιστροφές',
  'ui.auto.100': '100 περιστροφές',
  'ui.auto.custom': 'Προσαρμογή',
  'ui.auto.go': 'Πάμε',
  'ui.auto.until': 'Μέχρι να σταματήσω',
  'ui.auto.menu': 'Πλήθος αυτόματων περιστροφών',
  'ui.target': 'στόχος',
  'ui.tip.close': 'Κλείσιμο συμβουλής',

  'info.pay': 'Πληρωμές',
  'info.odds': 'Οι πιθανότητες',
  'info.fair': 'Δικαιοσύνη',

  'play.title': 'Παιχνίδι',
  'play.intro':
    'Το SPIN ποντάρει {bet} μάρκες από το υπόλοιπό σου. Οι μάρκες είναι δωρεάν credits παιχνιδιού — όχι χρήματα.',
  'play.spins': 'Περιστροφές αυτής της επίσκεψης',
  'play.return': 'Απόδοση περιόδου',
  'play.biggest': 'Μεγαλύτερο κέρδος',
  'play.balance': 'Υπόλοιπο μαρκών',
  'play.learn': 'Νέος εδώ; Άνοιξε τον πλήρη οδηγό.',
  'play.helpBtn': 'Πώς παίζεται',
  'play.info':
    'Ο πίνακας πληρωμών, οι ακριβείς πιθανότητες και η απόδειξη δικαιοσύνης είναι στο «Πώς παίζεται».',

  'pay.title': 'Πίνακας πληρωμών',
  'pay.symbol': 'Σύμβολο',
  'pay.five': '5 ίδια',
  'pay.four': '4 ίδια',
  'pay.three': '3 ίδια',
  'pay.perLine':
    'Τα κέρδη γραμμής πληρώνονται ανά γραμμή: το ποντάρισμα μοιράζεται σε 20 γραμμές, άρα με 20 μάρκες ο πίνακας είναι ακριβής. Με μεγαλύτερο ποντάρισμα πολλαπλασίασε επί ποντάρισμα ÷ 20.',
  'pay.scatter':
    '3+ χρυσά αστέρια SCATTER οπουδήποτε δίνουν {count} δωρεάν περιστροφές · επιπλέον +{retrigger}, ×{mult} · πληρωμή SCATTER: {a}x / {b}x / {c}x ποντάρισμα',

  'lab.title': 'Το Εργαστήριο',
  'lab.theoretical': 'Θεωρητική απόδοση',
  'lab.session': 'Απόδοση περιόδου',
  'lab.spins': 'Περιστροφές',
  'lab.rtpExplain':
    'RTP σημαίνει επιστροφή στον παίκτη. {rtp}% σημαίνει περίπου {rtp} μάρκες επιστροφή ανά 100 που ποντάρονται, σε πάρα πολλές περιστροφές—όχι σε κάθε περιστροφή.',
  'lab.body':
    'Μια γραμμή κερδίζει περίπου στο {hit}% των περιστροφών. 3 SCATTER εμφανίζονται περίπου 1 στις {trigger}. Μέγιστο κέρδος γραμμής: {max}x ποντάρισμα. Τα δωρεάν spins δίνουν περίπου {share}% των επιστροφών.',
  'lab.refill': 'Έμεινες χωρίς μάρκες — πάρε 1.000 δωρεάν',

  'fair.title': 'Αποδεδειγμένα δίκαιο',
  'fair.serverCommit': 'Δέσμευση server seed:',
  'fair.clientSeed': 'Client seed:',
  'fair.serverSeed': 'Server seed:',
  'fair.note':
    'Η περιστροφή N χρησιμοποιεί HMAC-SHA256(serverSeed, clientSeed + ":" + N). Το nonce ξεκινά από 0 και αυξάνεται σε κάθε γύρο.',
  'fair.rotate': 'Αλλαγή seed',
  'fair.tokenNote': 'Οι μάρκες δεν είναι χρήματα. Δεν μπορείς να τις αγοράσεις, να τις πουλήσεις ή να τις εξαργυρώσεις. Αν τελειώσουν, ο ανεφοδιασμός δίνει άλλες 1.000.',

  'run.title': 'Αποστολή',
  'run.jobTag': 'Ο στόχος σου',
  'run.intro': 'Φτάσε τον στόχο σκορ σε 15 περιστροφές. Δεν χάνεις μάρκες.',
  'run.why': 'Μια πράξη δίνει μάρκες και κάρτα. Οι κάρτες ανεβάζουν μόνο το σκορ — οι πληρωμές μένουν ίδιες.',
  'run.rulesSummary': 'Πώς λειτουργεί η Αποστολή',
  'run.rules': 'Δεν ποντάρεις μάρκες. Έχεις 15 περιστροφές ανά πράξη. Πέρνα τον στόχο για αναβάθμιση και μάρκες. Ένα τυχαίο γεγονός πολλαπλασιάζει μόνο το σκορ Αποστολής, ποτέ τις πληρωμές. Πέρνα 4 πράξεις για μπόνους 1.000 μαρκών.',
  'run.storySummary': 'Αρχείο της Μονάδας 7 · {got} / {total} ανακτημένα',
  'run.start': 'Ξεκίνα Αποστολή',
  'run.resume': 'Αποθηκευμένη Αποστολή · Πράξη {act}',
  'run.resumeAction': 'Συνέχισε Αποστολή',
  'run.checkpointNote': 'Προαιρετική αποθήκευση στην αρχή της πράξης. Κοστίζει μάρκες· η συνέχιση τη χρησιμοποιεί μία φορά.',
  'run.savedAt': 'Αποθηκεύτηκε {time}',
  'run.discardSave': 'Διαγραφή σημείου',
  'run.saveAct': 'Αποθήκευση · {cost} μάρκες',
  'run.replaceSave': 'Αντικατάσταση σημείου · {cost} μάρκες',
  'run.saveInsufficient': 'Χρειάζεσαι {cost} μάρκες για να αποθηκεύσεις εδώ.',
  'run.savedToast': 'Η Αποστολή αποθηκεύτηκε · {cost} μάρκες',
  'run.saveDiscarded': 'Το αποθηκευμένο σημείο διαγράφηκε.',
  'run.saveMissing': 'Δεν υπάρχει αποθηκευμένη Αποστολή.',
  'run.saveResumeNote': 'Το σημείο χρησιμοποιείται μία φορά. Η συνέχιση το καταναλώνει· μπορείς να πληρώσεις για νέα αποθήκευση στην αρχή οποιασδήποτε πράξης.',
  'run.stageReward': '+{reward} μάρκες',
  'run.stageNumber': 'Πράξη {n}',
  'run.actGoal': 'Φτάσε {target} σε 15 περιστροφές για +{reward} μάρκες.',
  'run.free': 'Δωρεάν πρόκληση · δεν αφαιρούνται μάρκες. Οι πράξεις που περνάς πληρώνουν μάρκες.',
  'run.best': 'Καλύτερη Αποστολή:',
  'run.bestWon': 'και οι τέσσερις πράξεις ολοκληρώθηκαν',
  'run.bestActsOne': '{n} πράξη',
  'run.bestActsMany': '{n} πράξεις',
  'run.act': 'Πράξη {n} · {stage}',
  'run.ofTarget': 'από {target}x · {spins} περιστροφές ακόμη',
  'run.ofTargetOne': 'από {target}x · {spins} περιστροφή ακόμη',
  'run.spinsLeft': '{spins} περιστροφές ακόμη',
  'run.spinsLeftOne': '{spins} περιστροφή ακόμη',
  'run.yourMachine': 'Το μηχάνημά σου',
  'run.rtpExact': 'Ακριβές μακροχρόνιο RTP',
  'run.rtpPlain': 'RTP είναι ο μέσος όρος σε πολλές περιστροφές. Δεν προβλέπει την επόμενη.',
  'run.vsCert': 'έναντι πιστοποιημένου 96.00%',
  'run.yield': 'Απόδοση συμβόλων / περιστροφή',
  'run.yieldShort': '≈{n}x / περιστροφή',
  'run.routeSummary': 'Διαδρομή · 4 πράξεις',
  'run.scoreSummary': 'Τι μετράει το Σκορ',
  'run.eventOdds': 'Η Μονάδα 7 κινείται στο {any}% των περιστροφών: ×2 στο {two}%, ×3 στο {three}% — περίπου 1 στις {oneIn}.',
  'run.trigger': 'Ενεργοποίηση δώρου',
  'run.machineDetails': 'Στοιχεία μηχανής — RTP, πιθανότητες και seed',
  'win.partLines': 'γραμμές {n}',
  'win.partYield': 'απόδοση {n}',
  'win.missionScore': 'Σκορ Αποστολής',
  'win.yieldOnly': 'Απόδοση +{n} πόντοι',
  'run.scoreNote':
    'Το σκορ Αποστολής μετρά κέρδη γραμμών και μπόνους συμβόλων. Ένα Γεγονός Θησαυροφυλακίου μπορεί να πολλαπλασιάσει μόνο αυτό το σκορ· οι πληρωμές μαρκών και το RTP δεν αλλάζουν.',
  'mission.event.steady': 'Η Μονάδα 7 κοιμάται',
  'mission.event.surge': 'Η Μονάδα 7 οσμίζεται',
  'mission.event.flare': 'Η Μονάδα 7 χτυπά',
  'mission.event.multiplier': '×{n} ΣΚΟΡ',
  'mission.event.note': 'Μόνο σκορ Αποστολής · οι μάρκες και το RTP δεν αλλάζουν',
  'run.seed': 'Seed Αποστολής',
  'run.modeActive':
    'Το μεγάλο <b>SPIN</b> παίζει αυτή την Αποστολή τώρα. Μπορείς να αλλάξεις καρτέλα — η πρόοδός σου μένει στο μηχάνημα.',
  'run.abandon': 'Εγκατάλειψη Αποστολής',
  'run.over': 'Η Αποστολή τελείωσε',
  'run.complete': 'Η Αποστολή ολοκληρώθηκε',
  'run.abandoned': 'Η Αποστολή εγκαταλείφθηκε',
  'run.stepped': 'Αποχώρησες',
  'run.allFour': 'Και οι τέσσερις πράξεις',
  'run.allFourCleared': 'Και οι τέσσερις πράξεις καθάρισαν',
  'run.fell': 'Έπεσες στην πράξη {n}',
  'run.actsCleared': '{cleared} από {total} πράξεις καθάρισαν · {points} πόντοι',
  'run.actsClearedShort': '{cleared} από {total} πράξεις · {points} πόντοι',
  'run.newBest': 'Νέα καλύτερη Αποστολή',
  'run.finalRtp': 'Τελικό RTP κατασκευής',
  'run.bestSoFar': 'Καλύτερη Αποστολή μέχρι τώρα',
  'run.fragments': 'Θραύσματα αρχείου',
  'run.finalMachine': 'Τελικό μηχάνημα',
  'run.again': 'Νέα Αποστολή',
  'run.back': 'Πίσω στο μηχάνημα',
  'run.finishFirst': 'Τελείωσε πρώτα την τρέχουσα περιστροφή.',
  'run.started': 'Η Αποστολή ξεκίνησε · Πράξη 1, στόχος {target}x',
  'run.actToast': 'Πράξη {n} · {stage} — στόχος {target}x',
  'run.utility': 'βοηθητικό',
  'run.yieldChip': 'απόδοση ×{mult}',
  'run.noArchetype': 'Κανένα αρχέτυπο ακόμη — κάθε κάρτα ξεκινά ένα.',
  'run.noneYet': 'Καμία ακόμη.',
  'run.pts': 'πόντοι',
  'run.oneIn': '1 στις {n}',

  'draft.title': 'Πράξη {n} πέρασε',
  'draft.body': 'Στόχος: {target}x',
  'draft.scoreLabel': 'ΣΚΟΡ ΠΡΑΞΗΣ',
  'draft.choose': 'Διάλεξε μία.',
  'draft.rtpQuick': 'RTP = μάρκες που επιστρέφουν ανά 100 που ποντάρονται, σε πολλές περιστροφές—όχι υπόσχεση για την επόμενη.',
  'draft.rtpChip': '+{points} μον. RTP',
  'draft.rtpChipTitle': 'Μακροχρόνιο RTP μηχανήματος {before}% → {after}%',
  'draft.utilityChip': 'RTP αμετάβλητο',
  'draft.logSummary': 'Βρέθηκε θραύσμα ιστορίας · πάτησε για ανάγνωση',
  'draft.impactLabel': 'ΕΠΙΔΡΑΣΗ ΣΤΗΝ ΚΑΤΑΣΚΕΥΗ',
  'draft.currentRtp': 'Μακροχρόνιο RTP μηχανήματος',
  'draft.rtpChange': '{before}% → {after}%',
  'draft.rtpDelta': '{sign}{points} μον.',
  'draft.runOnly': 'Αναβάθμιση Αποστολής · το RTP δεν αλλάζει',
  'draft.owned': 'κατοχή ×{n}',
  'draft.stackCount': 'Κατοχή {owned} / {max}',
  'draft.reroll': 'Αλλαγή',
  'draft.rerollCount': 'Αλλαγή ({n})',
  'draft.rerollNone': '— καμία ακόμη',
  'draft.next': 'Επόμενος στόχος:',

  'chapter.tag': 'Πράξη {n} · Κεφάλαιο',
  'chapter.target': 'Στόχος {target}x · {spins} περιστροφές',
  'chapter.begin': 'Ξεκίνα πράξη',
  'chapter.moreLog': 'Περισσότερα από την καταγραφή · {n}',
  'chapter.logRecovered': 'Καταγραφή ανακτήθηκε',
  'chapter.notebook': 'Το αρχείο της Μονάδας 7',
  'chapter.fragments': 'Θραύσματα που ανακτήθηκε: <b>{got} / {total}</b>',
  'chapter.sealed': 'Πράξη {n} · σφραγισμένη',

  'goals.title': 'Στόχοι',
  'goals.daysOne': 'ημέρα στη σειρά',
  'goals.daysMany': 'ημέρες στη σειρά',
  'goals.logged': 'Η σημερινή επίσκεψη καταγράφηκε: <b>+{n} μάρκες</b>.',
  'goals.notLogged': 'Η σημερινή επίσκεψη δεν καταγράφηκε ακόμη.',
  'goals.bestOne': 'Καλύτερο {best} · {days} επίσκεψη συνολικά.',
  'goals.bestMany': 'Καλύτερο {best} · {days} επισκέψεις συνολικά.',
  'goals.missed':
    'Μια χαμένη ημέρα ξεκινά το σερί από την αρχή· χάνεις το μπόνους, τίποτα άλλο.',
  'goals.logVisit': 'Καταγραφή σημερινής επίσκεψης',
  'goals.missions': 'Αποστολές',
  'goals.missionsNote':
    'Τρεις κάθε φορά. Δεν λήγουν ποτέ και καταγράφουν μόνο ό,τι έκαναν πραγματικά τα μαθηματικά.',
  'goals.valueTitle': 'Τι αγοράζουν οι μάρκες σου',
  'goals.valueSpins': '{n} περιστροφές με {bet}',
  'goals.valueNote': 'Χωρίς αγορές, χωρίς εξαργύρωση, χωρίς κάρτα.',
  'goals.completed': 'Ολοκληρώθηκαν:',
  'goals.achievements': 'Διακρίσεις · {n} / {total}',
  'goals.lifetime': 'Συνολικά',
  'goals.stat.spins': 'Περιστροφές',
  'goals.stat.wins': 'Κέρδη',
  'goals.stat.streak': 'Καλύτερο σερί',
  'goals.stat.features': 'Δώρα',
  'goals.stat.tokens': 'Μάρκες που κέρδισες',
  'goals.stat.acts': 'Πράξεις που καθάρισες',
  'goals.stat.runs': 'Αποστολές που κερδήθηκαν',
  'goals.stat.missions': 'Αποστολές',
  'goals.footer':
    'Οι αποστολές πληρώνουν μάρκες· οι διακρίσεις είναι αρχείο και δεν πληρώνουν. Οι μάρκες είναι δωρεάν — η αναπλήρωση σου δίνει κι άλλες αν μείνεις χωρίς.',

  'toast.outOfTokens':
    'Έμεινες χωρίς μάρκες — η αναπλήρωση σου δίνει 1.000 δωρεάν ή χαμήλωσε το ποντάρισμα.',
  'toast.autoOffRun': 'Το αυτόματο είναι ανενεργό στην Αποστολή — κάθε περιστροφή είναι απόφαση.',
  'toast.autoStopOut': 'Το αυτόματο σταμάτησε — έμεινες χωρίς μάρκες.',
  'toast.autoDone': 'Το αυτόματο τελείωσε · {spins} περιστροφές · καθαρό {sign}{net} μάρκες',
  'toast.autoMissionDone': 'Το αυτόματο τελείωσε · {spins} περιστροφές Αποστολής.',
  'toast.autoActStop': 'Το αυτόματο σταμάτησε για επιλογή αναβάθμισης. Διάλεξε κάρτα και ξεκίνησέ το ξανά.',
  'toast.autoWait': 'Τελείωσε πρώτα την περιστροφή ή την επιλογή και μετά ξεκίνα το αυτόματο.',
  'toast.secondWind': 'Δεύτερη Ανάσα — η πράξη σου δίνει {n} περιστροφές ακόμη.',
  'toast.refill': 'Προστέθηκαν 1.000 δωρεάν μάρκες. Είναι μάρκες, όχι χρήματα.',
  'toast.actCleared': 'Η πράξη καθάρισε · +{n} μάρκες',
  'toast.fragmentRecovered': 'ανακτήθηκε θραύσμα αρχείου',
  'toast.directiveOne': 'Ολοκληρώθηκε: {name} · +{paid} μάρκες',
  'toast.directiveMany': 'Ολοκληρώθηκαν {n} αποστολές · +{paid} μάρκες',
  'toast.achievementOne': 'διάκριση · {name}',
  'toast.achievementMany': '{n} διακρίσεις · {names}',
  'toast.visit': 'Ημέρα {n} στη σειρά · +{reward} μάρκες',

  'win.unit.tokens': 'μάρκες',
  'win.unit.runPoints': 'πόντοι Αποστολής',
  'win.none': 'κανένα κέρδος',
  'win.noLine': 'χωρίς γραμμή',
  'win.eventTimes': '{base} × {mult}',
  'win.tier.big': 'ΜΕΓΑΛΟ ΚΕΡΔΟΣ',
  'win.tier.mega': 'ΤΕΡΑΣΤΙΟ ΚΕΡΔΟΣ',
  'win.tier.legendary': 'ΘΡΥΛΙΚΟ',

  'feature.unlocked': '3 SCATTER → {count} ΔΩΡΕΑΝ ΠΕΡΙΣΤΡΟΦΕΣ',
  'feature.gateTitle': 'ΤΟ ΘΗΣΑΥΡΟΦΥΛΑΚΕΙΟ ΑΝΟΙΓΕΙ',
  'feature.gateSpins': '{count} ΔΩΡΕΑΝ ΠΕΡΙΣΤΡΟΦΕΣ',
  'feature.gateSub': 'Οι γραμμές πληρώνουν ×{mult} εδώ μέσα.',
  'feature.gateTap': 'πάτησε για συνέχεια',
  'feature.label': 'ΔΩΡΕΑΝ ΠΕΡΙΣΤΡΟΦΗ {n} / {total}',
  'feature.done': 'ΤΕΛΟΣ ΔΩΡΕΑΝ ΠΕΡΙΣΤΡΟΦΩΝ',
  'feature.sub': 'περιστροφή {n} από {total}',
  'feature.summary': '{total} δωρεάν περιστροφές · ×{mult}',
  'feature.retriggerOne': '+{n} επανενεργοποίηση',
  'feature.retriggerMany': '+{n} επανενεργοποιήσεις',
  'feature.skip': 'ΠΑΡΑΛΕΙΨΗ',

  'buy.open': 'Αγόρασέ το',
  'buy.why': 'Πλήρωσε τώρα για τις δωρεάν περιστροφές αντί να περιμένεις να ενεργοποιηθούν',
  'buy.title': 'Αγορά γύρου θησαυροφυλακείου',
  'buy.price': 'Πληρώνεις',
  'buy.round': 'Παίρνεις',
  'buy.roundValue': '{count} δωρεάν περιστροφές, γραμμές ×{mult}',
  'buy.average': 'Μέση επιστροφή',
  'buy.note': 'Ένας αγορασμένος γύρος επιστρέφει κατά μέσο όρο {rtp}% της τιμής του. Η τιμή στρογγυλεύεται προς τα κάτω, οπότε είναι λίγο πάνω από το πάτωμα — τα ίδια μαθηματικά, όχι καλύτερα. Τίποτα εδώ δεν είναι πραγματικά χρήματα.',
  'buy.confirm': 'Πλήρωσε {price}',
  'buy.cancel': 'Όχι τώρα',
  'buy.insufficient': 'Ένας αγορασμένος γύρος κοστίζει {price} μάρκες. Έχεις {balance}.',
  'buy.notInMission': 'Το θησαυροφυλάκειο είναι κλειστό στην Αποστολή. Αγόρασε όταν επιστρέψεις στο πάτωμα.',
  'buy.result': 'πλήρωσες {price} · κέρδισες {win} · καθαρό {net}',
  'shop.title': 'Κατάστημα θησαυροφυλακείου',
  'shop.lede': 'Καλλωπισμός για τη Μονάδα 7, με μάρκες που κέρδισες. Τίποτα εδώ δεν αλλάζει μια περιστροφή.',
  'shop.equip': 'Ενεργοποίησε',
  'shop.equipped': 'Ενεργό',
  'shop.owned': 'Δικό σου',
  'shop.locked': 'Δεν το έχεις',
  'shop.buy': 'Αγόρασε · {price}',
  'shop.noFunds': 'Δεν έχεις αρκετές μάρκες.',
  'shop.bought': 'Το {name} είναι ενεργό.',
  'shop.eye.teal': 'Τιρκουάζ μάτια',
  'shop.eye.ice': 'Παγωμένα μάτια',
  'shop.eye.violet': 'Βιολετί μάτια',
  'shop.eye.amber': 'Κεχριμπαρένια μάτια',
});

export const MESSAGES = Object.freeze({ en: EN, el: EL });

let current = DEFAULT_LANG;

export function currentLang() {
  return current;
}

/** Set the active language. Unknown codes fall back to English. */
export function setCurrentLang(lang) {
  current = LANGS.includes(lang) ? lang : DEFAULT_LANG;
  return current;
}

/** Fill {placeholders}; unknown keys are left visible on purpose. */
export function fill(text, vars = {}) {
  return String(text).replace(/\{(\w+)\}/g, (match, key) =>
    Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : match);
}

/** Look up a key in a specific language, falling back to English. */
export function tFor(lang, key, vars = {}) {
  const bucket = MESSAGES[LANGS.includes(lang) ? lang : DEFAULT_LANG];
  const line = bucket[key] ?? MESSAGES[DEFAULT_LANG][key] ?? key;
  return fill(line, vars);
}

/** Look up a key in the active language. */
export function t(key, vars = {}) {
  return tFor(current, key, vars);
}

export function keysFor(lang) {
  return Object.keys(MESSAGES[LANGS.includes(lang) ? lang : DEFAULT_LANG]);
}

export function allKeys() {
  return Object.keys(MESSAGES[DEFAULT_LANG]);
}

/** Keys another language is missing (used by tests and future tooling). */
export function missingKeys(lang) {
  if (!LANGS.includes(lang)) return allKeys();
  return allKeys().filter((key) => !(key in MESSAGES[lang]));
}

// ---------------------------------------------------------------------------
// Content tables. These translate data owned by the pure modules without
// touching their English exports: tests keep validating one canonical dataset.
// ---------------------------------------------------------------------------

const MISSION_EL = Object.freeze({
  spin10: ['Ζέστανε τους τροχούς', 'Παίξε 10 περιστροφές.'],
  spin30: ['Κράτησέ το ξύπνιο', 'Παίξε 30 περιστροφές.'],
  win5: ['Μάζεψε κάτι', 'Πέτυχε 5 κερδοφόρες περιστροφές.'],
  win15: ['Στατιστικός θόρυβος', 'Πέτυχε 15 κερδοφόρες περιστροφές.'],
  streak3: ['Οι τροχοί θυμούνται', 'Κέρδισε 3 περιστροφές στη σειρά.'],
  feature1: ['Άνοιξε το θησαυροφυλάκιο', 'Ενεργοποίησε τις δωρεάν περιστροφές.'],
  feature2: ['Υποτροπή', 'Ενεργοποίησε τις δωρεάν περιστροφές δύο φορές.'],
  big1: ['Ανωμαλία', 'Πέτυχε κέρδος 5x το ποντάρισμα ή περισσότερο.'],
  big3: ['Επανάλαβε την ανωμαλία', 'Πέτυχε τρία κέρδη 5x ή περισσότερο.'],
  scatter4: ['Τέσσερα από αυτά', 'Πέτυχε 4 Scatter σε μία περιστροφή.'],
  act1: ['Καθάρισε ένα δωμάτιο', 'Ολοκλήρωσε μία πράξη σε μια Αποστολή.'],
  act4: ['Εξοικειώθηκες με το μηχάνημα', 'Ολοκλήρωσε τέσσερις πράξεις συνολικά.'],
  draft3: ['Χτίσε κάτι', 'Επίλεξε τρεις κάρτες.'],
  run1: ['Τελείωσε ό,τι ξεκινάς', 'Ολοκλήρωσε μια Αποστολή, με κέρδος ή χωρίς.'],
  runwin: ['Το υποκείμενο', 'Ολοκλήρωσε και τις τέσσερις πράξεις μιας Αποστολής.'],
  tokens500: ['Χρηματοδοτημένος', 'Κέρδισε 500 μάρκες.'],
});

const ACHIEVEMENT_EL = Object.freeze({
  power: ['Ισχύς', 'Παίξε την πρώτη σου περιστροφή.'],
  hundred: ['Εκατό', 'Παίξε 100 περιστροφές.'],
  thousand: ['Δέκα χιλιάδες ώρες', 'Παίξε 1.000 περιστροφές.'],
  feature: ['Ανοίγει το θησαυροφυλάκιο', 'Ενεργοποίησε τις δωρεάν περιστροφές.'],
  feature10: ['Υποτροπή', 'Ενεργοποίησε τις δωρεάν περιστροφές 10 φορές.'],
  streak4: ['Οι τροχοί θυμούνται', 'Κέρδισε 4 περιστροφές στη σειρά.'],
  mega: ['Ανωμαλία', 'Πέτυχε κέρδος 20x το ποντάρισμα.'],
  legendary: ['Ρήξη περιορισμού', 'Πέτυχε κέρδος 100x το ποντάρισμα.'],
  operator: ['Χειριστής', 'Ξεκίνησε μια Αποστολή.'],
  acts10: ['Εξοικειωμένος', 'Ολοκλήρωσε 10 πράξεις συνολικά.'],
  subject: ['Υποκείμενο', 'Ολοκλήρωσε και τις τέσσερις πράξεις.'],
  log: ['Ολόκληρο το αρχείο', 'Ανάκτησε και τα τέσσερα θραύσματα.'],
  regular: ['Τακτικός', 'Επισκέψου επτά ημέρες στη σειρά.'],
  tokens5k: ['Χρηματοδοτημένος', 'Κέρδισε 5.000 μάρκες.'],
});

const CARD_EN = Object.freeze({
  high_roller: 'SEVEN, CROWN and GEM line wins pay 1.5× as much.',
  seven_heaven: 'A winning SEVEN line pays 3×.',
  gem_cutter: 'GEM and CROWN line wins pay 1.6× as much.',
  wild_bloom: 'WILD symbols are more likely on every reel (+30% reel weight).',
  wildstorm: 'WILD symbols are much more likely on every reel (+70% reel weight).',
  longer_feature: 'Get 4 extra free spins each time 3 SCATTERs trigger the feature.',
  rich_mult: 'Free-spin line wins get +1 to their multiplier.',
  scatter_cash: 'Every SCATTER payout is multiplied by 4.',
  scatter_magnet: 'SCATTERs are more likely on every reel (+20% reel weight). One copy only.',
  penny_press: '10, J and Q line wins pay 1.25× as much.',
  court_cards: 'K and A line wins pay 1.4× as much.',
  line_boost: 'Every winning line pays 12% more in this Mission.',
  second_wind: 'One rescue: get 8 extra spins if an act would end.',
  extra_spin: 'Start each later act with 2 extra spins.',
  reroll: 'Get one extra reroll whenever you choose an upgrade.',
});

const CARD_EL = Object.freeze({
  high_roller: ['Υψηλός Παίκτης', 'Οι κερδοφόρες γραμμές SEVEN, CROWN και GEM πληρώνουν 1,5×.'],
  seven_heaven: ['Επτά Ουρανοί', 'Μια κερδοφόρα γραμμή SEVEN πληρώνει 3×.'],
  gem_cutter: ['Κόφτης Πετραδιών', 'Οι κερδοφόρες γραμμές GEM και CROWN πληρώνουν 1,6×.'],
  wild_bloom: ['Άνθιση Wild', 'Τα WILD εμφανίζονται συχνότερα σε κάθε τροχό (+30% βάρος).'],
  wildstorm: ['Θύελλα Wild', 'Τα WILD εμφανίζονται πολύ συχνότερα (+70% βάρος σε κάθε τροχό).'],
  longer_feature: ['Μεγαλύτερο Δώρο', 'Κερδίζεις 4 δωρεάν περιστροφές όταν 3 SCATTER ενεργοποιήσουν το δώρο.'],
  rich_mult: ['Πλούσιος Πολλαπλασιαστής', 'Οι κερδοφόρες γραμμές στις δωρεάν περιστροφές παίρνουν +1 πολλαπλασιαστή.'],
  scatter_cash: ['Μετρητά Scatter', 'Κάθε πληρωμή SCATTER γίνεται 4× μεγαλύτερη.'],
  scatter_magnet: ['Μαγνήτης Scatter', 'Τα SCATTER εμφανίζονται συχνότερα (+20% βάρος). Μόνο μία κάρτα.'],
  penny_press: ['Πρέσα Πένας', 'Οι κερδοφόρες γραμμές 10, J και Q πληρώνουν 1,25×.'],
  court_cards: ['Κάρτες Αυλής', 'Οι κερδοφόρες γραμμές K και A πληρώνουν 1,4×.'],
  line_boost: ['Ενίσχυση Γραμμής', 'Κάθε κερδοφόρα γραμμή πληρώνει 12% περισσότερο στην Αποστολή.'],
  second_wind: ['Δεύτερη Ανάσα', 'Μία διάσωση: παίρνεις 8 περιστροφές αν μια πράξη θα τελείωνε.'],
  extra_spin: ['Έξτρα Περιστροφή', 'Ξεκινάς κάθε επόμενη πράξη με 2 επιπλέον περιστροφές.'],
  reroll: ['Καθαρά Μάτια', 'Μία επιπλέον αλλαγή καρτών κάθε φορά που διαλέγεις αναβάθμιση.'],
});

const STAGE_EL = Object.freeze(['Θέρμανση', 'Η Φθορά', 'Πίεση', 'Το Θησαυροφυλάκιο']);

const TAG_EL = Object.freeze({
  high: 'ΥΨΗΛΑ',
  wild: 'WILD',
  feature: 'ΔΩΡΟ',
  low: 'ΧΑΜΗΛΑ',
  core: 'ΠΥΡΗΝΑΣ',
});

/** Greek text for a mission definition, or the definition itself in English. */
export function missionText(def, lang = current) {
  const el = lang === 'el' ? MISSION_EL[def.id] : null;
  return el ? { name: el[0], desc: el[1] } : { name: def.name, desc: def.desc };
}

/** Greek text for an achievement, or the achievement itself in English. */
export function achievementText(ach, lang = current) {
  const el = lang === 'el' ? ACHIEVEMENT_EL[ach.id] : null;
  return el ? { name: el[0], hint: el[1] } : { name: ach.name, hint: ach.hint };
}

/** Plain-language text for a run card, translated in both shipped languages. */
export function cardText(card, lang = current) {
  if (lang === 'el' && CARD_EL[card.id]) {
    const el = CARD_EL[card.id];
    return { name: el[0], desc: el[1] };
  }
  return { name: card.name, desc: CARD_EN[card.id] ?? card.desc };
}

/** Stage names carry no id, so they are matched by index. */
export function stageName(index, lang = current) {
  const el = lang === 'el' ? STAGE_EL[index] : null;
  return el ?? null;
}

/** Archetype chip label. */
export function tagLabel(tag, lang = current) {
  return lang === 'el' ? (TAG_EL[tag] ?? tag) : null;
}
