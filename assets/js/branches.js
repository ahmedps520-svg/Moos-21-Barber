// Everything that differs between the branches. Used by the page and by booking/index.html.
// Source: each branch's Google Maps listing, 16 December 2026.
window.MOOS = (function () {
  'use strict';
  var WEEK = [780, 1680], FRIDAY = [840, 1560];   // minutes after midnight: 1 PM to 4 AM, Friday 2 PM to 2 AM
  function maps(at, id) {
    return {
      dir: 'https://www.google.com/maps/dir/?api=1&destination=' + at + '&destination_place_id=' + id,
      place: 'https://www.google.com/maps/place/?q=place_id:' + id
    };
  }
  return {
    wa: '966594143236',                           // the shop's one confirmed WhatsApp account, "موس ٢١", for both branches
    branches: {
      shakireen: {
        name: { ar: 'الشاكرين', en: 'Al-Shakireen' },
        area: { ar: 'حي الصفا، شارع الشاكرين', en: 'Al Safa, Al-Shakireen Street' },
        price: '20–50',                             // SAR per person, from this listing only
        address: { ar: '3854 شارع الشاكرين، حي الصفا، جدة 23454', en: '3854 Al-Shakireen Street, Al Safa, Jeddah 23454' },
        phone: '059 414 3236', tel: 'tel:+966594143236',
        score: '4.6', count: '1,129', five: '981', share: 981 / 1129,
        words: [['فنان', 'Artist', 107], ['مبدع', 'Creative', 20], ['رسام', 'Painter', 17], ['أسطورة', 'Legend', 14]],
        maps: maps('21.574836,39.2164841', 'ChIJ4UsWGdXRwxUR1yqrk2xDfiE'),
        week: WEEK, friday: FRIDAY
      },
      fayha: {
        name: { ar: 'الفيحاء', en: 'Al-Fayha' },
        area: { ar: 'حي الفيحاء، شارع زينب بنت أبي سلمة', en: 'Al-Fayha, Zaynab Bint Abi Salamah Street' },
        price: '',                                  // this listing shows no price range
        address: { ar: '4122 شارع زينب بنت أبي سلمة، حي الفيحاء، جدة 22246', en: '4122 Zaynab Bint Abi Salamah Street, Al-Fayha, Jeddah 22246' },
        phone: '053 438 5766', tel: 'tel:+966534385766',
        score: '4.7', count: '443', five: '408', share: 408 / 443,
        words: [['فنانين', 'Artists', 61], ['مبدع', 'Creative', 17], ['أسطورة', 'Legend', 10], ['معلم', 'Master', 10]],
        maps: maps('21.4849164,39.2230109', 'ChIJ9dofKADPwxURfMFxXOXTydE'),
        week: WEEK, friday: FRIDAY
      }
    }
  };
})();
