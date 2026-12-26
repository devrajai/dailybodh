/* Classical yogas - the named combinations, as rules over computed positions.
 *
 * Each yoga here is a rule, not a sentence. That matters: the site already had Neecha
 * Bhanga as a rule, and the moment a second copy of a rule exists in prose, the two
 * drift. So a yoga is defined once, tested against a constructed chart, and the text is
 * produced from the rule firing.
 *
 * Only combinations whose definition is not disputed are included. A yoga that different
 * schools define differently is left out rather than picked arbitrarily.
 */
(function () {
  'use strict';

  var KENDRA = [1, 4, 7, 10];
  var TRIKONA = [1, 5, 9];
  var DUSTHANA = [6, 8, 12];

  function housesFrom(asc, signIdx) { return ((signIdx - asc + 12) % 12) + 1; }

  function ownSign(p, s) {
    var L = { Sun:[4], Moon:[3], Mars:[0,7], Mercury:[2,5], Jupiter:[8,11],
              Venus:[1,6], Saturn:[9,10] };
    return (L[p] || []).indexOf(s) >= 0;
  }
  function exalted(p, s) {
    var E = { Sun:0, Moon:1, Mars:9, Mercury:5, Jupiter:3, Venus:11, Saturn:6 };
    return E[p] === s;
  }

  /* Each entry: id, name, rule(placements, asc), text */
  var YOGAS = [
    {
      id: 'gaja-kesari',
      name: 'Gaja Kesari',
      rule: function (pl, asc) {
        var j = pl.Jupiter, m = pl.Moon;
        if (j == null || m == null) return null;
        var d = Math.abs(((j - m + 12) % 12));
        return (d === 0 || d === 3 || d === 6 || d === 9)
          ? 'Jupiter is in a kendra from the Moon.' : null;
      },
      text: 'Jupiter in a kendra from the Moon. The tradition reads this as judgement ' +
            'tempered by feeling - the ability to weigh a situation without losing the ' +
            'human part of it.'
    },
    {
      id: 'chandra-mangala',
      name: 'Chandra Mangala',
      rule: function (pl) {
        var m = pl.Moon, ma = pl.Mars;
        if (m == null || ma == null) return null;
        return m === ma ? 'Mars and the Moon share a sign.' : null;
      },
      text: 'Mars and the Moon together. Read as drive joined to feeling: the capacity ' +
            'to act on what one cares about, and the risk of acting before thinking.'
    },
    {
      id: 'budha-aditya',
      name: 'Budha Aditya',
      rule: function (pl) {
        var s = pl.Sun, me = pl.Mercury;
        if (s == null || me == null) return null;
        return s === me ? 'Mercury is with the Sun.' : null;
      },
      text: 'Mercury with the Sun. Traditionally sharpens analysis and expression; also ' +
            'the combination where a planet close to the Sun is said to be combust.'
    },
    {
      id: 'panch-mahapurusha',
      name: 'Pancha Mahapurusha',
      rule: function (pl, asc) {
        var found = [];
        ['Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'].forEach(function (p) {
          var s = pl[p];
          if (s == null) return;
          var h = housesFrom(asc, s);
          if (KENDRA.indexOf(h) >= 0 && (ownSign(p, s) || exalted(p, s))) {
            found.push(p + ' in the ' + h + 'th in its own or exaltation sign');
          }
        });
        return found.length ? found.join('; ') : null;
      },
      text: 'One of the five planets in a kendra in its own sign or exaltation. Each has ' +
            'its own name in the texts - Ruchaka, Bhadra, Hamsa, Malavya, Sasa - and all ' +
            'five are read as a strong, self-directed temperament.'
    },
    {
      id: 'kemadruma',
      name: 'Kemadruma',
      rule: function (pl) {
        var m = pl.Moon;
        if (m == null) return null;
        var near = ['Sun', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'].filter(function (p) {
          var s = pl[p];
          if (s == null) return false;
          var d = (s - m + 12) % 12;
          return d === 0 || d === 1 || d === 11;      // same, 2nd, or 12th from the Moon
        });
        return near.length === 0
          ? 'No planet beside the Moon in the 2nd, 12th or same sign.' : null;
      },
      text: 'No planet in the second, twelfth or same sign as the Moon. The texts read ' +
            'this as a mind that has to find its own footing. It is also one of the most ' +
            'frequently cancelled combinations, so it should not be read alone.'
    },
    {
      id: 'dhana',
      name: 'Dhana yoga',
      rule: function (pl, asc) {
        var l2 = (asc + 1) % 12, l11 = (asc + 10) % 12;
        var lords = ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'];
        var L = { 0:'Mars',1:'Venus',2:'Mercury',3:'Moon',4:'Sun',5:'Mercury',
                  6:'Venus',7:'Mars',8:'Jupiter',9:'Saturn',10:'Saturn',11:'Jupiter' };
        var p2 = L[l2], p11 = L[l11];
        if (p2 === p11) return null;
        var s2 = pl[p2], s11 = pl[p11];
        if (s2 == null || s11 == null) return null;
        var d = Math.abs(((s2 - s11 + 12) % 12));
        return (d === 0 || d === 6)
          ? 'The lords of the 2nd and 11th are together or opposite.' : null;
      },
      text: 'The lords of the 2nd (what you hold) and the 11th (what comes in) in the same ' +
            'sign or opposite each other. Traditionally read as a capacity to accumulate, ' +
            'not as a promise of wealth.'
    }
    ,
    {
      id: 'viparita',
      name: 'Viparita Raja Yoga',
      rule: function (pl, asc) {
        var L = { 0:'Mars',1:'Venus',2:'Mercury',3:'Moon',4:'Sun',5:'Mercury',
                  6:'Venus',7:'Mars',8:'Jupiter',9:'Saturn',10:'Saturn',11:'Jupiter' };
        var l6 = L[(asc + 5) % 12], l8 = L[(asc + 7) % 12], l12 = L[(asc + 11) % 12];
        function inHouse(p, hs) {
          if (pl[p] == null) return false;
          var h = ((pl[p] - asc + 12) % 12) + 1;
          return hs.indexOf(h) >= 0;
        }
        var hit = [];
        if (inHouse(l6, [8, 12])) hit.push('6th lord in 8th or 12th');
        if (inHouse(l8, [6, 12])) hit.push('8th lord in 6th or 12th');
        if (inHouse(l12, [6, 8])) hit.push('12th lord in 6th or 8th');
        return hit.length ? hit.join('; ') : null;
      },
      text: 'A dusthana lord placed in another dusthana. The tradition reads this as gain ' +
            'through loss - the classical reversal, where what looks like a setback turns ' +
            'into the source of strength.'
    },
    {
      id: 'raja-yoga',
      name: 'Raja Yoga',
      rule: function (pl, asc) {
        var L = { 0:'Mars',1:'Venus',2:'Mercury',3:'Moon',4:'Sun',5:'Mercury',
                  6:'Venus',7:'Mars',8:'Jupiter',9:'Saturn',10:'Saturn',11:'Jupiter' };
        var kendras = [0, 3, 6, 9], trikonas = [0, 4, 8];
        var kl = [], tl = [];
        kendras.forEach(function (i) { kl.push(L[(asc + i) % 12]); });
        trikonas.forEach(function (i) { tl.push(L[(asc + i) % 12]); });
        var hit = [];
        kl.forEach(function (kp) {
          tl.forEach(function (tp) {
            if (kp === tp) return;
            if (pl[kp] != null && pl[tp] != null && pl[kp] === pl[tp]) {
              hit.push(kp + ' and ' + tp + ' share a sign');
            }
          });
        });
        return hit.length ? hit.join('; ') : null;
      },
      text: 'A kendra lord and a trikona lord in the same sign. The classical definition of ' +
            'a Raja Yoga - the connection of two houses that the tradition treats as ' +
            'supportive of one another.'
    },
    {
      id: 'adhi',
      name: 'Adhi Yoga',
      rule: function (pl) {
        var m = pl.Moon;
        if (m == null) return null;
        var benefics = ['Mercury', 'Venus', 'Jupiter'].filter(function (p) {
          return pl[p] != null && ((pl[p] - m + 12) % 12) >= 5 && ((pl[p] - m + 12) % 12) <= 7;
        });
        return benefics.length >= 2 ? benefics.join(', ') + ' in the 6th-8th from the Moon' : null;
      },
      text: 'Two or more of Mercury, Venus and Jupiter in the 6th, 7th or 8th from the Moon. ' +
            'Traditionally read as a position of influence, and a mind that holds under ' +
            'pressure.'
    },
    {
      id: 'sunapha',
      name: 'Sunapha Yoga',
      rule: function (pl) {
        var m = pl.Moon;
        if (m == null) return null;
        var in2 = ['Sun','Mars','Mercury','Jupiter','Venus','Saturn'].filter(function (p) {
          return pl[p] != null && ((pl[p] - m + 12) % 12) === 1;
        });
        return in2.length ? in2.join(', ') + ' in the 2nd from the Moon' : null;
      },
      text: 'A planet other than the Sun in the 2nd from the Moon. One of the three ' +
            '"Moon companions" in the classical texts - read as self-earned support.'
    },
    {
      id: 'anapha',
      name: 'Anapha Yoga',
      rule: function (pl) {
        var m = pl.Moon;
        if (m == null) return null;
        var in12 = ['Sun','Mars','Mercury','Jupiter','Venus','Saturn'].filter(function (p) {
          return pl[p] != null && ((pl[p] - m + 12) % 12) === 11;
        });
        return in12.length ? in12.join(', ') + ' in the 12th from the Moon' : null;
      },
      text: 'A planet other than the Sun in the 12th from the Moon. Read as a capacity to ' +
            'let go and to work with what is not visible.'
    },
    {
      id: 'durudhara',
      name: 'Durudhara Yoga',
      rule: function (pl) {
        var m = pl.Moon;
        if (m == null) return null;
        var others = ['Sun','Mars','Mercury','Jupiter','Venus','Saturn'];
        var has2 = others.some(function (p) { return pl[p] != null && ((pl[p] - m + 12) % 12) === 1; });
        var has12 = others.some(function (p) { return pl[p] != null && ((pl[p] - m + 12) % 12) === 11; });
        return has2 && has12 ? 'planets on both sides of the Moon' : null;
      },
      text: 'Planets in both the 2nd and the 12th from the Moon. The texts read this as ' +
            'support on both sides - resources and the capacity to release them.'
    },
    {
      id: 'amala',
      name: 'Amala Yoga',
      rule: function (pl, asc) {
        var tenth = (asc + 9) % 12;
        var ben = ['Mercury', 'Venus', 'Jupiter'].filter(function (p) {
          return pl[p] === tenth;
        });
        return ben.length ? ben.join(', ') + ' in the 10th from the ascendant' : null;
      },
      text: 'A natural benefic in the 10th house. Read as an unblemished reputation - the ' +
            'name that is earned rather than claimed.'
    },
    {
      id: 'parivartana',
      name: 'Parivartana Yoga',
      rule: function (pl, asc) {
        var L = { 0:'Mars',1:'Venus',2:'Mercury',3:'Moon',4:'Sun',5:'Mercury',
                  6:'Venus',7:'Mars',8:'Jupiter',9:'Saturn',10:'Saturn',11:'Jupiter' };
        var hit = [];
        for (var i = 0; i < 12; i++) {
          for (var j = i + 1; j < 12; j++) {
            var li = L[(asc + i) % 12], lj = L[(asc + j) % 12];
            if (li === lj) continue;
            var si = pl[li], sj = pl[lj];
            if (si == null || sj == null) continue;
            if (si === (asc + j) % 12 && sj === (asc + i) % 12) {
              hit.push('lords of houses ' + (i + 1) + ' and ' + (j + 1) + ' exchange signs');
            }
          }
        }
        return hit.length ? hit.join('; ') : null;
      },
      text: 'Two house lords placed in each other\u2019s signs. The texts read this as a ' +
            'two-way exchange - each house feeds the other, for better or worse.'
    },
    {
      id: 'lakshmi',
      name: 'Lakshmi Yoga',
      rule: function (pl, asc) {
        var L = { 0:'Mars',1:'Venus',2:'Mercury',3:'Moon',4:'Sun',5:'Mercury',
                  6:'Venus',7:'Mars',8:'Jupiter',9:'Saturn',10:'Saturn',11:'Jupiter' };
        var l9 = L[(asc + 8) % 12];
        if (pl[l9] == null) return null;
        var s = pl[l9];
        var h = ((s - asc + 12) % 12) + 1;
        var strong = (s === (asc + 8) % 12) || (l9 === 'Jupiter' && s === 3) ||
                     (l9 === 'Venus' && s === 11) || (l9 === 'Saturn' && s === 6);
        return (strong && [1, 4, 7, 10].indexOf(h) >= 0)
          ? '9th lord ' + l9 + ' strong in the ' + h + 'th' : null;
      },
      text: 'The 9th lord in its own or exaltation sign, in a kendra. Traditionally read as ' +
            'fortune that has a firm base - and as always, a tendency, not a promise.'
    },
    {
      id: 'shakata',
      name: 'Shakata Yoga',
      rule: function (pl) {
        var m = pl.Moon, j = pl.Jupiter;
        if (m == null || j == null) return null;
        var d = ((m - j + 12) % 12) + 1;
        return (d === 6 || d === 8 || d === 12)
          ? 'the Moon is in the ' + d + 'th from Jupiter' : null;
      },
      text: 'The Moon in the 6th, 8th or 12th from Jupiter. Read as a mind that rises and ' +
            'falls like a cartwheel - and one of the combinations that other placements ' +
            'frequently cancel, so it should not be read alone.'
    }
  ];

  function find(placements, ascSign) {
    var out = [];
    YOGAS.forEach(function (y) {
      var why = null;
      try { why = y.rule(placements, ascSign); } catch (e) { why = null; }
      if (why) out.push({ id: y.id, name: y.name, why: why, text: y.text });
    });
    return out;
  }

  window.Yogas = { YOGAS: YOGAS, find: find, housesFrom: housesFrom };
})();
