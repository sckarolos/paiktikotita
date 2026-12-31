/**
 * ΤΙ? ΠΑΙΚΤΙΚΟΤΗΤΑ; - η λογική του παιχνιδιού.
 * 10 γύροι των 2 ερωτήσεων. Κάθε απάντηση δίνει 0-3 πόντους (η πιο ξεδιάντροπη = 3).
 * Το περιεχόμενο (ερωτήσεις, τίτλοι, εικόνες) είναι στο quiz-data.js.
 * Η πρόοδος αποθηκεύεται στον browser (localStorage), χωρίς server.
 *
 * Μηδενισμός: άνοιξε μία φορά το index.html?reset
 * Προεπισκόπηση: το index.html?results ανοίγει κατευθείαν τα αποτελέσματα, με τυχαίο σκορ. Δεν αποθηκεύει τίποτα.
 */
;(function(window) {
	'use strict';

	var GAME_KEY = 'paixtikotita.game';    // οι ερωτήσεις, οι απαντήσεις και οι εικόνες της παρτίδας
	var INTRO_KEY = 'paixtikotita.intro';  // σε ποια σελίδα της εισαγωγής είναι ο παίκτης
	var VIEW_KEY = 'paixtikotita.view';    // ποιος γύρος (ή τα αποτελέσματα) είναι ανοιχτός
	var ROUNDS = 10;
	var PER_ROUND = 2;
	var MAX_POINTS = 3;                    // το μέγιστο μιας απάντησης
	var PREVIEW = /[?&]results\b/.test(window.location.search);  // μόνο τα αποτελέσματα, χωρίς να πειράζει την παρτίδα

	// ---------- τα κείμενα της οθόνης ({n}, {t}, {name}... συμπληρώνονται) ----------
	var TEXT = {
		soundBtn: 'Ήχος και μουσική ναι / όχι',
		close: 'Κλείσιμο',
		replayVideo: 'Παίξε ξανά το βίντεο',
		start: 'Ξεκίνα τώρα',
		howTo: 'Πώς παίζεται',
		rulesTitle: 'Οι κανόνες (όσο κρατήσουν)',
		rules: [
			'Πάτησε όποιον από τους 10 κύκλους θέλεις για να ξεκινήσεις έναν γύρο.',
			'Κάθε γύρος έχει 2 ερωτήσεις από τα παιχνίδια της παρέας: DMZ, Red Alert 2, AoE 2, AoE 4, Counter-Strike, Diablo 2, WoW και PUBG.',
			'Πούτσο θες, τι θες;',
			'Τελείωσε και τους 10 γύρους για να μάθεις την ανθυποπαιχτικότητά σου.'
		],
		cont: 'Συνέχεια',
		back: 'Πίσω',
		begin: 'Πάμε!',
		resumeProgress: 'Η παρτίδα σου: {n} από {t} γύρους',
		resumeNew: 'Νέο παιχνίδι',
		hint: 'Πάτησε έναν κύκλο για να παίξεις. Κάθε γύρος έχει 2 ερωτήσεις. Τελείωσε και τους 10 για να μάθεις την παιχτικότητά σου.',
		round: 'Γύρος {n} από {t}',
		question: 'Ερώτηση {n} από {t}',
		roundIs: 'Σε αυτόν τον γύρο είσαι...',
		roundPoints: '{n} από {t} πόντους',
		soFar: 'Η παιχτικότητά σου μέχρι τώρα: {pct}% ({n} από {t} γύρους)',
		soFarHint: 'Τελείωσε και τους 10 γύρους για να μάθεις ποιος είσαι στ\' αλήθεια.',
		navBack: '← Πίσω',
		navPrev: '← Προηγούμενο',
		navNext: 'Επόμενο →',
		navList: 'Όλοι οι γύροι',
		seeResult: 'Δες τα αποτελέσματα',
		finalKicker: 'Τα αποτελέσματα βγήκαν!',
		finalLead: 'Μετά από γύρους, είσαι ο...',
		finalLeadPct: 'Μετά από 10 γύρους έχεις...',
		statPct: 'παιχτικότητα',
		perGame: 'Η παιχτικότητά σου ανά παιχνίδι',
		share: 'Στείλ\' το στην παρέα',
		copied: 'Αντιγράφηκε! Κάνε επικόλληση όπου θες.',
		shareText: 'Είμαι {name} ({title}) με {pct}% παιχτικότητα! Εσύ πόση έχεις;',
		thanks: 'Καλή Χρονιά μουνοπανάκια!',
		playAgain: 'Παίξε ξανά',
		youWere: 'Γύρος {n}: {name}',
		album: 'Εικόνες',
		albumKicker: 'Η συλλογή σου',
		albumCount: '{n} από {t} εικόνες',
		albumPage: 'Σελίδα {n} από {t}',
		albumBack: '← Εικόνες',
		luckyBox: 'Τυχερό κουτί',
		openBox: 'Άνοιξέ το!',
		albumEmpty: 'Τελείωσε έναν γύρο και άνοιξε το κουτί για την πρώτη σου εικόνα.'
	};
	function t(key, vals) {
		var s = TEXT[key];
		if( vals ) Object.keys(vals).forEach(function(k) { s = s.replace('{' + k + '}', vals[k]); });
		return s;
	}

	// ---------- οι ερωτήσεις ----------
	var QUESTIONS = {};
	QUIZ_QUESTIONS.forEach(function(q) { QUESTIONS[q.id] = q; });

	function shuffle(a) {
		for( var i = a.length - 1; i > 0; --i ) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; }
		return a;
	}
	// Μοίρασε τις ερωτήσεις στους γύρους: τυχαία σειρά, καμία δύο φορές στην ίδια παρτίδα.
	function deal() {
		var pool = shuffle(Object.keys(QUESTIONS)), out = [];
		for( var r = 0; r < ROUNDS; ++r ) out.push(pool.splice(0, PER_ROUND));
		return out;
	}
	function validDeck(deck) {
		if( !Array.isArray(deck) || deck.length !== ROUNDS ) return false;
		var seen = {};
		return deck.every(function(g) {
			return Array.isArray(g) && g.length === PER_ROUND && g.every(function(id) { var ok = !!QUESTIONS[id] && !seen[id]; seen[id] = true; return ok; });
		});
	}

	// ---------- αποθηκευμένη πρόοδος ----------
	function newGame() {
		return {
			qs: deal(),   // γύρος -> οι 2 ερωτήσεις του
			picks: {},    // γύρος -> οι πόντοι κάθε απάντησης, π.χ. [3, 1]
			photos: {}    // γύρος -> η εικόνα του
		};
	}
	function loadGame() {
		try {
			var g = JSON.parse(localStorage.getItem(GAME_KEY));
			if( g && validDeck(g.qs) && g.picks ) {
				g.photos = g.photos || {};
				Object.keys(g.picks).forEach(function(n) {
					var p = g.picks[n];
					var ok = n >= 1 && n <= ROUNDS && Array.isArray(p) && p.length === PER_ROUND &&
						p.every(function(x) { return x === Math.floor(x) && x >= 0 && x <= MAX_POINTS; });
					if( !ok ) { delete g.picks[n]; delete g.photos[n]; }
				});
				return g;
			}
		} catch(e) {}
		return newGame();
	}
	// Προεπισκόπηση: μια έτοιμη παρτίδα που βγάζει έναν τυχαίο τίτλο (όλοι έχουν την ίδια πιθανότητα).
	function previewGame() {
		var g = newGame(), slots = [], answers = ROUNDS * PER_ROUND, max = answers * MAX_POINTS;
		var rank = Math.floor(Math.random() * QUIZ_RANKS.length), points = Math.ceil((rank + Math.random() * 0.9) * max / QUIZ_RANKS.length);
		for( var n = 1; n <= ROUNDS; ++n ) {
			g.picks[n] = [];
			for( var i = 0; i < PER_ROUND; ++i ) { g.picks[n].push(0); slots.push([n, i]); }
		}
		while( points > 0 ) {  // μοίρασε τους πόντους στην τύχη
			var k = Math.floor(Math.random() * slots.length), s = slots[k];
			points--;
			if( ++g.picks[s[0]][s[1]] >= MAX_POINTS ) slots.splice(k, 1);
		}
		return g;
	}
	function saveGame() {
		if( PREVIEW ) return;
		try { localStorage.setItem(GAME_KEY, JSON.stringify(game)); } catch(e) {}
	}
	if( /[?&]reset\b/.test(window.location.search) ) {
		try { [GAME_KEY, INTRO_KEY, VIEW_KEY].forEach(function(k) { localStorage.removeItem(k); }); } catch(e) {}
	}
	var game = PREVIEW ? previewGame() : loadGame();
	function played() { return Object.keys(game.picks).length; }
	function gameDone() { return played() >= ROUNDS; }

	// ---------- οι εικόνες των κουτιών ----------
	var PHOTOS = window.QUIZ_PICS || [];
	function photoById(id) { for( var i = 0; i < PHOTOS.length; ++i ) if( PHOTOS[i].id === id ) return PHOTOS[i]; return null; }
	function unlockedPhotos() { // [{ photo, day }] με τη σειρά των γύρων
		return Object.keys(game.photos).map(Number).sort(function(a, b) { return a - b; })
			.map(function(d) { return { photo: photoById(game.photos[d]), day: d }; })
			.filter(function(u) { return !!u.photo; });
	}
	// Μία εικόνα στην τύχη, από όσες έχουν βγει τις λιγότερες φορές: καμία δεν ξαναβγαίνει πριν βγουν όλες.
	function pickPhoto() {
		var times = {}, least = Infinity;
		unlockedPhotos().forEach(function(u) { times[u.photo.id] = (times[u.photo.id] || 0) + 1; });
		PHOTOS.forEach(function(p) { least = Math.min(least, times[p.id] || 0); });
		var left = PHOTOS.filter(function(p) { return (times[p.id] || 0) === least; });
		return left.length ? left[Math.floor(Math.random() * left.length)].id : null;
	}
	// Εικόνα που αφαιρέθηκε από το quiz-data.js: δώσε άλλη στη θέση της.
	// (Γύρος χωρίς εικόνα = το κουτί του δεν έχει ανοιχτεί ακόμα, μένει όπως είναι.)
	Object.keys(game.photos).forEach(function(n) {
		if( !photoById(game.photos[n]) ) { delete game.photos[n]; var id = pickPhoto(); if( id ) game.photos[n] = id; }
	});
	saveGame();

	// ---------- βαθμολογία ----------
	function sum(a) { return a.reduce(function(x, y) { return x + y; }, 0); }
	// Πόντοι -> τίτλος: το εύρος 0-100% μοιράζεται ίσα στους τίτλους.
	function rankFor(points, max) {
		return Math.min(QUIZ_RANKS.length - 1, Math.floor(points * QUIZ_RANKS.length / max));
	}
	// Ο τίτλος (αριθμός) ενός γύρου, ή null αν δεν έχει παιχτεί.
	function result(n) {
		var p = game.picks[n];
		return p ? rankFor(sum(p), PER_ROUND * MAX_POINTS) : null;
	}
	function scores() {
		var points = 0, max = 0, byGame = {};
		Object.keys(game.picks).forEach(function(n) {
			game.picks[n].forEach(function(p, i) {
				var k = QUESTIONS[game.qs[n - 1][i]].game;
				var g = byGame[k] = byGame[k] || { key: k, points: 0, max: 0 };
				g.points += p; g.max += MAX_POINTS;
				points += p; max += MAX_POINTS;
			});
		});
		var games = Object.keys(byGame).map(function(k) {
			var g = byGame[k]; g.pct = Math.round(g.points / g.max * 100); return g;
		}).sort(function(a, b) { return (b.pct - a.pct) || (b.points - a.points); });
		return { points: points, max: max, pct: max ? Math.round(points / max * 100) : 0, rank: max ? rankFor(points, max) : 0, games: games, rounds: played() };
	}

	// ---------- sounds (js/sounds.js) ----------
	function sound(name) { if( window.JPSound ) JPSound.play(name); }

	// One sound button in the top-right corner: all sounds and the background music together.
	function soundControls() {
		if( !window.JPSound || document.querySelector('.sound-controls') ) return;
		var box = el('div', 'sound-controls');
		var snd = el('button', 'sound-btn');
		snd.type = 'button';
		function refresh() {
			// ζωγραφισμένο ηχείο: με κύματα όταν παίζει, με Χ όταν είναι κλειστό
			snd.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
				'<path d="M4 9.5v5h3.5L12.5 19V5L7.5 9.5z" fill="currentColor"/>' +
				(JPSound.isOn() ? '<path d="M16 9a4.2 4.2 0 0 1 0 6"/><path d="M18.8 6.2a8.2 8.2 0 0 1 0 11.6"/>' : '<path d="M16.5 9.5l5 5"/><path d="M21.5 9.5l-5 5"/>') + '</svg>';
			snd.setAttribute('aria-label', t('soundBtn'));
			snd.title = t('soundBtn');
			snd.setAttribute('aria-pressed', JPSound.isOn() ? 'true' : 'false');
			snd.classList.toggle('is-off', !JPSound.isOn());
		}
		snd.addEventListener('click', function() { JPSound.setOn(!JPSound.isOn()); refresh(); sound('pop'); });
		box.appendChild(snd);
		document.body.appendChild(box);
		refresh();
		soundControls.refresh = refresh;
	}

	// ---------- drawing ----------
	function el(tag, cls, text) {
		var e = document.createElement(tag);
		if( cls ) e.className = cls;
		if( text != null ) e.textContent = (cls && /\bquiz__kicker\b/.test(cls)) ? capsText(text) : text;
		return e;
	}

	// Text shown in CAPITALS (the small red headings): Greek capitals don't take accents,
	// so remove them (ά -> α, έ -> ε, ...). The two dots (ϊ, ϋ) stay, as Greek keeps those in capitals.
	function capsText(text) {
		if( !text.normalize ) return text;
		return text.normalize('NFD').replace(/[\u0300\u0301\u0342]/g, '').normalize('NFC');
	}

	// Μία εικόνα (παίζει και .mp4: βουβό, σε επανάληψη).
	function photoImg(p, cls) {
		if( /\.mp4$/i.test(p.src || '') ) {
			var v = el('video', cls || '');
			v.muted = true; v.loop = true; v.playsInline = true;
			v.setAttribute('muted', '');
			v.setAttribute('playsinline', '');
			v.setAttribute('aria-label', p.name);
			v.disablePictureInPicture = true;
			v.autoplay = !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
			v.src = p.src;
			return v;
		}
		if( p.src ) {
			var img = el('img', cls || '');
			img.src = p.src;
			img.alt = p.name;
			img.loading = 'lazy';
			if( p.focus ) img.style.objectPosition = (p.focus.x * 100) + '% ' + (p.focus.y * 100) + '%';
			return img;
		}
		return el('span', cls || '');
	}
	// Διακοσμητική εικόνα (το όνομα γράφεται δίπλα της), κομμένη γύρω από το σημείο focus.
	function picture(src, focus, cls) {
		var img = el('img', cls || '');
		img.src = src;
		img.alt = '';
		if( focus ) img.style.objectPosition = (focus.x * 100) + '% ' + (focus.y * 100) + '%';
		return img;
	}
	// Πάνω από κάθε ερώτηση: screenshot, εξώφυλλο και όνομα του παιχνιδιού.
	function gameBanner(g) {
		var b = el('div', 'quiz__banner');
		b.style.backgroundColor = g.color;
		if( g.shot ) b.appendChild(picture(g.shot, g.shotFocus, 'quiz__banner-shot'));
		var tag = el('p', 'quiz__banner-tag');
		tag.appendChild(avatar(g, 'avatar--game'));
		tag.appendChild(el('span', '', g.name));
		b.appendChild(tag);
		return b;
	}
	// Στρογγυλό σήμα: το εξώφυλλο ενός παιχνιδιού (ή το αρχικό του, αν δεν έχει εξώφυλλο).
	function avatar(item, cls) {
		var wrap = el('div', 'avatar ' + (cls || ''));
		if( item.color ) wrap.style.backgroundColor = item.color;
		if( item.cover ) {
			wrap.appendChild(picture(item.cover, item.coverFocus));
			return wrap;
		}
		var e = el('span', 'avatar__letter', item.name.charAt(0));
		e.setAttribute('aria-hidden', 'true');
		wrap.appendChild(e);
		return wrap;
	}

	// Το παιχνίδι που δίνει το σήμα του σε έναν γύρο: αυτό όπου πήρες τους περισσότερους πόντους (σε ισοπαλία, το πρώτο).
	function roundGame(n) {
		var p = game.picks[n] || [], best = 0;
		p.forEach(function(x, i) { if( x > p[best] ) best = i; });
		return QUIZ_GAMES[QUESTIONS[game.qs[n - 1][best]].game];
	}

	// Μπάρες παιχτικότητας ανά παιχνίδι (όσα έχουν παιχτεί), η πιο ψηλή πρώτη.
	function gameBars(s, limit, withPics) {
		var box = el('div', 'quiz__bars' + (withPics ? ' quiz__bars--pics' : ''));
		s.games.slice(0, limit || s.games.length).forEach(function(g) {
			var info = QUIZ_GAMES[g.key], row = el('div', 'quiz__bar'), name = el('span', 'quiz__bar-name');
			if( withPics ) name.appendChild(avatar(info, 'avatar--tiny'));
			name.appendChild(el('span', '', info.name));
			row.appendChild(name);
			var track = el('span', 'quiz__bar-track'), fill = el('span', 'quiz__bar-fill');
			fill.style.width = g.pct + '%';
			track.appendChild(fill);
			row.appendChild(track);
			row.appendChild(el('span', 'quiz__bar-pct', g.pct + '%'));
			box.appendChild(row);
		});
		return box;
	}

	// ---------- πού βρίσκεται ο παίκτης, ώστε το «Συνέχεια» να τον γυρίζει εκεί ----------
	var viewTile = 0, resumeFinal = false;
	function setView(tile, final) { // 0 = η λίστα με τους γύρους
		viewTile = tile || 0;
		if( PREVIEW ) return;
		try { localStorage.setItem(VIEW_KEY, JSON.stringify({ tile: viewTile, final: !!final })); } catch(e) {}
	}
	function readView() {
		if( PREVIEW ) return { tile: ROUNDS, final: true };
		try { return JSON.parse(localStorage.getItem(VIEW_KEY)); } catch(e) { return null; }
	}
	function clearView() { resumeFinal = false; setView(0); }
	function forgetView() {
		resumeFinal = false; viewTile = 0;
		try { localStorage.removeItem(VIEW_KEY); } catch(e) {}
	}
	// Η σελίδα που ανοίγει ξανά μετά το «Συνέχεια» (ή null για τη λίστα).
	function takeSavedView() {
		var v = readView();
		if( !v || !(v.tile >= 1 && v.tile <= ROUNDS) ) return null;
		resumeFinal = !!(v.final && gameDone());
		return { tile: v.tile, final: resumeFinal };
	}
	// Τα αποτελέσματα είναι δική τους σελίδα: κρύβεται το «Γύρος n» από κάτω.
	function setFinalPage(box, on) {
		if( viewTile ) setView(viewTile, on);
		var c = box.closest ? box.closest('.content__block') : null;
		if( c ) {
			c.classList.toggle('is-final', on);
			if( on ) c.scrollTop = 0;
		}
	}

	// Κάτω από το αποτέλεσμα του γύρου: ένα κλειστό κουτί ή, αν το έχεις ανοίξει, η εικόνα που έβγαλε.
	function picSection(n) {
		var sec = el('div', 'quiz__unlock');
		if( photoById(game.photos[n]) ) fillPic(sec, n);
		else if( PHOTOS.length ) fillBox(sec, n);
		return sec;
	}

	// Το κουτί: με το πάτημα κληρώνεται μία εικόνα, το κουτί τρέμει και ανοίγει.
	function fillBox(sec, n) {
		var b = el('button', 'lucky'), crate = el('span', 'lucky__crate'), opening = false;
		b.type = 'button';
		crate.setAttribute('aria-hidden', 'true');
		crate.appendChild(el('span', 'lucky__glow'));
		crate.appendChild(el('span', 'lucky__body', '?'));
		crate.appendChild(el('span', 'lucky__lid'));
		b.appendChild(el('span', 'lucky__plate', t('luckyBox')));
		b.appendChild(crate);
		b.appendChild(el('span', 'lucky__label', t('openBox')));
		b.addEventListener('click', function() {
			if( opening ) return;
			opening = true;
			sound('tile');
			b.classList.add('is-opening');
			game.photos[n] = pickPhoto();
			saveGame();
			// η εικόνα φορτώνει όσο ανοίγει το κουτί
			var opened = el('div', 'quiz__unlock'), calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
			fillPic(opened, n, true);
			setTimeout(function() {
				updateAlbumButton();
				if( !sec.parentNode ) return;
				var focused = document.activeElement === b;
				sec.parentNode.replaceChild(opened, sec);
				var fig = opened.querySelector('.quiz__unlock-photo'), v = opened.querySelector('video');
				if( v && v.autoplay ) { var p = v.play(); if( p && p.catch ) p.catch(function() {}); }
				if( focused && fig ) fig.focus({ preventScroll: true });
				sound('shutter');
				showWhole(opened);
			}, calm ? 0 : 900);
		});
		sec.appendChild(b);
	}

	// Κύλησε τη σελίδα του γύρου τόσο όσο χρειάζεται για να φαίνεται ολόκληρη η εικόνα.
	function showWhole(sec) {
		var c = sec.closest ? sec.closest('.content__block') : null;
		if( !c ) return;
		var over = sec.getBoundingClientRect().bottom + 12 - Math.min(c.getBoundingClientRect().bottom, window.innerHeight);
		if( over > 0 ) c.scrollTop += over;
	}

	// Η εικόνα. Με πάτημα ανοίγει η συλλογή.
	function fillPic(sec, n, isNew) {
		var p = photoById(game.photos[n]);
		sec.innerHTML = '';
		if( !p ) return;
		var fig = el('button', 'quiz__unlock-photo' + (isNew ? ' is-new' : '')), m = photoImg(p);
		fig.type = 'button';
		// το πλαίσιο παίρνει τις αναλογίες της εικόνας, για να μην κόβεται τίποτα
		function fit() {
			var w = m.videoWidth || m.naturalWidth, h = m.videoHeight || m.naturalHeight;
			if( w && h ) fig.style.setProperty('--ar', w / h);
			if( isNew ) showWhole(sec);
		}
		m.addEventListener('load', fit);
		m.addEventListener('loadedmetadata', fit);
		// αρχείο που λείπει ή δεν ανοίγει: βάλε άλλη εικόνα στη θέση του
		m.addEventListener('error', function() {
			PHOTOS = PHOTOS.filter(function(x) { return x !== p; });
			delete game.photos[n];
			var id = pickPhoto();
			if( id ) game.photos[n] = id;
			saveGame();
			fillPic(sec, n, isNew);
		});
		fig.appendChild(m);
		fig.addEventListener('click', function() { openAlbum(n); });
		sec.appendChild(fig);
	}

	// ---------- το παράθυρο με τις εικόνες ----------
	var albumBtn = null;
	function updateAlbumButton() {
		if( !albumBtn ) return;
		albumBtn.innerHTML = '';
		albumBtn.appendChild(avatar(QUIZ_GAMES.pubg, 'avatar--inline'));
		albumBtn.appendChild(el('span', '', t('album') + ' ' + unlockedPhotos().length + '/' + ROUNDS));
	}

	// The album: one slot per round, shown in pages.
	// showDay: open straight on the picture of that round.
	function openAlbum(showDay) {
		var old = document.querySelector('.album');
		if( old ) old.parentNode.removeChild(old);
		var overlay = el('div', 'album'), card = el('div', 'album__card');
		overlay.appendChild(card);
		document.body.appendChild(overlay);

		var page = 0;  // the page of the grid being shown

		function close() {
			if( overlay.parentNode ) overlay.parentNode.removeChild(overlay);
			document.removeEventListener('keydown', onKey, true);
		}
		function onKey(ev) {
			if( ev.key === 'Escape' || ev.keyCode === 27 ) { ev.stopPropagation(); close(); }
		}
		document.addEventListener('keydown', onKey, true);
		overlay.addEventListener('click', function(ev) { if( ev.target === overlay ) close(); });

		function perPage() {  // 10 on wider screens (5 x 2), 9 on phones (3 x 3)
			return (window.matchMedia && window.matchMedia('(max-width: 50.75em)').matches) ? 9 : 10;
		}
		function button(cls, label, fn, off) {
			var b = el('button', cls, label);
			b.type = 'button';
			if( off ) { b.disabled = true; b.className += ' is-disabled'; }
			b.addEventListener('click', fn);
			return b;
		}

		function header() {
			card.appendChild(button('album__close', '×', close));
			card.lastChild.setAttribute('aria-label', t('close'));
			var got = unlockedPhotos();
			card.appendChild(el('p', 'quiz__kicker', t('albumKicker')));
			card.appendChild(el('h2', 'intro__title', t('albumCount', { n: got.length, t: ROUNDS })));
			return got;
		}

		function showGrid() {
			card.innerHTML = '';
			var got = header(), byDay = {};
			got.forEach(function(u) { byDay[u.day] = u; });
			var size = perPage(), pages = Math.max(1, Math.ceil(ROUNDS / size));
			page = Math.max(0, Math.min(page, pages - 1));

			var grid = el('div', 'album__grid');
			for( var d = page * size + 1; d <= Math.min(ROUNDS, (page + 1) * size); ++d ) {
				(function(u, day) {
					if( u ) {
						var b = el('button', 'album__item');
						b.type = 'button';
						b.appendChild(photoImg(u.photo));
						b.appendChild(el('span', 'album__item-day', String(day)));
						b.addEventListener('click', function() { showPhoto(u); });
						grid.appendChild(b);
					}
					else {
						var slot = el('div', 'album__item album__item--locked');
						slot.appendChild(avatar(roundGame(day), 'album__lock'));
						slot.appendChild(el('span', 'album__item-day album__item-day--locked', String(day)));
						grid.appendChild(slot);
					}
				})(byDay[d], d);
			}
			card.appendChild(grid);

			if( pages > 1 ) {
				var pager = el('div', 'album__pager');
				pager.appendChild(button('album__page-btn', '‹', function() { page--; showGrid(); }, page === 0));
				pager.appendChild(el('span', 'album__page-text', t('albumPage', { n: page + 1, t: pages })));
				pager.appendChild(button('album__page-btn', '›', function() { page++; showGrid(); }, page === pages - 1));
				card.appendChild(pager);
			}
			if( !got.length ) card.appendChild(el('p', 'quiz__hint', t('albumEmpty')));
		}

		function showPhoto(u) {
			card.innerHTML = '';
			var got = header();
			page = Math.floor((u.day - 1) / perPage());  // "← Album" returns to the page this photo is on
			var i = 0;
			got.forEach(function(g, k) { if( g.day === u.day ) i = k; });

			var view = el('div', 'album__view');
			view.appendChild(photoImg(u.photo, 'album__big'));
			card.appendChild(view);

			// ‹ previous photo · ← Album · next photo ›
			var nav = el('div', 'quiz__nav album__view-nav');
			nav.appendChild(button('album__page-btn', '‹', function() { showPhoto(got[i - 1]); }, i === 0));
			nav.appendChild(button('intro__btn intro__btn--ghost', t('albumBack'), showGrid));
			nav.appendChild(button('album__page-btn', '›', function() { showPhoto(got[i + 1]); }, i === got.length - 1));
			card.appendChild(nav);
		}

		var start = null;
		if( showDay ) unlockedPhotos().forEach(function(u) { if( u.day === showDay ) start = u; });
		if( start ) showPhoto(start); else showGrid();
	}

	// ---------- οι ερωτήσεις ενός γύρου ----------
	var nav = null;
	function navButton(row, cls, label, fn, off) {
		var b = el('button', 'intro__btn ' + cls + (off ? ' is-disabled' : ''), label);
		b.type = 'button';
		b.disabled = !!off;
		b.addEventListener('click', fn);
		row.appendChild(b);
		return b;
	}
	function goBack(ev) { if( nav && nav.back ) nav.back(ev); }
	function goTo(n) { if( nav && nav.next ) nav.next(n); }

	function showQuestion(box, n, onDone, step, given) {
		step = step || 0;
		given = given || [];
		var q = QUESTIONS[game.qs[n - 1][step]], g = QUIZ_GAMES[q.game];
		box.innerHTML = '';
		box.classList.add('quiz--question');
		box.appendChild(gameBanner(g));
		box.appendChild(el('p', 'quiz__kicker', t('question', { n: step + 1, t: PER_ROUND })));
		box.appendChild(el('h4', 'quiz__question', q.q));
		var list = el('div', 'quiz__answers');
		shuffle(q.a.map(function(text, points) { return { text: text, points: points }; })).forEach(function(a) {
			var b = el('button', 'quiz__answer', a.text);
			b.type = 'button';
			b.addEventListener('click', function() {
				sound('pop');
				var picks = given.concat(a.points);
				if( step + 1 < PER_ROUND ) {
					showQuestion(box, n, onDone, step + 1, picks);
					return;
				}
				game.picks[n] = picks;
				saveGame();
				updateAlbumButton();
				if( onDone ) onDone();
				showResult(box, n);
				sound('chime');
			});
			list.appendChild(b);
		});
		box.appendChild(list);
		var row = el('div', 'quiz__nav quiz__nav--question');
		navButton(row, 'intro__btn--ghost', t('navBack'), goBack);
		box.appendChild(row);
		// Τίποτα δεν ξεκινά επιλεγμένο: φύγε από το κουμπί που μόλις πατήθηκε.
		if( document.activeElement && document.activeElement.blur ) document.activeElement.blur();
	}

	// Μετά από έναν γύρο: ο τίτλος του, η πρόοδος και το κουτί με την εικόνα.
	function showResult(box, n) {
		var rank = QUIZ_RANKS[result(n)], s = scores();
		box.innerHTML = '';
		box.classList.remove('quiz--question');
		setFinalPage(box, false);
		box.appendChild(el('p', 'quiz__kicker', t('roundIs')));
		var card = el('div', 'quiz__result');
		card.appendChild(avatar(roundGame(n)));
		var txt = el('div', 'quiz__result-text');
		txt.appendChild(el('h4', 'quiz__rank', rank.name));
		txt.appendChild(el('p', 'quiz__rank-title', rank.title + ' · ' + t('roundPoints', { n: sum(game.picks[n]), t: PER_ROUND * MAX_POINTS })));
		card.appendChild(txt);
		box.appendChild(card);
		var so = el('div', 'quiz__sofar');
		so.appendChild(el('p', 'quiz__kicker', t('soFar', { pct: s.pct, n: s.rounds, t: ROUNDS })));
		so.appendChild(gameBars(s, 3));
		if( !gameDone() ) so.appendChild(el('p', 'quiz__hint', t('soFarHint')));
		box.appendChild(so);
		box.appendChild(picSection(n));

		var row = el('div', 'quiz__nav quiz__nav--days' + (n < ROUNDS ? '' : ' quiz__nav--no-next'));
		navButton(row, 'intro__btn--ghost quiz__nav-prev', t('navPrev'), function() { goTo(n - 1); }, n <= 1);
		navButton(row, 'intro__btn--ghost quiz__nav-list', t('navList'), goBack);
		if( n < ROUNDS ) navButton(row, 'quiz__nav-next', t('navNext'), function() { goTo(n + 1); });
		if( gameDone() ) navButton(row, 'quiz__nav-result', t('seeResult'), function() { showFinal(box, n); });
		box.appendChild(row);
		var c = box.closest ? box.closest('.content__block') : null;
		if( c ) c.scrollTop = 0;
	}

	// ---------- τα αποτελέσματα ----------
	function showFinal(box, fromN) {
		sound('fanfare');
		box.innerHTML = '';
		box.classList.remove('quiz--question');
		setFinalPage(box, true);
		box.appendChild(finale(scores()));
		confetti();
		var row = el('div', 'quiz__nav');
		navButton(row, 'intro__btn--ghost', t('navBack'), function() { showResult(box, fromN); });
		navButton(row, '', t('playAgain'), function() {
			if( PREVIEW ) { window.location.href = window.location.pathname; return; }  // στο κανονικό παιχνίδι
			game = newGame();
			saveGame();
			forgetView();
			window.location.reload();
		});
		box.appendChild(row);
	}

	function finale(s) {
		var rank = QUIZ_RANKS[s.rank], fin = el('div', 'final');
		var fv = finalVideo();
		if( fv ) fin.appendChild(fv);

		// Η αφίσα: η εικόνα ολόκληρη και δίπλα της (στο κινητό από κάτω) η παιχτικότητά σου.
		var hero = el('div', 'final__hero'), txt = el('div', 'final__hero-text');
		if( QUIZ_MEDIA.finalImage ) {
			var pic = picture(QUIZ_MEDIA.finalImage, null, 'final__photo');
			hero.classList.add('final__hero--pic');
			pic.addEventListener('error', function() {
				hero.classList.remove('final__hero--pic');
				if( pic.parentNode ) hero.removeChild(pic);
			});
			hero.appendChild(pic);
		}
		hero.appendChild(txt);
		fin.appendChild(hero);
		txt.appendChild(el('p', 'final__kicker', t('finalKicker')));
		var lead = el('p', 'final__lead', t(rank.image ? 'finalLead' : 'finalLeadPct'));
		txt.appendChild(lead);
		// Η εικόνα του τίτλου σου. Χωρίς εικόνα (ή αν δεν ανοίγει): το ποσοστό σε κύκλο.
		var stat = el('div', 'final__stat');
		stat.appendChild(el('span', 'final__stat-num', s.pct + '%'));
		stat.appendChild(el('span', 'final__stat-label', t('statPct')));
		if( rank.image ) {
			var face = picture(rank.image, null, 'final__rank-pic');
			face.alt = rank.name;
			if( rank.imageRatio ) face.style.aspectRatio = String(rank.imageRatio);
			face.addEventListener('error', function() {
				lead.textContent = t('finalLeadPct');
				if( face.parentNode ) txt.replaceChild(stat, face);
			});
			txt.appendChild(face);
		}
		else txt.appendChild(stat);
		txt.appendChild(el('p', 'final__about', rank.about));

		fin.appendChild(el('p', 'quiz__kicker final__section', t('perGame')));
		fin.appendChild(gameBars(s, 0, true));

		var share = el('button', 'intro__btn final__share', t('share'));
		share.type = 'button';
		share.addEventListener('click', function() {
			var text = t('shareText', { name: rank.name, title: rank.title, pct: s.pct });
			// ο σύνδεσμος είναι η διεύθυνση όπου ανέβηκε το παιχνίδι (όχι όταν τρέχει τοπικά)
			var loc = window.location, local = !/^https?:$/.test(loc.protocol) || /^(localhost|127\.|\[::1\])/.test(loc.hostname);
			var url = local ? '' : loc.origin + loc.pathname;
			if( navigator.share ) {
				var data = { title: 'ΤΙ? ΠΑΙΚΤΙΚΟΤΗΤΑ;', text: text };
				if( url ) data.url = url;
				navigator.share(data).catch(function() {});
			}
			else if( navigator.clipboard ) {
				navigator.clipboard.writeText(url ? text + ' ' + url : text).then(function() { share.textContent = t('copied'); }, function() {});
			}
		});
		fin.appendChild(share);
		var thanks = el('p', 'quiz__thanks', t('thanks'));
		thanks.appendChild(avatar(QUIZ_GAMES.d2, 'avatar--inline'));
		fin.appendChild(thanks);
		return fin;
	}

	// QUIZ_MEDIA.final: only created (and downloaded) when a game ends.
	function finalVideo() {
		if( !QUIZ_MEDIA.final ) return null;
		var v = el('video', 'final__video');
		v.src = QUIZ_MEDIA.final;
		v.muted = true;
		v.loop = true;
		v.playsInline = true;
		v.setAttribute('muted', '');
		v.setAttribute('playsinline', '');
		v.setAttribute('aria-hidden', 'true');
		var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if( !calm ) {
			v.autoplay = true;
			// The first play has its own sound (if the game's sound is on); every replay of the loop
			// is silent. The background music keeps playing the whole time.
			var withSound = !!(window.JPSound && JPSound.isOn());
			function silent() {
				v.muted = true;
				v.setAttribute('muted', '');
				v.loop = true;
			}
			function start() {
				var p = v.play();
				if( p && p.catch ) p.catch(function() {
					// the browser won't play it with sound (no tap yet): play it silently instead
					if( !v.muted ) { silent(); var q = v.play(); if( q && q.catch ) q.catch(function() {}); }
				});
			}
			if( withSound ) {
				v.muted = false;
				v.removeAttribute('muted');
				v.loop = false;  // stop after the first play, then loop silently from there
				// phones pause the music while this plays with sound: hold it, and bring it back afterwards
				v.addEventListener('play', function() { if( !v.muted && JPSound.hold ) JPSound.hold(true); }, { once: true });
				// it pauses when it reaches the end, or when the page is left mid-way: the music carries on
				v.addEventListener('pause', function() { if( JPSound.hold ) JPSound.hold(false); }, { once: true });
				v.addEventListener('ended', function() {
					silent();
					start();
				}, { once: true });
				// muting during the first play silences the video too
				if( JPSound.onChange ) JPSound.onChange(function(on) { if( !on ) { silent(); if( JPSound.hold ) JPSound.hold(false); } });
			}
			// start once it is on the page
			setTimeout(start, 0);
		}
		else {
			v.preload = 'metadata'; // a still first frame for people who asked for less motion
		}
		return v;
	}

	// Gold and green gamepad buttons raining down for a few seconds.
	function confetti() {
		var layer = el('div', 'confetti');
		for( var i = 0; i < 36; ++i ) {
			var p = el('span', 'confetti__bit' + (i % 3 === 0 ? ' is-green' : ''));
			p.style.left = (Math.random() * 100) + '%';
			p.style.animationDelay = (0.8 + Math.random() * 2.2) + 's';
			p.style.animationDuration = (2.8 + Math.random() * 2) + 's';
			p.style.setProperty('--size', (14 + Math.random() * 18) + 'px');
			p.style.setProperty('--spin', (Math.random() * 720 - 360) + 'deg');
			layer.appendChild(p);
		}
		document.body.appendChild(layer);
		setTimeout(function() { if( layer.parentNode ) layer.parentNode.removeChild(layer); }, 8000);
	}

	// ---------- οι κύκλοι ----------
	// navigation: { back: fn, next: fn(γύρος) }
	function render(box, n, onDone, navigation) {
		nav = navigation || null;
		box.classList.add('quiz');
		if( resumeFinal ) {  // ξαναανοίγουν τα αποτελέσματα μετά από refresh
			resumeFinal = false;
			setView(n, true);
			showFinal(box, n);
			return;
		}
		setView(n, false);
		setFinalPage(box, false);
		if( result(n) !== null ) showResult(box, n);
		else showQuestion(box, n, onDone);
	}

	function prepare(calendarEl, contentEl) {
		var anchor = contentEl.querySelector('.content__number');
		var cubes = calendarEl.querySelectorAll('.cube');
		var bar = el('div', 'calendar-bar');
		bar.appendChild(el('p', 'calendar-hint', t('hint')));
		albumBtn = el('button', 'album-btn');
		albumBtn.type = 'button';
		albumBtn.addEventListener('click', function() { openAlbum(); });
		updateAlbumButton();
		bar.appendChild(albumBtn);
		calendarEl.insertBefore(bar, calendarEl.firstChild);
		for( var n = 1; n <= ROUNDS; ++n ) {
			var block = el('div', 'content__block');
			block.appendChild(el('h3', 'content__title'));  // μένει κενό (το χρειάζονται τα animations)
			block.appendChild(el('div', 'content__description'));
			block.appendChild(el('p', 'content__meta', t('round', { n: n, t: ROUNDS })));
			contentEl.insertBefore(block, anchor);
			cubes[n - 1].setAttribute('data-title', previewTitle(n));
		}
	}

	// Ο κύκλος ενός γύρου: ο αριθμός του ή, αν έχει παιχτεί, ο τίτλος που πήρες.
	function fillTile(cube, n) {
		var r = result(n), tile = el('div', 'tile');
		cube.innerHTML = '';
		cube.classList.toggle('cube--done', r !== null);
		if( r !== null ) {
			tile.appendChild(avatar(roundGame(n), 'avatar--tile'));
			tile.appendChild(el('span', 'tile__badge', String(n)));
		}
		else tile.appendChild(el('span', 'tile__num', String(n)));
		cube.appendChild(tile);
	}
	function previewTitle(n) {
		var r = result(n);
		return r === null ? t('round', { n: n, t: ROUNDS }) : t('youWere', { n: n, name: QUIZ_RANKS[r].name });
	}

	// ---------- εισαγωγή: αρχή -> κανόνες -> πάμε ----------
	function intro(mount, onBegin) {
		if( PREVIEW ) {  // χωρίς εισαγωγή: τα αποτελέσματα ανοίγουν μόλις φύγει η οθόνη φόρτωσης
			var loader = document.getElementById('jp-page-loader');
			if( loader && !loader.classList.contains('is-done') ) window.addEventListener('jp:shown', onBegin, { once: true });
			else setTimeout(onBegin, 0);
			return;
		}
		document.body.classList.add('intro-active');
		var wrap = el('div', 'intro'), card = el('div', 'intro__card');
		wrap.appendChild(card);
		mount.appendChild(wrap);

		function button(label, fn, ghost) {
			var b = el('button', 'intro__btn' + (ghost ? ' intro__btn--ghost' : ''), label);
			b.type = 'button';
			b.addEventListener('click', function(ev) { sound('pop'); fn(ev); });
			return b;
		}

		// Το βίντεο της πρώτης σελίδας: παίζει μία φορά και μένει στο τελευταίο καρέ με το κείμενο πάνω του.
		// Ξαναπαίζει μόνο με το κουμπί πάνω δεξιά.
		function makeStage(src) {
			var stage = el('div', 'intro__stage'), v = el('video', 'intro__video'), text = el('p', 'intro__stage-text');
			v.src = src;
			v.muted = true; v.playsInline = true; v.preload = 'auto';
			v.setAttribute('muted', '');
			v.setAttribute('playsinline', '');
			(QUIZ_MEDIA.introText || []).forEach(function(line) { text.appendChild(el('span', '', line)); });
			// η κάρτα παίρνει το πλάτος του βίντεο
			v.addEventListener('loadedmetadata', function() { stage.style.setProperty('--ar', v.videoWidth / v.videoHeight); });
			function run() {
				var p = v.play();
				if( p && p.catch ) p.catch(function() {});
			}
			function replay() {
				stage.classList.remove('is-ended');
				v.currentTime = 0;
				run();
			}
			// Όσο η οθόνη φόρτωσης σκεπάζει τη σελίδα το βίντεο δεν φαίνεται: μόλις φύγει, ξεκινά από την αρχή.
			function covered() {
				var loader = document.getElementById('jp-page-loader');
				return !!loader && !loader.classList.contains('is-done');
			}
			var waiting = false;
			function play() {
				if( stage.classList.contains('is-ended') ) return;  // έχει ήδη παίξει: μένει στο τελευταίο καρέ
				if( covered() && !waiting ) {
					waiting = true;
					window.addEventListener('jp:shown', replay, { once: true });
				}
				run();
			}
			v.addEventListener('ended', function() { if( !covered() ) stage.classList.add('is-ended'); });
			v.setAttribute('aria-hidden', 'true');
			v.disablePictureInPicture = true;
			var again = el('button', 'intro__replay');
			again.type = 'button';
			again.title = t('replayVideo');
			again.setAttribute('aria-label', t('replayVideo'));
			again.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20.5 2.5v5h-5"/></svg>';
			again.addEventListener('click', function() { sound('pop'); replay(); });
			stage.appendChild(v);
			stage.appendChild(text);
			stage.appendChild(again);
			return { el: stage, play: play };
		}

		// Χωρίς βίντεο εισαγωγής (QUIZ_MEDIA.intro): το λογότυπο στη θέση του.
		function makeLogo() {
			var img = el('img', 'intro__logo');
			img.src = 'img/Logo.png';
			img.alt = '';
			return { el: img };
		}
		var hero = QUIZ_MEDIA.intro ? makeStage(QUIZ_MEDIA.intro) : makeLogo();
		var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

		// Κάθε σελίδα: καθαρή κάρτα, προαιρετικά με εικόνα, μετά επικεφαλίδα και τίτλος.
		function page(kicker, title, h) {
			card.classList.toggle('intro__card--hero', !!h);
			wrap.classList.remove('intro--video');
			card.innerHTML = '';
			if( h ) {
				card.appendChild(h.el);
				if( h.play && !calm ) h.play();
			}
			if( kicker ) card.appendChild(el('p', 'quiz__kicker', kicker));
			if( title ) card.appendChild(el('h2', 'intro__title', title));
			wrap.scrollTop = 0;
		}
		function buttons(list, cls) {
			var row = el('div', 'intro__nav' + (cls ? ' ' + cls : ''));
			list.forEach(function(b) { row.appendChild(b); });
			card.appendChild(row);
		}

		// Θυμάται τη σελίδα (και αν στήνεται νέο παιχνίδι), ώστε ένα refresh να μην ξεκινά από την αρχή.
		var freshStart = false;
		function saveStep(step) {
			try { localStorage.setItem(INTRO_KEY, JSON.stringify({ step: step, fresh: freshStart })); } catch(e) {}
		}
		function loadStep() {
			try {
				var s = JSON.parse(localStorage.getItem(INTRO_KEY));
				if( s && steps.hasOwnProperty(s.step) ) return s;
			} catch(e) {}
			return null;
		}

		// Η πρώτη σελίδα: μόνο το βίντεο, μεγάλο πάνω στο φόντο, με τα κουμπιά στο κάτω μέρος του.
		function videoPage() {
			page('', '', hero);
			wrap.classList.toggle('intro--video', !!QUIZ_MEDIA.intro);
		}

		function showWelcome() {
			saveStep('welcome');
			videoPage();
			buttons([button(t('start'), showRules)]);
		}

		function showRules() {
			saveStep('rules');
			page(t('howTo'), t('rulesTitle'));
			var list = el('ul', 'intro__rules'), icons = ['ra2', 'dmz', 'pubg', 'd2', 'wow', 'cs', 'aoe2', 'aoe4'];
			TEXT.rules.forEach(function(text, i) {
				var li = el('li');
				li.appendChild(avatar(QUIZ_GAMES[icons[i % icons.length]], 'intro__icon'));
				li.appendChild(el('span', '', text));
				list.appendChild(li);
			});
			card.appendChild(list);
			buttons([button(t('back'), showWelcome, true), button(t('begin'), function() {
				if( freshStart ) { game = newGame(); saveGame(); forgetView(); }
				begin();
			})]);
		}

		// Τέλος εισαγωγής: εμφάνισε τους κύκλους.
		function begin() {
			try { localStorage.removeItem(INTRO_KEY); } catch(e) {}
			if( !readView() ) clearView();
			wrap.parentNode.removeChild(wrap);
			document.body.classList.remove('intro-active');
			if( onBegin ) onBegin();
		}

		// Σε επόμενη επίσκεψη: συνέχεια ή νέο παιχνίδι.
		function showResume() {
			videoPage();
			card.appendChild(el('p', 'intro__progress', t('resumeProgress', { n: played(), t: ROUNDS })));
			buttons([
				button(t('resumeNew'), function() { freshStart = true; showRules(); }, true),
				button(t('cont'), function() {
					if( saved ) { freshStart = !!saved.fresh; steps[saved.step](); }
					else begin();
				})
			]);
		}

		var steps = { welcome: showWelcome, rules: showRules, ready: showRules };  // ready: παλιά αποθηκευμένη σελίδα που δεν υπάρχει πια
		var saved = loadStep();
		if( saved && saved.step === 'welcome' && !saved.fresh ) saved = null;  // δεν έχει ξεκινήσει τίποτα
		if( played() > 0 || saved || readView() ) showResume();
		else showWelcome();
	}

	// Leaving the page (closing the tab, switching app, locking the phone): videos playing with sound
	// stop too (the music is stopped in sounds.js). Back on the page, the ending video loops again, silently.
	document.addEventListener('visibilitychange', function() {
		[].forEach.call(document.querySelectorAll('video'), function(v) {
			if( document.hidden ) { if( !v.muted && !v.paused ) v.pause(); }
			else if( v.classList.contains('final__video') && v.paused ) {
				v.muted = true; v.loop = true;
				var p = v.play(); if( p && p.catch ) p.catch(function() {});
			}
		});
	});

	soundControls();

	window.Quiz = {
		intro: intro,
		prepare: prepare,
		render: render,
		result: result,
		previewTitle: previewTitle,
		fillTile: fillTile,
		clearView: clearView,
		takeSavedView: takeSavedView
	};

})(window);
