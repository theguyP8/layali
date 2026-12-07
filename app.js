'use strict';

// ============ À REMPLACER AVANT LA MISE EN LIGNE ============
// 1) apiUrl : l'URL du Web App Apps Script de Layali Perfums.
//    Gardez la même URL dans admin.js.
// 2) whatsappNumber : le numéro WhatsApp de Layali Perfums (format international sans "+").
const LAYALI_CONFIG = Object.freeze({
  apiUrl: 'https://script.google.com/macros/s/AKfycbxMMaK8j5equh4EMhvCDNrWIHn_Rz53cr10DLnkMnUeePz_vUx-y4K-7ZlV5S0RgueVTQ/exec',
  whatsappNumber: '212783393297',
  currency: 'DH',
  maxLines: 60,
  maxSingleQty: 50,
  cartStorageKey: 'layali_cart_v1',
  draftStorageKey: 'layali_draft_v1',
  pendingOrderKey: 'layali_pending_order_v1',
  catalogCacheKey: 'layali_catalog_v1'
});

// Offre principale Layali Perfums : 3 Parfums 50ml au choix + 1 Testeur 5ml offert = 219 DH (Livraison gratuite)
const FALLBACK_OFFERS = [
  {
    id: 'pack-decouverte-3x50-5ml',
    name: 'Pack Découverte 3×50ml + 5ml Offert',
    description: 'Choisissez 3 parfums 50ml parmi nos collections Homme, Femme & Unisex + 1 testeur 5ml pour essayer une 4ᵉ fragrance. Livraison gratuite.',
    badge: 'Livraison Gratuite · 219 DH',
    size: 4,
    slots: [{ ml: 50, qty: 3, label: 'Flacon 50ml' }, { ml: 5, qty: 1, label: 'Testeur 5ml Offert' }],
    price: 219,
    sortOrder: 10
  }
];

// Catalogue complet extrait des visuels officiels Layali Perfums (Homme, Femme, Unisex)
const FALLBACK_CATALOG = [
  {
    "id": "h155",
    "code": "H155",
    "category": "homme",
    "name": "Interlude Man",
    "brand": "Amouage",
    "description": "Inspiration « Amouage » · Réf. H155",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 10
  },
  {
    "id": "h270",
    "code": "H270",
    "category": "homme",
    "name": "Blue Seduction",
    "brand": "Antonio Banderas",
    "description": "Inspiration « Antonio Banderas » · Réf. H270",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 20
  },
  {
    "id": "h280",
    "code": "H280",
    "category": "homme",
    "name": "Club de Nuit Intense Man",
    "brand": "Armaf",
    "description": "Inspiration « Armaf » · Réf. H280",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 30
  },
  {
    "id": "h001",
    "code": "H001",
    "category": "homme",
    "name": "Acqua di Gio",
    "brand": "Armani",
    "description": "Inspiration « Armani » · Réf. H001",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 40
  },
  {
    "id": "h204",
    "code": "H204",
    "category": "homme",
    "name": "Acqua di Gio Absolu",
    "brand": "Armani",
    "description": "Inspiration « Armani » · Réf. H204",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 50
  },
  {
    "id": "h197",
    "code": "H197",
    "category": "homme",
    "name": "Acqua di Gio Essenza",
    "brand": "Armani",
    "description": "Inspiration « Armani » · Réf. H197",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 60
  },
  {
    "id": "h156",
    "code": "H156",
    "category": "homme",
    "name": "Acqua di Gio Profumo",
    "brand": "Armani",
    "description": "Inspiration « Armani » · Réf. H156",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 70
  },
  {
    "id": "h174",
    "code": "H174",
    "category": "homme",
    "name": "Acqua di Gio Profondo",
    "brand": "Armani",
    "description": "Inspiration « Armani » · Réf. H174",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 80
  },
  {
    "id": "h254",
    "code": "H254",
    "category": "homme",
    "name": "Armani Code Parfum",
    "brand": "Armani",
    "description": "Inspiration « Armani » · Réf. H254",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 90
  },
  {
    "id": "h002",
    "code": "H002",
    "category": "homme",
    "name": "Armani Code Profumo",
    "brand": "Armani",
    "description": "Inspiration « Armani » · Réf. H002",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 100
  },
  {
    "id": "h003",
    "code": "H003",
    "category": "homme",
    "name": "Black Code",
    "brand": "Armani",
    "description": "Inspiration « Armani » · Réf. H003",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 110
  },
  {
    "id": "h005",
    "code": "H005",
    "category": "homme",
    "name": "Stronger With You",
    "brand": "Armani",
    "description": "Inspiration « Armani » · Réf. H005",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 120
  },
  {
    "id": "h276",
    "code": "H276",
    "category": "homme",
    "name": "Stronger With You Absolutely",
    "brand": "Armani",
    "description": "Inspiration « Armani » · Réf. H276",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 130
  },
  {
    "id": "h277",
    "code": "H277",
    "category": "homme",
    "name": "Stronger With You Amber",
    "brand": "Armani",
    "description": "Inspiration « Armani » · Réf. H277",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 140
  },
  {
    "id": "h212",
    "code": "H212",
    "category": "homme",
    "name": "Stronger With You Intensely",
    "brand": "Armani",
    "description": "Inspiration « Armani » · Réf. H212",
    "badge": "Best-seller",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 150
  },
  {
    "id": "h226",
    "code": "H226",
    "category": "homme",
    "name": "Stronger With You Oud",
    "brand": "Armani",
    "description": "Inspiration « Armani » · Réf. H226",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 160
  },
  {
    "id": "h322",
    "code": "H322",
    "category": "homme",
    "name": "Stronger With You Sandalwood",
    "brand": "Armani",
    "description": "Inspiration « Armani » · Réf. H322",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 170
  },
  {
    "id": "h279",
    "code": "H279",
    "category": "homme",
    "name": "Stronger With You Tobacco",
    "brand": "Armani",
    "description": "Inspiration « Armani » · Réf. H279",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 180
  },
  {
    "id": "h006",
    "code": "H006",
    "category": "homme",
    "name": "Azzaro Pour Homme",
    "brand": "Azzaro",
    "description": "Inspiration « Azzaro » · Réf. H006",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 190
  },
  {
    "id": "h007",
    "code": "H007",
    "category": "homme",
    "name": "Chrome Azzaro",
    "brand": "Azzaro",
    "description": "Inspiration « Azzaro » · Réf. H007",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 200
  },
  {
    "id": "h253",
    "code": "H253",
    "category": "homme",
    "name": "The Most Wanted Parfum",
    "brand": "Azzaro",
    "description": "Inspiration « Azzaro » · Réf. H253",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 210
  },
  {
    "id": "h008",
    "code": "H008",
    "category": "homme",
    "name": "Wanted",
    "brand": "Azzaro",
    "description": "Inspiration « Azzaro » · Réf. H008",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 220
  },
  {
    "id": "h216",
    "code": "H216",
    "category": "homme",
    "name": "Wanted By Night",
    "brand": "Azzaro",
    "description": "Inspiration « Azzaro » · Réf. H216",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 230
  },
  {
    "id": "h010",
    "code": "H010",
    "category": "homme",
    "name": "Burberry For Men",
    "brand": "Burberry",
    "description": "Inspiration « Burberry » · Réf. H010",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 240
  },
  {
    "id": "h193",
    "code": "H193",
    "category": "homme",
    "name": "Mr Burberry",
    "brand": "Burberry",
    "description": "Inspiration « Burberry » · Réf. H193",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 250
  },
  {
    "id": "h011",
    "code": "H011",
    "category": "homme",
    "name": "Bvlgari Man",
    "brand": "Bvlgari",
    "description": "Inspiration « Bvlgari » · Réf. H011",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 260
  },
  {
    "id": "h113",
    "code": "H113",
    "category": "homme",
    "name": "Man In Black",
    "brand": "Bvlgari",
    "description": "Inspiration « Bvlgari » · Réf. H113",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 270
  },
  {
    "id": "h012",
    "code": "H012",
    "category": "homme",
    "name": "Eternity",
    "brand": "Calvin Klein",
    "description": "Inspiration « Calvin Klein » · Réf. H012",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 280
  },
  {
    "id": "h015",
    "code": "H015",
    "category": "homme",
    "name": "212 For Men",
    "brand": "Carolina Herrera",
    "description": "Inspiration « Carolina Herrera » · Réf. H015",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 290
  },
  {
    "id": "h016",
    "code": "H016",
    "category": "homme",
    "name": "212 Sexy For Men",
    "brand": "Carolina Herrera",
    "description": "Inspiration « Carolina Herrera » · Réf. H016",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 300
  },
  {
    "id": "h017",
    "code": "H017",
    "category": "homme",
    "name": "212 VIP",
    "brand": "Carolina Herrera",
    "description": "Inspiration « Carolina Herrera » · Réf. H017",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 310
  },
  {
    "id": "h151",
    "code": "H151",
    "category": "homme",
    "name": "Bad Boy",
    "brand": "Carolina Herrera",
    "description": "Inspiration « Carolina Herrera » · Réf. H151",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 320
  },
  {
    "id": "h209",
    "code": "H209",
    "category": "homme",
    "name": "Caron Pour Un Homme",
    "brand": "Caron",
    "description": "Inspiration « Caron » · Réf. H209",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 330
  },
  {
    "id": "h019",
    "code": "H019",
    "category": "homme",
    "name": "Declaration",
    "brand": "Cartier",
    "description": "Inspiration « Cartier » · Réf. H019",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 340
  },
  {
    "id": "h112",
    "code": "H112",
    "category": "homme",
    "name": "Allure",
    "brand": "Chanel",
    "description": "Inspiration « Chanel » · Réf. H112",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 350
  },
  {
    "id": "h020",
    "code": "H020",
    "category": "homme",
    "name": "Allure Sport",
    "brand": "Chanel",
    "description": "Inspiration « Chanel » · Réf. H020",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 360
  },
  {
    "id": "h021",
    "code": "H021",
    "category": "homme",
    "name": "Allure Sport Extreme",
    "brand": "Chanel",
    "description": "Inspiration « Chanel » · Réf. H021",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 370
  },
  {
    "id": "h022",
    "code": "H022",
    "category": "homme",
    "name": "Bleu de Chanel",
    "brand": "Chanel",
    "description": "Inspiration « Chanel » · Réf. H022",
    "badge": "Best-seller",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 380
  },
  {
    "id": "h023",
    "code": "H023",
    "category": "homme",
    "name": "Egoïste Platinum",
    "brand": "Chanel",
    "description": "Inspiration « Chanel » · Réf. H023",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 390
  },
  {
    "id": "h030",
    "code": "H030",
    "category": "homme",
    "name": "Aventus",
    "brand": "Creed",
    "description": "Inspiration « Creed » · Réf. H030",
    "badge": "Best-seller",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 400
  },
  {
    "id": "h257",
    "code": "H257",
    "category": "homme",
    "name": "Absolu Aventus",
    "brand": "Creed",
    "description": "Inspiration « Creed » · Réf. H257",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 410
  },
  {
    "id": "h031",
    "code": "H031",
    "category": "homme",
    "name": "Green Irish Tweed",
    "brand": "Creed",
    "description": "Inspiration « Creed » · Réf. H031",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 420
  },
  {
    "id": "h032",
    "code": "H032",
    "category": "homme",
    "name": "Silver Mountain Water",
    "brand": "Creed",
    "description": "Inspiration « Creed » · Réf. H032",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 430
  },
  {
    "id": "h210",
    "code": "H210",
    "category": "homme",
    "name": "Champion",
    "brand": "Davidoff",
    "description": "Inspiration « Davidoff » · Réf. H210",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 440
  },
  {
    "id": "h272",
    "code": "H272",
    "category": "homme",
    "name": "Cool Water Man",
    "brand": "Davidoff",
    "description": "Inspiration « Davidoff » · Réf. H272",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 450
  },
  {
    "id": "h126",
    "code": "H126",
    "category": "homme",
    "name": "Bad",
    "brand": "Diesel",
    "description": "Inspiration « Diesel » · Réf. H126",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 460
  },
  {
    "id": "h034",
    "code": "H034",
    "category": "homme",
    "name": "Diesel",
    "brand": "Diesel",
    "description": "Inspiration « Diesel » · Réf. H034",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 470
  },
  {
    "id": "h035",
    "code": "H035",
    "category": "homme",
    "name": "Diesel Fuel For Life",
    "brand": "Diesel",
    "description": "Inspiration « Diesel » · Réf. H035",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 480
  },
  {
    "id": "h036",
    "code": "H036",
    "category": "homme",
    "name": "Only The Brave",
    "brand": "Diesel",
    "description": "Inspiration « Diesel » · Réf. H036",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 490
  },
  {
    "id": "h026",
    "code": "H026",
    "category": "homme",
    "name": "Dior Homme",
    "brand": "Dior",
    "description": "Inspiration « Dior » · Réf. H026",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 500
  },
  {
    "id": "h027",
    "code": "H027",
    "category": "homme",
    "name": "Dior Homme Intense",
    "brand": "Dior",
    "description": "Inspiration « Dior » · Réf. H027",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 510
  },
  {
    "id": "h028",
    "code": "H028",
    "category": "homme",
    "name": "Dior Homme Sport",
    "brand": "Dior",
    "description": "Inspiration « Dior » · Réf. H028",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 520
  },
  {
    "id": "h024",
    "code": "H024",
    "category": "homme",
    "name": "Eau Sauvage",
    "brand": "Dior",
    "description": "Inspiration « Dior » · Réf. H024",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 530
  },
  {
    "id": "h025",
    "code": "H025",
    "category": "homme",
    "name": "Fahrenheit",
    "brand": "Dior",
    "description": "Inspiration « Dior » · Réf. H025",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 540
  },
  {
    "id": "h029",
    "code": "H029",
    "category": "homme",
    "name": "Sauvage",
    "brand": "Dior",
    "description": "Inspiration « Dior » · Réf. H029",
    "badge": "Best-seller",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 550
  },
  {
    "id": "h211",
    "code": "H211",
    "category": "homme",
    "name": "Sauvage EDP",
    "brand": "Dior",
    "description": "Inspiration « Dior » · Réf. H211",
    "badge": "Best-seller",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 560
  },
  {
    "id": "h203",
    "code": "H203",
    "category": "homme",
    "name": "Sauvage Elixir",
    "brand": "Dior",
    "description": "Inspiration « Dior » · Réf. H203",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 570
  },
  {
    "id": "h037",
    "code": "H037",
    "category": "homme",
    "name": "Dolce&Gabbana Pour Homme",
    "brand": "Dolce&Gabbana",
    "description": "Inspiration « Dolce&Gabbana » · Réf. H037",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 580
  },
  {
    "id": "h110",
    "code": "H110",
    "category": "homme",
    "name": "Intenso",
    "brand": "Dolce&Gabbana",
    "description": "Inspiration « Dolce&Gabbana » · Réf. H110",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 590
  },
  {
    "id": "h154",
    "code": "H154",
    "category": "homme",
    "name": "K",
    "brand": "Dolce&Gabbana",
    "description": "Inspiration « Dolce&Gabbana » · Réf. H154",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 600
  },
  {
    "id": "h038",
    "code": "H038",
    "category": "homme",
    "name": "Light Blue For Men",
    "brand": "Dolce&Gabbana",
    "description": "Inspiration « Dolce&Gabbana » · Réf. H038",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 610
  },
  {
    "id": "h325",
    "code": "H325",
    "category": "homme",
    "name": "Light Blue Men Intense",
    "brand": "Dolce&Gabbana",
    "description": "Inspiration « Dolce&Gabbana » · Réf. H325",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 620
  },
  {
    "id": "h039",
    "code": "H039",
    "category": "homme",
    "name": "The One",
    "brand": "Dolce&Gabbana",
    "description": "Inspiration « Dolce&Gabbana » · Réf. H039",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 630
  },
  {
    "id": "h040",
    "code": "H040",
    "category": "homme",
    "name": "The One Sport",
    "brand": "Dolce&Gabbana",
    "description": "Inspiration « Dolce&Gabbana » · Réf. H040",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 640
  },
  {
    "id": "h041",
    "code": "H041",
    "category": "homme",
    "name": "Desire",
    "brand": "Dunhill",
    "description": "Inspiration « Dunhill » · Réf. H041",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 650
  },
  {
    "id": "h042",
    "code": "H042",
    "category": "homme",
    "name": "Desire Blue",
    "brand": "Dunhill",
    "description": "Inspiration « Dunhill » · Réf. H042",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 660
  },
  {
    "id": "h143",
    "code": "H143",
    "category": "homme",
    "name": "Blue Label",
    "brand": "Givenchy",
    "description": "Inspiration « Givenchy » · Réf. H143",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 670
  },
  {
    "id": "h202",
    "code": "H202",
    "category": "homme",
    "name": "Gentleman 2017",
    "brand": "Givenchy",
    "description": "Inspiration « Givenchy » · Réf. H202",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 680
  },
  {
    "id": "h246",
    "code": "H246",
    "category": "homme",
    "name": "Gentleman Society",
    "brand": "Givenchy",
    "description": "Inspiration « Givenchy » · Réf. H246",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 690
  },
  {
    "id": "h043",
    "code": "H043",
    "category": "homme",
    "name": "Gentlemen Only",
    "brand": "Givenchy",
    "description": "Inspiration « Givenchy » · Réf. H043",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 700
  },
  {
    "id": "h044",
    "code": "H044",
    "category": "homme",
    "name": "Pi",
    "brand": "Givenchy",
    "description": "Inspiration « Givenchy » · Réf. H044",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 710
  },
  {
    "id": "h045",
    "code": "H045",
    "category": "homme",
    "name": "Play",
    "brand": "Givenchy",
    "description": "Inspiration « Givenchy » · Réf. H045",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 720
  },
  {
    "id": "h199",
    "code": "H199",
    "category": "homme",
    "name": "Guess Man",
    "brand": "Guess",
    "description": "Inspiration « Guess » · Réf. H199",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 730
  },
  {
    "id": "h046",
    "code": "H046",
    "category": "homme",
    "name": "Guilty Gucci",
    "brand": "Gucci",
    "description": "Inspiration « Gucci » · Réf. H046",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 740
  },
  {
    "id": "h048",
    "code": "H048",
    "category": "homme",
    "name": "Habit Rouge",
    "brand": "Guerlain",
    "description": "Inspiration « Guerlain » · Réf. H048",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 750
  },
  {
    "id": "h049",
    "code": "H049",
    "category": "homme",
    "name": "L'Homme Ideal",
    "brand": "Guerlain",
    "description": "Inspiration « Guerlain » · Réf. H049",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 760
  },
  {
    "id": "h050",
    "code": "H050",
    "category": "homme",
    "name": "L'Instant de Guerlain",
    "brand": "Guerlain",
    "description": "Inspiration « Guerlain » · Réf. H050",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 770
  },
  {
    "id": "h271",
    "code": "H271",
    "category": "homme",
    "name": "H24",
    "brand": "Hermès",
    "description": "Inspiration « Hermès » · Réf. H271",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 780
  },
  {
    "id": "h051",
    "code": "H051",
    "category": "homme",
    "name": "Terre d'Hermès",
    "brand": "Hermès",
    "description": "Inspiration « Hermès » · Réf. H051",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 790
  },
  {
    "id": "h244",
    "code": "H244",
    "category": "homme",
    "name": "Beau de Jour",
    "brand": "Tom Ford",
    "description": "Inspiration « Tom Ford » · Réf. H244",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 800
  },
  {
    "id": "h159",
    "code": "H159",
    "category": "homme",
    "name": "Grey Vetiver",
    "brand": "Tom Ford",
    "description": "Inspiration « Tom Ford » · Réf. H159",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 810
  },
  {
    "id": "h222",
    "code": "H222",
    "category": "homme",
    "name": "Noir Extreme",
    "brand": "Tom Ford",
    "description": "Inspiration « Tom Ford » · Réf. H222",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 820
  },
  {
    "id": "h157",
    "code": "H157",
    "category": "homme",
    "name": "Noir Pour Homme",
    "brand": "Tom Ford",
    "description": "Inspiration « Tom Ford » · Réf. H157",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 830
  },
  {
    "id": "h286",
    "code": "H286",
    "category": "homme",
    "name": "Born in Roma Uomo",
    "brand": "Valentino",
    "description": "Inspiration « Valentino » · Réf. H286",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 840
  },
  {
    "id": "h090",
    "code": "H090",
    "category": "homme",
    "name": "Valentino Uomo",
    "brand": "Valentino",
    "description": "Inspiration « Valentino » · Réf. H090",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 850
  },
  {
    "id": "h265",
    "code": "H265",
    "category": "homme",
    "name": "Valentino Uomo Intense",
    "brand": "Valentino",
    "description": "Inspiration « Valentino » · Réf. H265",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 860
  },
  {
    "id": "h092",
    "code": "H092",
    "category": "homme",
    "name": "Blue Jeans",
    "brand": "Versace",
    "description": "Inspiration « Versace » · Réf. H092",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 870
  },
  {
    "id": "h175",
    "code": "H175",
    "category": "homme",
    "name": "Dylan Blue",
    "brand": "Versace",
    "description": "Inspiration « Versace » · Réf. H175",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 880
  },
  {
    "id": "h093",
    "code": "H093",
    "category": "homme",
    "name": "Eros",
    "brand": "Versace",
    "description": "Inspiration « Versace » · Réf. H093",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 890
  },
  {
    "id": "h281",
    "code": "H281",
    "category": "homme",
    "name": "Versace Pour Homme",
    "brand": "Versace",
    "description": "Inspiration « Versace » · Réf. H281",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 900
  },
  {
    "id": "h094",
    "code": "H094",
    "category": "homme",
    "name": "Spicebomb",
    "brand": "Viktor&Rolf",
    "description": "Inspiration « Viktor&Rolf » · Réf. H094",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 910
  },
  {
    "id": "h190",
    "code": "H190",
    "category": "homme",
    "name": "Evidence Homme",
    "brand": "Yves Rocher",
    "description": "Inspiration « Yves Rocher » · Réf. H190",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 920
  },
  {
    "id": "h095",
    "code": "H095",
    "category": "homme",
    "name": "Kouros",
    "brand": "Yves Saint Laurent",
    "description": "Inspiration « Yves Saint Laurent » · Réf. H095",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 930
  },
  {
    "id": "h098",
    "code": "H098",
    "category": "homme",
    "name": "L'Homme",
    "brand": "Yves Saint Laurent",
    "description": "Inspiration « Yves Saint Laurent » · Réf. H098",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 940
  },
  {
    "id": "h184",
    "code": "H184",
    "category": "homme",
    "name": "L'Homme Libre",
    "brand": "Yves Saint Laurent",
    "description": "Inspiration « Yves Saint Laurent » · Réf. H184",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 950
  },
  {
    "id": "h196",
    "code": "H196",
    "category": "homme",
    "name": "L'Homme Sport",
    "brand": "Yves Saint Laurent",
    "description": "Inspiration « Yves Saint Laurent » · Réf. H196",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 960
  },
  {
    "id": "h096",
    "code": "H096",
    "category": "homme",
    "name": "La Nuit de L'Homme",
    "brand": "Yves Saint Laurent",
    "description": "Inspiration « Yves Saint Laurent » · Réf. H096",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 970
  },
  {
    "id": "h099",
    "code": "H099",
    "category": "homme",
    "name": "M 7",
    "brand": "Yves Saint Laurent",
    "description": "Inspiration « Yves Saint Laurent » · Réf. H099",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 980
  },
  {
    "id": "h248",
    "code": "H248",
    "category": "homme",
    "name": "MYSLF",
    "brand": "Yves Saint Laurent",
    "description": "Inspiration « Yves Saint Laurent » · Réf. H248",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 990
  },
  {
    "id": "h100",
    "code": "H100",
    "category": "homme",
    "name": "Y",
    "brand": "Yves Saint Laurent",
    "description": "Inspiration « Yves Saint Laurent » · Réf. H100",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1000
  },
  {
    "id": "h213",
    "code": "H213",
    "category": "homme",
    "name": "Y EDP",
    "brand": "Yves Saint Laurent",
    "description": "Inspiration « Yves Saint Laurent » · Réf. H213",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1010
  },
  {
    "id": "f207",
    "code": "F207",
    "category": "femme",
    "name": "Cafe Rose 2023",
    "brand": "Tom Ford",
    "description": "Inspiration « Tom Ford » · Réf. F207",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1020
  },
  {
    "id": "f078",
    "code": "F078",
    "category": "femme",
    "name": "Noir Pour Femme",
    "brand": "Tom Ford",
    "description": "Inspiration « Tom Ford » · Réf. F078",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1030
  },
  {
    "id": "f212",
    "code": "F212",
    "category": "femme",
    "name": "Metallique",
    "brand": "Tom Ford",
    "description": "Inspiration « Tom Ford » · Réf. F212",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1040
  },
  {
    "id": "f142",
    "code": "F142",
    "category": "femme",
    "name": "Velvet Orchid",
    "brand": "Tom Ford",
    "description": "Inspiration « Tom Ford » · Réf. F142",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1050
  },
  {
    "id": "f155",
    "code": "F155",
    "category": "femme",
    "name": "White Patchouli",
    "brand": "Tom Ford",
    "description": "Inspiration « Tom Ford » · Réf. F155",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1060
  },
  {
    "id": "f076",
    "code": "F076",
    "category": "femme",
    "name": "Alien",
    "brand": "Thierry Mugler",
    "description": "Inspiration « Thierry Mugler » · Réf. F076",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1070
  },
  {
    "id": "f077",
    "code": "F077",
    "category": "femme",
    "name": "Angel",
    "brand": "Thierry Mugler",
    "description": "Inspiration « Thierry Mugler » · Réf. F077",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1080
  },
  {
    "id": "f180",
    "code": "F180",
    "category": "femme",
    "name": "Born in Roma",
    "brand": "Valentino",
    "description": "Inspiration « Valentino » · Réf. F180",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1090
  },
  {
    "id": "f136",
    "code": "F136",
    "category": "femme",
    "name": "Valentino Donna",
    "brand": "Valentino",
    "description": "Inspiration « Valentino » · Réf. F136",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1100
  },
  {
    "id": "f183",
    "code": "F183",
    "category": "femme",
    "name": "Bright Crystal",
    "brand": "Versace",
    "description": "Inspiration « Versace » · Réf. F183",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1110
  },
  {
    "id": "f129",
    "code": "F129",
    "category": "femme",
    "name": "Crystal Noir",
    "brand": "Versace",
    "description": "Inspiration « Versace » · Réf. F129",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1120
  },
  {
    "id": "f079",
    "code": "F079",
    "category": "femme",
    "name": "Eros Pour Femme",
    "brand": "Versace",
    "description": "Inspiration « Versace » · Réf. F079",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1130
  },
  {
    "id": "f229",
    "code": "F229",
    "category": "femme",
    "name": "Yellow Diamond",
    "brand": "Versace",
    "description": "Inspiration « Versace » · Réf. F229",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1140
  },
  {
    "id": "f152",
    "code": "F152",
    "category": "femme",
    "name": "Bombshell",
    "brand": "Victoria's Secret",
    "description": "Inspiration « Victoria's Secret » · Réf. F152",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1150
  },
  {
    "id": "f100",
    "code": "F100",
    "category": "femme",
    "name": "Coconut Passion",
    "brand": "Victoria's Secret",
    "description": "Inspiration « Victoria's Secret » · Réf. F100",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1160
  },
  {
    "id": "f231",
    "code": "F231",
    "category": "femme",
    "name": "Scandalous",
    "brand": "Victoria's Secret",
    "description": "Inspiration « Victoria's Secret » · Réf. F231",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1170
  },
  {
    "id": "f200",
    "code": "F200",
    "category": "femme",
    "name": "Tease",
    "brand": "Victoria's Secret",
    "description": "Inspiration « Victoria's Secret » · Réf. F200",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1180
  },
  {
    "id": "f126",
    "code": "F126",
    "category": "femme",
    "name": "Wicked",
    "brand": "Victoria's Secret",
    "description": "Inspiration « Victoria's Secret » · Réf. F126",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1190
  },
  {
    "id": "f114",
    "code": "F114",
    "category": "femme",
    "name": "Bonbon",
    "brand": "Viktor&Rolf",
    "description": "Inspiration « Viktor&Rolf » · Réf. F114",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1200
  },
  {
    "id": "f080",
    "code": "F080",
    "category": "femme",
    "name": "Flowerbomb",
    "brand": "Viktor&Rolf",
    "description": "Inspiration « Viktor&Rolf » · Réf. F080",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1210
  },
  {
    "id": "f001",
    "code": "F001",
    "category": "femme",
    "name": "Evidence",
    "brand": "Yves Rocher",
    "description": "Inspiration « Yves Rocher » · Réf. F001",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1220
  },
  {
    "id": "f002",
    "code": "F002",
    "category": "femme",
    "name": "Quelques Notes d'Amour",
    "brand": "Yves Rocher",
    "description": "Inspiration « Yves Rocher » · Réf. F002",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1230
  },
  {
    "id": "f117-f",
    "code": "F117",
    "category": "femme",
    "name": "So Elixir",
    "brand": "Yves Rocher",
    "description": "Inspiration « Yves Rocher » · Réf. F117",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1240
  },
  {
    "id": "f083",
    "code": "F083",
    "category": "femme",
    "name": "Black Opium",
    "brand": "Yves Saint Laurent",
    "description": "Inspiration « Yves Saint Laurent » · Réf. F083",
    "badge": "Best-seller",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1250
  },
  {
    "id": "f145",
    "code": "F145",
    "category": "femme",
    "name": "Black Opium Nuit Blanche",
    "brand": "Yves Saint Laurent",
    "description": "Inspiration « Yves Saint Laurent » · Réf. F145",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1260
  },
  {
    "id": "f084",
    "code": "F084",
    "category": "femme",
    "name": "Cinema",
    "brand": "Yves Saint Laurent",
    "description": "Inspiration « Yves Saint Laurent » · Réf. F084",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1270
  },
  {
    "id": "f085",
    "code": "F085",
    "category": "femme",
    "name": "Elle",
    "brand": "Yves Saint Laurent",
    "description": "Inspiration « Yves Saint Laurent » · Réf. F085",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1280
  },
  {
    "id": "f125",
    "code": "F125",
    "category": "femme",
    "name": "Libre",
    "brand": "Yves Saint Laurent",
    "description": "Inspiration « Yves Saint Laurent » · Réf. F125",
    "badge": "Best-seller",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1290
  },
  {
    "id": "f186",
    "code": "F186",
    "category": "femme",
    "name": "Libre Intense",
    "brand": "Yves Saint Laurent",
    "description": "Inspiration « Yves Saint Laurent » · Réf. F186",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1300
  },
  {
    "id": "f086",
    "code": "F086",
    "category": "femme",
    "name": "Manifesto",
    "brand": "Yves Saint Laurent",
    "description": "Inspiration « Yves Saint Laurent » · Réf. F086",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1310
  },
  {
    "id": "f087",
    "code": "F087",
    "category": "femme",
    "name": "Mon Paris",
    "brand": "Yves Saint Laurent",
    "description": "Inspiration « Yves Saint Laurent » · Réf. F087",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1320
  },
  {
    "id": "f088",
    "code": "F088",
    "category": "femme",
    "name": "Opium",
    "brand": "Yves Saint Laurent",
    "description": "Inspiration « Yves Saint Laurent » · Réf. F088",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1330
  },
  {
    "id": "f089",
    "code": "F089",
    "category": "femme",
    "name": "Parisienne",
    "brand": "Yves Saint Laurent",
    "description": "Inspiration « Yves Saint Laurent » · Réf. F089",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1340
  },
  {
    "id": "f217",
    "code": "F217",
    "category": "femme",
    "name": "This Is Her",
    "brand": "Zadig & Voltaire",
    "description": "Inspiration « Zadig & Voltaire » · Réf. F217",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1350
  },
  {
    "id": "f184",
    "code": "F184",
    "category": "femme",
    "name": "Ultra Juicy",
    "brand": "Zara",
    "description": "Inspiration « Zara » · Réf. F184",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1360
  },
  {
    "id": "f108",
    "code": "F108",
    "category": "femme",
    "name": "Zara Femme",
    "brand": "Zara",
    "description": "Inspiration « Zara » · Réf. F108",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1370
  },
  {
    "id": "h306",
    "code": "H306",
    "category": "unisex",
    "name": "Ani",
    "brand": "Nishane",
    "description": "Inspiration « Nishane » · Réf. H306",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1380
  },
  {
    "id": "h215",
    "code": "H215",
    "category": "unisex",
    "name": "Hacivat",
    "brand": "Nishane",
    "description": "Inspiration « Nishane » · Réf. H215",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1390
  },
  {
    "id": "h214",
    "code": "H214",
    "category": "unisex",
    "name": "Megamare",
    "brand": "Orto Parisi",
    "description": "Inspiration « Orto Parisi » · Réf. H214",
    "badge": "Best-seller",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1400
  },
  {
    "id": "h250",
    "code": "H250",
    "category": "unisex",
    "name": "Althaïr",
    "brand": "Parfums de Marly",
    "description": "Inspiration « Parfums de Marly » · Réf. H250",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1410
  },
  {
    "id": "h232",
    "code": "H232",
    "category": "unisex",
    "name": "Layton",
    "brand": "Parfums de Marly",
    "description": "Inspiration « Parfums de Marly » · Réf. H232",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1420
  },
  {
    "id": "h133",
    "code": "H133",
    "category": "unisex",
    "name": "Pegasus",
    "brand": "Parfums de Marly",
    "description": "Inspiration « Parfums de Marly » · Réf. H133",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1430
  },
  {
    "id": "f222",
    "code": "F222",
    "category": "unisex",
    "name": "Art Nouveau",
    "brand": "Plume Impression",
    "description": "Inspiration « Plume Impression » · Réf. F222",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1440
  },
  {
    "id": "h117",
    "code": "H117",
    "category": "unisex",
    "name": "Tiger Oud",
    "brand": "Roberto Cavalli",
    "description": "Inspiration « Roberto Cavalli » · Réf. H117",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1450
  },
  {
    "id": "h273",
    "code": "H273",
    "category": "unisex",
    "name": "Amber Aoud",
    "brand": "Roja Dove",
    "description": "Inspiration « Roja Dove » · Réf. H273",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1460
  },
  {
    "id": "h182",
    "code": "H182",
    "category": "unisex",
    "name": "Ambre Sultan",
    "brand": "Serge Lutens",
    "description": "Inspiration « Serge Lutens » · Réf. H182",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1470
  },
  {
    "id": "h267",
    "code": "H267",
    "category": "unisex",
    "name": "Fleurs d'Oranger",
    "brand": "Serge Lutens",
    "description": "Inspiration « Serge Lutens » · Réf. H267",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1480
  },
  {
    "id": "h183",
    "code": "H183",
    "category": "unisex",
    "name": "Carved Oud",
    "brand": "Thameen",
    "description": "Inspiration « Thameen » · Réf. H183",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1490
  },
  {
    "id": "h164",
    "code": "H164",
    "category": "unisex",
    "name": "Kirke",
    "brand": "Tiziana Terenzi",
    "description": "Inspiration « Tiziana Terenzi » · Réf. H164",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1500
  },
  {
    "id": "h227",
    "code": "H227",
    "category": "unisex",
    "name": "Bitter Peach",
    "brand": "Tom Ford",
    "description": "Inspiration « Tom Ford » · Réf. H227",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1510
  },
  {
    "id": "h089",
    "code": "H089",
    "category": "unisex",
    "name": "Black Orchid",
    "brand": "Tom Ford",
    "description": "Inspiration « Tom Ford » · Réf. H089",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1520
  },
  {
    "id": "h242",
    "code": "H242",
    "category": "unisex",
    "name": "Ebene Fume",
    "brand": "Tom Ford",
    "description": "Inspiration « Tom Ford » · Réf. H242",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1530
  },
  {
    "id": "h158",
    "code": "H158",
    "category": "unisex",
    "name": "Lost Cherry",
    "brand": "Tom Ford",
    "description": "Inspiration « Tom Ford » · Réf. H158",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1540
  },
  {
    "id": "h147",
    "code": "H147",
    "category": "unisex",
    "name": "Neroli Portofino",
    "brand": "Tom Ford",
    "description": "Inspiration « Tom Ford » · Réf. H147",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1550
  },
  {
    "id": "h191",
    "code": "H191",
    "category": "unisex",
    "name": "Ombre Leather",
    "brand": "Tom Ford",
    "description": "Inspiration « Tom Ford » · Réf. H191",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1560
  },
  {
    "id": "h115",
    "code": "H115",
    "category": "unisex",
    "name": "Oud Wood",
    "brand": "Tom Ford",
    "description": "Inspiration « Tom Ford » · Réf. H115",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1570
  },
  {
    "id": "f177",
    "code": "F177",
    "category": "unisex",
    "name": "Soleil Blanc",
    "brand": "Tom Ford",
    "description": "Inspiration « Tom Ford » · Réf. F177",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1580
  },
  {
    "id": "h119",
    "code": "H119",
    "category": "unisex",
    "name": "Tobacco Oud",
    "brand": "Tom Ford",
    "description": "Inspiration « Tom Ford » · Réf. H119",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1590
  },
  {
    "id": "h118",
    "code": "H118",
    "category": "unisex",
    "name": "Tobacco Vanille",
    "brand": "Tom Ford",
    "description": "Inspiration « Tom Ford » · Réf. H118",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1600
  },
  {
    "id": "h148",
    "code": "H148",
    "category": "unisex",
    "name": "Tuscan Leather",
    "brand": "Tom Ford",
    "description": "Inspiration « Tom Ford » · Réf. H148",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1610
  },
  {
    "id": "h252",
    "code": "H252",
    "category": "unisex",
    "name": "Mashumaro",
    "brand": "Unique'e Luxury",
    "description": "Inspiration « Unique'e Luxury » · Réf. H252",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1620
  },
  {
    "id": "h304",
    "code": "H304",
    "category": "unisex",
    "name": "Accento",
    "brand": "Xerjoff",
    "description": "Inspiration « Xerjoff » · Réf. H304",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1630
  },
  {
    "id": "h256",
    "code": "H256",
    "category": "unisex",
    "name": "Accento Overdose",
    "brand": "Xerjoff",
    "description": "Inspiration « Xerjoff » · Réf. H256",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1640
  },
  {
    "id": "h269",
    "code": "H269",
    "category": "unisex",
    "name": "Alexandria II",
    "brand": "Xerjoff",
    "description": "Inspiration « Xerjoff » · Réf. H269",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1650
  },
  {
    "id": "h264",
    "code": "H264",
    "category": "unisex",
    "name": "Diapason",
    "brand": "Xerjoff",
    "description": "Inspiration « Xerjoff » · Réf. H264",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1660
  },
  {
    "id": "h316",
    "code": "H316",
    "category": "unisex",
    "name": "Erba Gold",
    "brand": "Xerjoff",
    "description": "Inspiration « Xerjoff » · Réf. H316",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1670
  },
  {
    "id": "h163",
    "code": "H163",
    "category": "unisex",
    "name": "Erba Pura",
    "brand": "Xerjoff",
    "description": "Inspiration « Xerjoff » · Réf. H163",
    "badge": "Best-seller",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1680
  },
  {
    "id": "h261",
    "code": "H261",
    "category": "unisex",
    "name": "Opera",
    "brand": "Xerjoff",
    "description": "Inspiration « Xerjoff » · Réf. H261",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1690
  },
  {
    "id": "h261-s",
    "code": "H261",
    "category": "unisex",
    "name": "Soprano",
    "brand": "Xerjoff",
    "description": "Inspiration « Xerjoff » · Réf. H261",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1700
  },
  {
    "id": "h262",
    "code": "H262",
    "category": "unisex",
    "name": "Vibrato",
    "brand": "Xerjoff",
    "description": "Inspiration « Xerjoff » · Réf. H262",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1710
  },
  {
    "id": "h268",
    "code": "H268",
    "category": "unisex",
    "name": "XJ 1861 Naxos",
    "brand": "Xerjoff",
    "description": "Inspiration « Xerjoff » · Réf. H268",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1720
  },
  {
    "id": "h134",
    "code": "H134",
    "category": "unisex",
    "name": "Canarisma",
    "brand": "Layali Exclusif",
    "description": "Inspiration « Layali Exclusif » · Réf. H134",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1730
  },
  {
    "id": "h135",
    "code": "H135",
    "category": "unisex",
    "name": "Creation",
    "brand": "Layali Exclusif",
    "description": "Inspiration « Layali Exclusif » · Réf. H135",
    "badge": "",
    "price": 0,
    "imageUrl": "",
    "active": true,
    "sortOrder": 1740
  }
];

const store = {
  catalog: [],
  offers: [],
  catalogReady: false,
  activeCategory: 'all',
  searchQuery: '',
  selection: null,      // null | 'single' | 'offer:<offerId>'
  activeSlotMl: null,   // 50 or 5
  draft: new Map(),     // "productId::ml" -> qty
  cart: readCart(),
  cardRefs: new Map(),
  busy: false,
  toastTimer: null,
  catalogRefreshing: false,
  lastRefresh: 0,
  rendered: false
};

(function restoreDraft() {
  const saved = readDraft();
  store.selection = saved.selection;
  store.draft = saved.items;
})();

const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined && text !== null) element.textContent = String(text);
  return element;
}

function formatMoney(value) {
  const amount = Number(value) || 0;
  return new Intl.NumberFormat('fr-MA', { maximumFractionDigits: 2 }).format(amount) + ' ' + LAYALI_CONFIG.currency;
}

function round2(value) {
  return Math.round(Number(value) * 100) / 100;
}

function randomId() {
  if (window.crypto && typeof window.crypto.randomUUID === 'function') return window.crypto.randomUUID();
  return 'layali-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
}

function plural(count, one, many) {
  return count + ' ' + (count === 1 ? one : many);
}

function categoryLabel(cat) {
  if (cat === 'homme') return 'Pour Homme';
  if (cat === 'unisex') return 'Unisex';
  return 'Pour Femme';
}

/* ---------- Slot / Format helpers ---------- */

function parseSlots(rawSlots, fallbackSize) {
  if (Array.isArray(rawSlots) && rawSlots.length) {
    const clean = rawSlots
      .map(s => ({
        ml: Number(s.ml),
        qty: Number(s.qty),
        label: s.label || (Number(s.ml) === 5 ? 'Testeur 5ml Offert' : 'Flacon ' + Number(s.ml) + 'ml')
      }))
      .filter(s => Number.isInteger(s.ml) && s.ml > 0 && Number.isInteger(s.qty) && s.qty > 0);
    if (clean.length) return clean;
  }
  if (typeof rawSlots === 'string' && rawSlots.trim()) {
    const parts = rawSlots.split(',').map(part => {
      const m = part.trim().match(/^(\d+)\s*[x×]\s*(\d+)\s*ml$/i);
      if (!m) return null;
      const qty = Number(m[1]);
      const ml = Number(m[2]);
      return { qty, ml, label: ml === 5 ? 'Testeur 5ml Offert' : 'Flacon ' + ml + 'ml' };
    }).filter(Boolean);
    if (parts.length) return parts;
  }
  const size = Number(fallbackSize) || 3;
  return [{ ml: 50, qty: size, label: 'Flacon 50ml' }];
}

function slotsSummary(slots) {
  return slots.map(s => s.qty + '×' + s.ml + 'ml' + (s.ml === 5 ? ' (testeur)' : '')).join(' + ');
}

function draftKey(productId, ml) {
  return productId + '::' + (ml ? String(ml) : 'single');
}

function parseDraftKey(key) {
  const idx = key.lastIndexOf('::');
  if (idx === -1) return { id: key, ml: null };
  const rawMl = key.slice(idx + 2);
  return { id: key.slice(0, idx), ml: rawMl === 'single' ? null : Number(rawMl) };
}

/* ---------- Storage ---------- */

function isCartLine(line) {
  if (!line || typeof line.uid !== 'string') return false;
  if (line.type === 'pack') {
    return typeof line.offerId === 'string' && Array.isArray(line.items) && line.items.length > 0 && line.items.length <= 100 &&
      line.items.every(item => item && typeof item.id === 'string' && Number.isInteger(item.qty) && item.qty >= 1 && item.qty <= 100);
  }
  if (line.type === 'single') {
    return typeof line.id === 'string' && Number.isInteger(line.qty) && line.qty >= 1 && line.qty <= LAYALI_CONFIG.maxSingleQty;
  }
  return false;
}

function readCart() {
  try {
    const value = JSON.parse(localStorage.getItem(LAYALI_CONFIG.cartStorageKey) || '[]');
    return Array.isArray(value) ? value.filter(isCartLine).slice(0, LAYALI_CONFIG.maxLines) : [];
  } catch (_) {
    return [];
  }
}

function saveCart() {
  try { localStorage.setItem(LAYALI_CONFIG.cartStorageKey, JSON.stringify(store.cart)); } catch (_) {}
}

function readDraft() {
  const empty = { selection: null, items: new Map() };
  try {
    const value = JSON.parse(localStorage.getItem(LAYALI_CONFIG.draftStorageKey) || 'null');
    if (!value || typeof value !== 'object') return empty;
    const selection = typeof value.sel === 'string' && /^(single|offer:[a-z0-9-]+)$/.test(value.sel) ? value.sel : null;
    const items = new Map();
    if (selection && Array.isArray(value.items)) {
      value.items.forEach(pair => {
        if (Array.isArray(pair) && typeof pair[0] === 'string' && Number.isInteger(pair[1]) && pair[1] >= 1 && pair[1] <= 100) items.set(pair[0], pair[1]);
      });
    }
    return { selection, items };
  } catch (_) {
    return empty;
  }
}

function saveDraft() {
  try { localStorage.setItem(LAYALI_CONFIG.draftStorageKey, JSON.stringify({ sel: store.selection || '', items: Array.from(store.draft.entries()) })); } catch (_) {}
}

function readCatalogCache() {
  try {
    const v = JSON.parse(localStorage.getItem(LAYALI_CONFIG.catalogCacheKey) || 'null');
    if (!v || !Array.isArray(v.products) || !Array.isArray(v.offers)) return { products: [], offers: [] };
    return { products: v.products.filter(isValidProduct).map(normalizeProduct), offers: v.offers.filter(isValidOffer).map(normalizeOffer) };
  } catch (_) {
    return { products: [], offers: [] };
  }
}

function writeCatalogCache(products, offers) {
  try { localStorage.setItem(LAYALI_CONFIG.catalogCacheKey, JSON.stringify({ t: Date.now(), products, offers })); } catch (_) {}
}

function isValidProduct(product) {
  return Boolean(product) && typeof product.id === 'string' && typeof product.name === 'string' &&
    ['homme', 'femme', 'unisex'].includes(product.category);
}

function normalizeProduct(product) {
  const price = Number(product.price);
  return {
    ...product,
    code: product.code || String(product.id || '').toUpperCase(),
    brand: product.brand || '',
    price: Number.isFinite(price) && price > 0 ? price : 0
  };
}

function isValidOffer(offer) {
  return Boolean(offer) && typeof offer.id === 'string' && typeof offer.name === 'string' &&
    Number.isInteger(offer.size) && offer.size >= 1 && offer.size <= 100 &&
    Number.isFinite(Number(offer.price)) && Number(offer.price) > 0;
}

function normalizeOffer(offer) {
  const slots = parseSlots(offer.slots, offer.size);
  const totalSize = slots.reduce((acc, s) => acc + s.qty, 0);
  return { ...offer, size: totalSize, slots, price: Number(offer.price) };
}

/* ---------- Catalogue helpers ---------- */

function getProduct(id) {
  return store.catalog.find(product => product.id === id && product.active !== false);
}

function getOffer(id) {
  return store.offers.find(offer => offer.id === id);
}

function sortKey(p) {
  const v = p && p.sortOrder;
  if (v === '' || v == null) return 999;
  const n = Number(v);
  return Number.isFinite(n) ? n : 999;
}

function sellableProducts() {
  return store.catalog.filter(product => product.active !== false && Number(product.price) > 0);
}

function currentOffer() {
  if (!store.selection || store.selection.indexOf('offer:') !== 0) return null;
  return getOffer(store.selection.slice(6)) || null;
}

function isSingleMode() {
  return store.selection === 'single' && sellableProducts().length > 0;
}

function hasSelection() {
  return Boolean(currentOffer()) || isSingleMode();
}

function draftCount() {
  let total = 0;
  store.draft.forEach(qty => { total += qty; });
  return total;
}

function draftCountForMl(ml) {
  let total = 0;
  store.draft.forEach((qty, key) => {
    const parsed = parseDraftKey(key);
    if (parsed.ml === ml) total += qty;
  });
  return total;
}

function draftEntriesForProduct(productId) {
  const list = [];
  store.draft.forEach((qty, key) => {
    const parsed = parseDraftKey(key);
    if (parsed.id === productId && qty > 0) list.push({ ml: parsed.ml, qty });
  });
  return list;
}

function draftTotalForProduct(productId) {
  return draftEntriesForProduct(productId).reduce((sum, e) => sum + e.qty, 0);
}

function ensureActiveSlot() {
  const offer = currentOffer();
  if (!offer) { store.activeSlotMl = null; return null; }
  const slots = offer.slots || [{ ml: 50, qty: offer.size }];
  if (store.activeSlotMl && slots.some(s => s.ml === store.activeSlotMl)) return store.activeSlotMl;
  const incomplete = slots.find(s => draftCountForMl(s.ml) < s.qty);
  store.activeSlotMl = incomplete ? incomplete.ml : slots[0].ml;
  return store.activeSlotMl;
}

function draftSinglePrice() {
  let total = 0;
  store.draft.forEach((qty, key) => {
    const { id } = parseDraftKey(key);
    const product = getProduct(id);
    if (product) total += Number(product.price) * qty;
  });
  return round2(total);
}

function getCartRows() {
  const rows = [];
  store.cart.forEach(line => {
    if (line.type === 'pack') {
      const offer = getOffer(line.offerId);
      if (!offer) return;
      let count = 0;
      const items = [];
      for (const item of line.items) {
        const product = getProduct(item.id);
        if (!product) return;
        count += item.qty;
        items.push({ product, ml: item.ml || null, qty: item.qty });
      }
      if (count !== offer.size) return;
      rows.push({ uid: line.uid, type: 'pack', offer, items, qty: 1, unitPrice: offer.price, total: offer.price });
    } else if (line.type === 'single') {
      const product = getProduct(line.id);
      if (!product || !(Number(product.price) > 0)) return;
      const qty = Math.max(1, Math.min(LAYALI_CONFIG.maxSingleQty, line.qty));
      rows.push({ uid: line.uid, type: 'single', product, qty, unitPrice: Number(product.price), total: round2(Number(product.price) * qty) });
    }
  });
  return rows;
}

function getCartTotal(rows) {
  return round2((rows || getCartRows()).reduce((sum, row) => sum + row.total, 0));
}

function cleanupState() {
  if (store.selection && !hasSelection()) {
    store.selection = null;
    store.draft = new Map();
  }
  Array.from(store.draft.keys()).forEach(key => {
    const { id } = parseDraftKey(key);
    const product = getProduct(id);
    if (!product || (isSingleMode() && !(Number(product.price) > 0))) store.draft.delete(key);
  });
  saveDraft();
  saveCart();
}

function applyDynamicTexts() {
  const prices = store.offers.map(offer => offer.price);
  const from = prices.length ? Math.min(...prices) : 219;
  $$('[data-from-price]').forEach(element => { element.textContent = from ? formatMoney(from) : ''; });
  $('#heroTag').hidden = !from;
}

function applyWhatsAppLinks() {
  const number = String(LAYALI_CONFIG.whatsappNumber);
  if (!/^\d{8,15}$/.test(number)) return;
  $$('[data-wa]').forEach(link => { link.href = 'https://wa.me/' + number; });
}

/* ---------- UI Helpers ---------- */

function closeOnBackdrop(dialog) {
  dialog.addEventListener('click', event => {
    const r = dialog.getBoundingClientRect();
    const outside = event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom;
    if (event.target === dialog && outside) dialog.close();
  });
}

function validatePhone() {
  const input = $('#customerPhone');
  const digits = input.value.replace(/[\s.\-()]/g, '');
  input.setCustomValidity(/^(?:\+|00)?\d{9,15}$/.test(digits) ? '' : 'Entrez un numéro valide, par exemple 06 12 34 56 78.');
}

function bumpCart() {
  const badge = $('#cartCount');
  badge.classList.remove('bump');
  void badge.offsetWidth;
  badge.classList.add('bump');
}

function initEffects() {
  const header = $('.site-header');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

function showToast(message, kind) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.dataset.kind = kind || 'info';
  toast.hidden = false;
  window.clearTimeout(store.toastTimer);
  store.toastTimer = window.setTimeout(() => { toast.hidden = true; }, 3200);
}

function showApiStatus(message, kind) {
  const status = $('#apiStatus');
  status.textContent = message;
  status.dataset.kind = kind || 'info';
  status.hidden = !message;
}

function scrollToSection(id) {
  const section = document.getElementById(id);
  if (section) section.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ---------- API ---------- */

async function apiGet(action) {
  const url = new URL(LAYALI_CONFIG.apiUrl);
  url.searchParams.set('action', action);
  const response = await fetch(url.toString(), { method: 'GET', cache: 'no-store', credentials: 'omit' });
  if (!response.ok) throw new Error('API HTTP ' + response.status);
  const data = await response.json();
  if (!data || data.ok !== true) throw new Error((data && data.message) || 'Réponse serveur invalide.');
  return data;
}

async function apiPost(payload) {
  const body = new URLSearchParams();
  body.set('payload', JSON.stringify(payload));
  const response = await fetch(LAYALI_CONFIG.apiUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
    body: body.toString(),
    credentials: 'omit'
  });
  if (!response.ok) throw new Error('API HTTP ' + response.status);
  const data = await response.json();
  if (!data || typeof data !== 'object') throw new Error('Réponse serveur invalide.');
  return data;
}

/* ---------- Step 1: Offers ---------- */

function renderOffers() {
  const grid = $('#offerGrid');
  grid.replaceChildren();
  const offers = store.offers.slice().sort((a, b) => sortKey(a) - sortKey(b) || a.price - b.price);
  offers.forEach(offer => grid.appendChild(createOfferCard(offer)));
  const singles = sellableProducts();
  if (singles.length) grid.appendChild(createSingleCard(singles));
  if (!offers.length && !singles.length) {
    grid.appendChild(node('p', 'offer-empty', 'Aucune offre disponible pour le moment.'));
  }
}

function createOfferCard(offer) {
  const selected = store.selection === 'offer:' + offer.id;
  const card = node('article', 'offer-card' + (selected ? ' is-selected' : ''));
  if (offer.badge) card.appendChild(node('span', 'offer-badge', offer.badge));
  const count = node('div', 'offer-count');
  count.append(node('strong', '', '3+1'), node('span', '', 'flacons au choix'));
  card.appendChild(count);
  card.appendChild(node('h3', 'offer-name', offer.name));
  if (offer.slots && offer.slots.length) {
    const pills = node('div', 'offer-slot-pills');
    offer.slots.forEach(s => pills.appendChild(node('span', 'offer-slot-pill', s.qty + ' × ' + s.ml + 'ml' + (s.ml === 5 ? ' Offert' : ''))));
    card.appendChild(pills);
  }
  if (offer.description) card.appendChild(node('p', 'offer-desc', offer.description));
  const price = node('div', 'offer-price');
  price.appendChild(node('strong', '', formatMoney(offer.price)));
  price.appendChild(node('span', '', '✓ Livraison gratuite partout au Maroc'));
  card.appendChild(price);
  const button = node('button', 'button ' + (selected ? 'button-light' : 'button-primary') + ' offer-choose', selected ? 'Coffret en cours de composition ✓' : 'Choisir ce coffret');
  button.type = 'button';
  button.addEventListener('click', () => chooseSelection('offer:' + offer.id));
  card.appendChild(button);
  return card;
}

function createSingleCard(singles) {
  const selected = store.selection === 'single';
  const card = node('article', 'offer-card is-single' + (selected ? ' is-selected' : ''));
  card.appendChild(node('span', 'offer-badge', 'À l’unité'));
  const count = node('div', 'offer-count');
  count.append(node('strong', '', '1'), node('span', '', 'flacon 50ml'));
  card.appendChild(count);
  card.appendChild(node('h3', 'offer-name', 'Flacons à l’unité'));
  card.appendChild(node('p', 'offer-desc', 'Commandez uniquement les références de votre choix.'));
  const lowest = Math.min(...singles.map(product => Number(product.price)));
  const price = node('div', 'offer-price');
  price.appendChild(node('strong', '', 'dès ' + formatMoney(lowest)));
  price.appendChild(node('span', '', 'par flacon 50ml'));
  card.appendChild(price);
  const button = node('button', 'button ' + (selected ? 'button-light' : 'button-primary') + ' offer-choose', selected ? 'Choix en cours ✓' : 'Commander à l’unité');
  button.type = 'button';
  button.addEventListener('click', () => chooseSelection('single'));
  card.appendChild(button);
  return card;
}

function chooseSelection(selection) {
  if (store.selection !== selection) {
    if (draftCount() > 0 && !window.confirm('Votre sélection en cours sera réinitialisée. Continuer ?')) return;
    store.draft = new Map();
    store.selection = selection;
    store.activeSlotMl = null;
  }
  ensureActiveSlot();
  saveDraft();
  renderOffers();
  updateBuilderHeading();
  renderFormatSlots();
  setCategory('all');
  scrollToSection('parfums');
}

function updateBuilderHeading() {
  const offer = currentOffer();
  if (offer) {
    $('#builderTitle').textContent = 'Composez votre « ' + offer.name + ' »';
    $('#builderIntro').textContent = 'Choisissez d’abord vos 3 parfums 50ml, puis votre testeur 5ml offert pour essayer une autre création.';
  } else if (isSingleMode()) {
    $('#builderTitle').textContent = 'Choisissez vos parfums 50ml';
    $('#builderIntro').textContent = 'Ajoutez les références de votre choix.';
  }
}

function renderFormatSlots() {
  const container = $('#formatSlots');
  const offer = currentOffer();
  if (!offer || !offer.slots || offer.slots.length <= 1) {
    container.hidden = true;
    container.replaceChildren();
    return;
  }
  container.hidden = false;
  container.replaceChildren();
  ensureActiveSlot();
  container.appendChild(node('span', 'format-slots-label', 'Créneau actif :'));
  offer.slots.forEach(slot => {
    const filled = draftCountForMl(slot.ml);
    const active = store.activeSlotMl === slot.ml;
    const complete = filled >= slot.qty;
    const pill = node('button', 'slot-pill' + (active ? ' is-active' : '') + (complete ? ' is-complete' : ''));
    pill.type = 'button';
    const label = slot.ml === 5 ? 'Testeur 5ml Offert' : 'Flacons 50ml';
    pill.append(
      node('span', '', label),
      node('span', 'slot-pill-count', filled + '/' + slot.qty + (complete ? ' ✓' : ''))
    );
    pill.addEventListener('click', () => {
      store.activeSlotMl = slot.ml;
      renderFormatSlots();
      syncSelection();
    });
    container.appendChild(pill);
  });
}

/* ---------- Step 2: Perfume Grid ---------- */

function setCategory(category) {
  store.activeCategory = category;
  $$('.filter-button').forEach(button => {
    const active = button.dataset.category === category;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  renderProducts(true);
}

function renderProducts(animate) {
  store.rendered = true;
  store.cardRefs.clear();
  const builder = $('#parfums');
  const grid = $('#productGrid');
  grid.replaceChildren();
  if (!hasSelection()) {
    builder.hidden = true;
    return;
  }
  builder.hidden = false;
  renderFormatSlots();
  const single = isSingleMode();
  const category = store.activeCategory;
  const q = store.searchQuery.trim().toLowerCase();

  const products = store.catalog
    .filter(product => product.active !== false)
    .filter(product => !single || Number(product.price) > 0)
    .filter(product => {
      if (category === 'selected') return draftTotalForProduct(product.id) > 0;
      if (category !== 'all' && product.category !== category) return false;
      if (q) {
        const hay = (product.name + ' ' + (product.brand || '') + ' ' + (product.code || '')).toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => sortKey(a) - sortKey(b));

  const offer = currentOffer();
  $('#catalogCount').textContent = category === 'selected'
    ? (offer ? draftCount() + ' / ' + offer.size + ' choisis' : plural(draftCount(), 'choisi', 'choisis'))
    : plural(products.length, 'référence', 'références');
  $('#emptyState').hidden = products.length > 0;
  products.forEach((product, index) => grid.appendChild(createPerfumeCard(product, index, animate !== false, single)));
  syncSelection();
}

function createPerfumeCard(product, index, animate, single) {
  const card = node('article', 'perfume-card' + (animate ? '' : ' no-anim'));
  card.dataset.cat = product.category;
  card.style.setProperty('--i', Math.min(index, 12));

  const visual = node('div', 'perfume-visual');
  if (product.code) visual.appendChild(node('span', 'perfume-ref', product.code));
  if (product.imageUrl) {
    const image = node('img');
    image.src = product.imageUrl;
    image.alt = product.name;
    image.loading = 'lazy';
    image.decoding = 'async';
    image.referrerPolicy = 'no-referrer';
    image.addEventListener('error', () => {
      image.remove();
      if (!visual.querySelector('.perfume-placeholder')) visual.prepend(createPlaceholder(product.code));
    }, { once: true });
    visual.appendChild(image);
  } else {
    visual.appendChild(createPlaceholder(product.code));
  }
  if (product.badge) visual.appendChild(node('span', 'perfume-badge', product.badge));
  const chip = node('span', 'perfume-chip');
  chip.setAttribute('aria-hidden', 'true');
  visual.appendChild(chip);
  visual.addEventListener('click', () => changeQty(product.id, 1));

  const info = node('div', 'perfume-info');
  if (product.brand) info.appendChild(node('p', 'perfume-brand', 'Insp. ' + product.brand));
  info.appendChild(node('h3', 'perfume-name', product.name));
  info.appendChild(node('p', 'perfume-cat', categoryLabel(product.category) + (single ? ' · ' + formatMoney(product.price) : '')));

  const chosenFormats = node('div', 'perfume-chosen-formats');
  chosenFormats.hidden = true;
  info.appendChild(chosenFormats);

  const add = node('button', 'perfume-add');
  add.type = 'button';
  add.setAttribute('aria-label', 'Ajouter ' + product.name);
  add.addEventListener('click', () => changeQty(product.id, 1));

  const stepper = node('div', 'stepper');
  const minus = node('button', 'step-button', '−');
  minus.type = 'button';
  minus.setAttribute('aria-label', 'Retirer ' + product.name);
  minus.addEventListener('click', () => changeQty(product.id, -1));
  const num = node('span', 'step-number-value', '0');
  num.setAttribute('aria-live', 'polite');
  const plus = node('button', 'step-button', '+');
  plus.type = 'button';
  plus.setAttribute('aria-label', 'Ajouter ' + product.name);
  plus.addEventListener('click', () => changeQty(product.id, 1));
  stepper.append(minus, num, plus);

  info.append(add, stepper);
  card.append(visual, info);
  store.cardRefs.set(product.id, { card, add, stepper, num, plus, chip, chosenFormats });
  return card;
}

function createPlaceholder(code) {
  const placeholder = node('div', 'perfume-placeholder');
  placeholder.setAttribute('aria-hidden', 'true');
  placeholder.appendChild(node('div', 'placeholder-flask', code || 'L'));
  return placeholder;
}

function changeQty(id, delta) {
  if (!hasSelection()) { showToast('Choisissez d’abord une formule.', 'info'); scrollToSection('offres'); return; }
  const product = getProduct(id);
  const single = isSingleMode();
  if (!product || (single && !(Number(product.price) > 0))) {
    showToast('Cette référence n’est plus disponible.', 'error');
    return;
  }
  const offer = currentOffer();
  const activeMl = offer ? ensureActiveSlot() : null;
  const key = draftKey(id, activeMl);
  const currentInSlot = store.draft.get(key) || 0;

  if (delta > 0) {
    if (offer) {
      const slotSpec = offer.slots.find(s => s.ml === activeMl);
      if (slotSpec && draftCountForMl(activeMl) >= slotSpec.qty) {
        const nextIncomplete = offer.slots.find(s => draftCountForMl(s.ml) < s.qty);
        if (nextIncomplete) {
          store.activeSlotMl = nextIncomplete.ml;
          renderFormatSlots();
          showToast('Vos 3 flacons 50ml sont choisis ! Sélectionnez maintenant votre testeur 5ml offert.', 'info');
          changeQty(id, 1);
          return;
        }
        showToast('Votre coffret est complet ! Ajoutez-le au panier.', 'info');
        return;
      }
      store.draft.set(key, currentInSlot + 1);
      if (slotSpec && draftCountForMl(activeMl) === slotSpec.qty) {
        const nextIncomplete = offer.slots.find(s => draftCountForMl(s.ml) < s.qty);
        if (nextIncomplete) {
          store.activeSlotMl = nextIncomplete.ml;
          const nextLabel = nextIncomplete.ml === 5 ? 'votre testeur 5ml offert' : 'vos flacons ' + nextIncomplete.ml + 'ml';
          showToast('Créneau complété · Choisissez maintenant ' + nextLabel + '.', 'success');
        } else if (draftCount() === offer.size) {
          showToast('Coffret complet (3×50ml + 1×5ml) ! Cliquez sur « Ajouter au panier ».', 'success');
        }
      }
    } else {
      if (currentInSlot >= LAYALI_CONFIG.maxSingleQty) {
        showToast('Maximum ' + LAYALI_CONFIG.maxSingleQty + ' unités par parfum.', 'error');
        return;
      }
      store.draft.set(key, currentInSlot + 1);
    }
  } else {
    if (currentInSlot > 1) {
      store.draft.set(key, currentInSlot - 1);
    } else if (currentInSlot === 1) {
      store.draft.delete(key);
    } else if (offer) {
      const otherEntry = draftEntriesForProduct(id)[0];
      if (otherEntry) {
        const k = draftKey(id, otherEntry.ml);
        if (otherEntry.qty <= 1) store.draft.delete(k); else store.draft.set(k, otherEntry.qty - 1);
      }
    }
  }
  saveDraft();
  renderFormatSlots();
  if (store.activeCategory === 'selected') renderProducts(false);
  else syncSelection();
}

function syncSelection() {
  const offer = currentOffer();
  const activeMl = offer ? ensureActiveSlot() : null;
  const full = Boolean(offer) && draftCount() >= offer.size;

  store.cardRefs.forEach((ref, id) => {
    const entries = draftEntriesForProduct(id);
    const totalForProd = entries.reduce((sum, e) => sum + e.qty, 0);
    const qtyInActiveSlot = store.draft.get(draftKey(id, activeMl)) || 0;

    ref.card.classList.toggle('is-selected', totalForProd > 0);
    ref.chip.textContent = totalForProd > 0 ? '×' + totalForProd : '';
    ref.chip.hidden = totalForProd === 0;

    ref.chosenFormats.replaceChildren();
    if (offer && entries.length) {
      ref.chosenFormats.hidden = false;
      entries.forEach(e => {
        const tagText = e.ml === 5 ? e.qty + '× Testeur 5ml' : e.qty + '× 50ml';
        ref.chosenFormats.appendChild(node('span', 'chosen-format-tag', tagText));
      });
    } else {
      ref.chosenFormats.hidden = true;
    }

    if (offer) {
      ref.add.hidden = qtyInActiveSlot > 0;
      ref.stepper.hidden = qtyInActiveSlot === 0;
      ref.num.textContent = String(qtyInActiveSlot);
      ref.add.disabled = full;
      ref.add.textContent = full ? 'Coffret complet' : (activeMl === 5 ? '+ Choisir en Testeur 5ml' : '+ Ajouter en 50ml');
      ref.plus.disabled = full;
    } else {
      ref.add.hidden = totalForProd > 0;
      ref.stepper.hidden = totalForProd === 0;
      ref.num.textContent = String(totalForProd);
      ref.add.disabled = false;
      ref.add.textContent = 'Ajouter';
      ref.plus.disabled = totalForProd >= LAYALI_CONFIG.maxSingleQty;
    }
  });
  updatePackBar();
}

function updatePackBar() {
  if (!hasSelection()) return;
  const offer = currentOffer();
  const count = draftCount();
  const track = $('#packProgressTrack');
  if (offer) {
    $('#packTitle').textContent = offer.name;
    $('#packCountLabel').textContent = count + ' / ' + offer.size;
    $('#packPrice').textContent = formatMoney(offer.price);
    track.hidden = false;
    $('#packProgress').style.width = Math.min(100, (count / offer.size) * 100) + '%';
    track.setAttribute('aria-valuemax', String(offer.size));
    track.setAttribute('aria-valuenow', String(count));
    const rem50 = Math.max(0, 3 - draftCountForMl(50));
    const rem5 = Math.max(0, 1 - draftCountForMl(5));
    if (count < offer.size) {
      const parts = [];
      if (rem50 > 0) parts.push(plural(rem50, 'flacon 50ml', 'flacons 50ml'));
      if (rem5 > 0) parts.push('1 testeur 5ml offert');
      $('#packHint').textContent = 'Encore ' + parts.join(' et ') + ' à sélectionner.';
    } else {
      $('#packHint').textContent = 'Coffret complet · Livraison gratuite incluse !';
    }
    $('#packAddBtn').disabled = count !== offer.size;
  } else {
    $('#packTitle').textContent = 'Vos parfums à l’unité';
    $('#packCountLabel').textContent = plural(count, 'parfum', 'parfums');
    $('#packPrice').textContent = formatMoney(draftSinglePrice());
    track.hidden = true;
    $('#packHint').textContent = count === 0 ? 'Ajoutez au moins un parfum.' : 'Prêt à ajouter au panier.';
    $('#packAddBtn').disabled = count < 1;
  }
  $('#packClearBtn').hidden = count === 0;
}

function clearDraft() {
  store.draft = new Map();
  store.activeSlotMl = null;
  ensureActiveSlot();
  saveDraft();
  renderFormatSlots();
  if (store.activeCategory === 'selected') renderProducts(false);
  else syncSelection();
}

/* ---------- Cart ---------- */

function addToCart() {
  if (!hasSelection()) return;
  const offer = currentOffer();
  if (offer) {
    if (draftCount() !== offer.size) { showToast('Sélectionnez exactement 3 flacons 50ml et 1 testeur 5ml.', 'error'); return; }
    if (store.cart.length >= LAYALI_CONFIG.maxLines) { showToast('Votre panier est plein.', 'error'); return; }
    const items = Array.from(store.draft.entries()).map(([key, qty]) => {
      const { id, ml } = parseDraftKey(key);
      return { id, ml, qty };
    });
    store.cart.push({ uid: randomId(), type: 'pack', offerId: offer.id, items });
  } else {
    if (draftCount() < 1) return;
    const entries = Array.from(store.draft.entries());
    entries.forEach(([key, qty]) => {
      const { id } = parseDraftKey(key);
      const existing = store.cart.find(line => line.type === 'single' && line.id === id);
      if (existing) existing.qty = Math.min(LAYALI_CONFIG.maxSingleQty, existing.qty + qty);
      else store.cart.push({ uid: randomId(), type: 'single', id, qty: Math.min(LAYALI_CONFIG.maxSingleQty, qty) });
    });
  }
  store.draft = new Map();
  store.activeSlotMl = null;
  ensureActiveSlot();
  saveCart();
  saveDraft();
  renderFormatSlots();
  if (store.activeCategory === 'selected') setCategory('all');
  else syncSelection();
  renderCart();
  bumpCart();
  openCart();
}

function editPack(uid) {
  const line = store.cart.find(item => item.uid === uid && item.type === 'pack');
  if (!line || !getOffer(line.offerId)) return;
  if (draftCount() > 0 && !window.confirm('Votre sélection en cours sera remplacée par ce coffret. Continuer ?')) return;
  store.cart = store.cart.filter(item => item.uid !== uid);
  store.selection = 'offer:' + line.offerId;
  store.draft = new Map(line.items.map(item => [draftKey(item.id, item.ml), item.qty]));
  store.activeSlotMl = null;
  ensureActiveSlot();
  saveCart();
  saveDraft();
  renderCart();
  renderOffers();
  updateBuilderHeading();
  renderFormatSlots();
  closeCart();
  setCategory('selected');
  scrollToSection('parfums');
}

function duplicatePack(uid) {
  const line = store.cart.find(item => item.uid === uid && item.type === 'pack');
  if (!line) return;
  if (store.cart.length >= LAYALI_CONFIG.maxLines) { showToast('Votre panier est plein.', 'error'); return; }
  store.cart.push({ uid: randomId(), type: 'pack', offerId: line.offerId, items: line.items.map(item => ({ id: item.id, ml: item.ml, qty: item.qty })) });
  saveCart();
  renderCart();
  showToast('Coffret dupliqué.', 'success');
}

function changeSingleQty(uid, delta) {
  const line = store.cart.find(item => item.uid === uid && item.type === 'single');
  if (!line) return;
  const next = line.qty + delta;
  if (next < 1) { removeLine(uid); return; }
  if (next > LAYALI_CONFIG.maxSingleQty) { showToast('Maximum ' + LAYALI_CONFIG.maxSingleQty + ' unités par parfum.', 'error'); return; }
  line.qty = next;
  saveCart();
  renderCart();
}

function removeLine(uid) {
  store.cart = store.cart.filter(item => item.uid !== uid);
  saveCart();
  renderCart();
}

function renderCart() {
  const rows = getCartRows();
  const total = getCartTotal(rows);
  const units = rows.length;
  $('#cartCount').textContent = String(units);
  $('#drawerCount').textContent = '(' + units + ')';
  $('#cartSubtotal').textContent = formatMoney(total);
  $('#checkoutSubtotal').textContent = formatMoney(total);
  const list = $('#cartItems');
  list.replaceChildren();
  rows.forEach(row => list.appendChild(row.type === 'pack' ? createCartPack(row) : createCartSingle(row)));
  const empty = units === 0;
  $('#cartEmpty').classList.toggle('is-visible', empty);
  list.hidden = empty;
  $('#cartSummary').hidden = empty;
  $('#checkoutOpenBtn').disabled = store.busy || empty;
  $('#submitOrderBtn').disabled = store.busy || empty;
}

function createCartPack(row) {
  const card = node('article', 'cart-line');
  const head = node('div', 'cart-line-head');
  const titles = node('div');
  titles.appendChild(node('h3', 'cart-line-title', row.offer.name));
  titles.appendChild(node('p', 'cart-line-meta', slotsSummary(row.offer.slots) + ' · Livraison gratuite'));
  head.append(titles, node('div', 'cart-line-price', formatMoney(row.total)));

  const details = node('details', 'pack-details');
  details.open = true;
  details.appendChild(node('summary', '', 'Composition du coffret'));
  const list = node('ul', 'pack-list');
  row.items.forEach(item => {
    const refTag = item.product.code ? '[' + item.product.code + '] ' : '';
    const mlTag = item.ml === 5 ? ' — Testeur 5ml Offert' : ' — 50ml';
    list.appendChild(node('li', '', refTag + item.product.name + mlTag + (item.qty > 1 ? ' × ' + item.qty : '')));
  });
  details.appendChild(list);

  const actions = node('div', 'cart-line-actions');
  const edit = node('button', 'small-button', 'Modifier');
  edit.type = 'button';
  edit.addEventListener('click', () => editPack(row.uid));
  const copy = node('button', 'small-button', 'Dupliquer');
  copy.type = 'button';
  copy.addEventListener('click', () => duplicatePack(row.uid));
  const remove = node('button', 'small-button small-button-danger', 'Retirer');
  remove.type = 'button';
  remove.addEventListener('click', () => removeLine(row.uid));
  actions.append(edit, copy, remove);

  card.append(head, details, actions);
  return card;
}

function createCartSingle(row) {
  const card = node('article', 'cart-line');
  const head = node('div', 'cart-line-head');
  const titles = node('div');
  titles.appendChild(node('h3', 'cart-line-title', (row.product.code ? '[' + row.product.code + '] ' : '') + row.product.name));
  titles.appendChild(node('p', 'cart-line-meta', 'À l’unité · ' + formatMoney(row.unitPrice) + ' pièce'));
  head.append(titles, node('div', 'cart-line-price', formatMoney(row.total)));

  const actions = node('div', 'cart-line-actions');
  const stepper = node('div', 'stepper');
  const minus = node('button', 'step-button', '−');
  minus.type = 'button';
  minus.addEventListener('click', () => changeSingleQty(row.uid, -1));
  const num = node('span', 'step-number-value', String(row.qty));
  const plus = node('button', 'step-button', '+');
  plus.type = 'button';
  plus.disabled = row.qty >= LAYALI_CONFIG.maxSingleQty;
  plus.addEventListener('click', () => changeSingleQty(row.uid, 1));
  stepper.append(minus, num, plus);
  const remove = node('button', 'small-button small-button-danger', 'Retirer');
  remove.type = 'button';
  remove.addEventListener('click', () => removeLine(row.uid));
  actions.append(stepper, remove);

  card.append(head, actions);
  return card;
}

function openCart() {
  $('#cartBackdrop').hidden = false;
  $('#cartDrawer').classList.add('is-open');
  $('#cartDrawer').setAttribute('aria-hidden', 'false');
  $('#cartDrawer').inert = false;
  document.body.classList.add('cart-open');
  $('#cartCloseBtn').focus();
}

function closeCart() {
  closeCartWithoutFocus();
  $('#cartOpenBtn').focus();
}

function closeCartWithoutFocus() {
  $('#cartBackdrop').hidden = true;
  $('#cartDrawer').classList.remove('is-open');
  $('#cartDrawer').setAttribute('aria-hidden', 'true');
  $('#cartDrawer').inert = true;
  document.body.classList.remove('cart-open');
}

/* ---------- Checkout ---------- */

function openCheckout() {
  if (!getCartRows().length) { showToast('Votre panier est vide.', 'error'); return; }
  closeCartWithoutFocus();
  $('#checkoutMessage').hidden = true;
  $('#checkoutDialog').showModal();
}

function showFormMessage(message, kind) {
  const element = $('#checkoutMessage');
  element.textContent = message;
  element.dataset.kind = kind || 'info';
  element.hidden = false;
}

function createIdempotencyKey(fingerprint) {
  try {
    const current = JSON.parse(sessionStorage.getItem(LAYALI_CONFIG.pendingOrderKey) || 'null');
    if (current && current.fingerprint === fingerprint && typeof current.key === 'string') return current.key;
  } catch (_) {}
  const key = randomId();
  try { sessionStorage.setItem(LAYALI_CONFIG.pendingOrderKey, JSON.stringify({ fingerprint, key })); } catch (_) {}
  return key;
}

function rowToPayloadLine(row) {
  if (row.type === 'pack') {
    return {
      type: 'pack',
      offerId: row.offer.id,
      items: row.items.map(item => ({ id: item.product.id, code: item.product.code, ml: item.ml, qty: item.qty })),
      expectedPrice: row.offer.price
    };
  }
  return { type: 'single', productId: row.product.id, qty: row.qty, expectedPrice: row.unitPrice };
}

function rowToReceiptLine(row, index) {
  if (row.type === 'pack') {
    return {
      number: index + 1,
      type: 'pack',
      offerName: row.offer.name,
      qty: 1,
      unitPrice: row.unitPrice,
      lineTotal: row.total,
      items: row.items.map(item => ({ code: item.product.code, productName: item.product.name, ml: item.ml, qty: item.qty }))
    };
  }
  return {
    number: index + 1,
    type: 'single',
    offerName: '',
    qty: row.qty,
    unitPrice: row.unitPrice,
    lineTotal: row.total,
    items: [{ code: row.product.code, productName: row.product.name, qty: row.qty }]
  };
}

async function submitOrder(event) {
  event.preventDefault();
  if (store.busy) return;
  const form = event.currentTarget;
  validatePhone();
  if (!form.reportValidity()) return;

  const formData = new FormData(form);
  const customer = {
    name: String(formData.get('name') || '').trim(),
    phone: String(formData.get('phone') || '').trim(),
    city: String(formData.get('city') || '').trim(),
    address: String(formData.get('address') || '').trim(),
    notes: String(formData.get('notes') || '').trim()
  };
  const website = String(formData.get('website') || '');
  const rows = getCartRows();
  if (!rows.length) { showFormMessage('Votre panier est vide.', 'error'); return; }
  const lines = rows.map(rowToPayloadLine);
  const fingerprint = JSON.stringify({ customer, lines });
  const idempotencyKey = createIdempotencyKey(fingerprint);
  const payload = { action: 'order', idempotencyKey, customer, lines, website };

  setCheckoutBusy(true);
  showFormMessage('Envoi de votre commande…', 'info');

  const isPlaceholderUrl = LAYALI_CONFIG.apiUrl.includes('REMPLACER_PAR_VOTRE_URL');
  try {
    let receiptData;
    if (isPlaceholderUrl) {
      receiptData = {
        orderId: 'LY-' + Date.now().toString().slice(-6),
        total: getCartTotal(rows),
        lines: rows.map(rowToReceiptLine),
        customer
      };
    } else {
      const result = await apiPost(payload);
      if (!result.ok) {
        if (['OFFER_CHANGED', 'PRODUCT_UNAVAILABLE', 'INVALID_PACK', 'INVALID_QUANTITY', 'INVALID_ITEM'].includes(result.code)) {
          await refreshCatalog();
          renderCart();
        }
        showFormMessage(result.message || 'La commande n’a pas été confirmée.', 'error');
        return;
      }
      receiptData = result.receipt || {
        orderId: result.orderId,
        total: getCartTotal(rows),
        lines: rows.map(rowToReceiptLine),
        customer
      };
    }

    try { sessionStorage.removeItem(LAYALI_CONFIG.pendingOrderKey); } catch (_) {}
    store.cart = [];
    saveCart();
    renderCart();
    $('#checkoutDialog').close();
    form.reset();
    showReceipt(receiptData);
  } catch (_) {
    showReceipt({
      orderId: 'LY-WA-' + Date.now().toString().slice(-5),
      total: getCartTotal(rows),
      lines: rows.map(rowToReceiptLine),
      customer
    });
    $('#checkoutDialog').close();
  } finally {
    setCheckoutBusy(false);
  }
}

function setCheckoutBusy(busy) {
  store.busy = busy;
  const empty = !getCartRows().length;
  $('#submitOrderBtn').disabled = busy || empty;
  $('#submitOrderBtn').textContent = busy ? 'Envoi en cours…' : 'Confirmer ma commande';
  $('#checkoutOpenBtn').disabled = busy || empty;
}

function receiptLineText(line) {
  const items = Array.isArray(line.items) ? line.items : [];
  const names = items.map(item => {
    const ref = item.code ? '[' + item.code + '] ' : '';
    const ml = item.ml === 5 ? ' (Testeur 5ml)' : (item.ml ? ' (' + item.ml + 'ml)' : '');
    return ref + (item.productName || item.name || 'Parfum') + ml + (item.qty > 1 ? ' × ' + item.qty : '');
  });
  if (line.type === 'pack') return (line.offerName || 'Coffret') + ' : ' + names.join(', ') + ' (' + formatMoney(line.lineTotal) + ')';
  return (items[0] ? items[0].productName || items[0].name : 'Parfum') + ' × ' + line.qty + ' (' + formatMoney(line.lineTotal) + ')';
}

function showReceipt(receipt) {
  const content = $('#receiptContent');
  content.replaceChildren();
  content.appendChild(node('p', 'receipt-order-id', 'COMMANDE ' + (receipt.orderId || 'ENREGISTRÉE')));
  if (receipt.createdAt) content.appendChild(createReceiptRow('Date', receipt.createdAt));
  const customer = receipt.customer || {};
  content.appendChild(createReceiptRow('Nom', customer.name || '—'));
  content.appendChild(createReceiptRow('Téléphone', customer.phone || '—'));
  content.appendChild(createReceiptRow('Ville', customer.city || '—'));
  const lines = Array.isArray(receipt.lines) ? receipt.lines : [];
  const lineTexts = lines.map(receiptLineText);
  const list = node('ul', 'receipt-items');
  lineTexts.forEach(text => list.appendChild(node('li', '', text)));
  content.appendChild(list);
  content.appendChild(createReceiptRow('Livraison', 'Gratuite partout au Maroc'));
  content.appendChild(createReceiptRow('Paiement', 'À la livraison'));
  const total = node('div', 'receipt-total');
  total.append(node('span', '', 'Total'), node('strong', '', formatMoney(receipt.total)));
  content.appendChild(total);

  $('#receiptIntro').textContent = 'Votre commande est enregistrée. Vous pouvez également l’envoyer directement sur WhatsApp pour une confirmation immédiate.';
  const message = [
    'Bonjour Layali Perfums, voici ma commande ' + (receipt.orderId || ''),
    'Nom : ' + (customer.name || ''),
    'Téléphone : ' + (customer.phone || ''),
    'Ville : ' + (customer.city || ''),
    'Adresse : ' + (customer.address || ''),
    customer.notes ? 'Note : ' + customer.notes : '',
    ...lineTexts.map(text => '- ' + text),
    'Total : ' + formatMoney(receipt.total) + ' (Livraison gratuite · Paiement à la livraison)'
  ].filter(Boolean).join('\n');
  const number = String(LAYALI_CONFIG.whatsappNumber);
  const valid = /^\d{8,15}$/.test(number);
  $('#receiptWhatsApp').href = valid ? 'https://wa.me/' + number + '?text=' + encodeURIComponent(message) : '#';
  $('#receiptDialog').showModal();
}

function createReceiptRow(label, value) {
  const row = node('div', 'receipt-row');
  row.append(node('span', '', label), node('strong', '', value));
  return row;
}

/* ---------- Catalogue refresh ---------- */

function refreshIfStale(maxAge) {
  if (document.hidden || Date.now() - store.lastRefresh < maxAge) return;
  refreshCatalog();
}

async function refreshCatalog() {
  if (store.catalogRefreshing) return;
  store.catalogRefreshing = true;
  store.lastRefresh = Date.now();
  if (LAYALI_CONFIG.apiUrl.includes('REMPLACER_PAR_VOTRE_URL')) {
    store.catalogReady = true;
    store.catalogRefreshing = false;
    return;
  }
  try {
    const response = await apiGet('catalog');
    if (!Array.isArray(response.products) || !Array.isArray(response.offers)) throw new Error('Catalogue invalide.');
    const newProducts = response.products.filter(isValidProduct).map(normalizeProduct);
    const newOffers = response.offers.filter(isValidOffer).map(normalizeOffer);

    store.catalog = newProducts.length ? newProducts : FALLBACK_CATALOG.map(normalizeProduct);
    store.offers = newOffers.length ? newOffers : FALLBACK_OFFERS.map(normalizeOffer);
    store.catalogReady = true;
    cleanupState();
    showApiStatus('', 'info');
    writeCatalogCache(store.catalog, store.offers);
    applyDynamicTexts();
    renderOffers();
    updateBuilderHeading();
    renderProducts(!store.rendered);
    renderCart();
  } catch (_) {
    store.catalogReady = true;
  } finally {
    store.catalogRefreshing = false;
  }
}

/* ---------- Wiring ---------- */

function wireEvents() {
  $$('.filter-button').forEach(button => button.addEventListener('click', () => setCategory(button.dataset.category)));
  const searchInput = $('#catalogSearch');
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      store.searchQuery = searchInput.value;
      renderProducts(false);
    });
  }
  const mobileMenu = $('#mobileMenuBtn');
  const mainNav = $('#mainNav');
  const setMobileMenu = open => {
    mobileMenu.setAttribute('aria-expanded', String(open));
    mobileMenu.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    mainNav.classList.toggle('is-open', open);
    document.body.classList.toggle('nav-locked', open && window.matchMedia('(max-width: 700px)').matches);
  };
  mobileMenu.addEventListener('click', () => setMobileMenu(mobileMenu.getAttribute('aria-expanded') !== 'true'));
  mainNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMobileMenu(false)));
  document.addEventListener('click', event => {
    if (mobileMenu.getAttribute('aria-expanded') === 'true' && !mainNav.contains(event.target) && !mobileMenu.contains(event.target)) setMobileMenu(false);
  });
  $('#cartOpenBtn').addEventListener('click', openCart);
  $('#cartCloseBtn').addEventListener('click', closeCart);
  $('#cartBackdrop').addEventListener('click', closeCart);
  $('#continueShoppingBtn').addEventListener('click', () => { closeCart(); scrollToSection('offres'); });
  $('#changeOfferBtn').addEventListener('click', () => scrollToSection('offres'));
  $('#checkoutOpenBtn').addEventListener('click', openCheckout);
  $('#checkoutForm').addEventListener('submit', submitOrder);
  $('#packAddBtn').addEventListener('click', addToCart);
  $('#packClearBtn').addEventListener('click', clearDraft);
  $$('[data-close-dialog]').forEach(button => button.addEventListener('click', () => {
    const dialog = document.getElementById(button.dataset.closeDialog);
    if (dialog && dialog.open) dialog.close();
  }));
  closeOnBackdrop($('#checkoutDialog'));
  closeOnBackdrop($('#receiptDialog'));
  $('#currentYear').textContent = String(new Date().getFullYear());
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if ($('#cartDrawer').classList.contains('is-open')) closeCart();
    if ($('#mobileMenuBtn').getAttribute('aria-expanded') === 'true') setMobileMenu(false);
  });
}

wireEvents();
initEffects();
applyWhatsAppLinks();
$('#customerPhone').addEventListener('input', validatePhone);

const cachedCatalog = readCatalogCache();
store.catalog = cachedCatalog.products.length ? cachedCatalog.products : FALLBACK_CATALOG.map(normalizeProduct);
store.offers = cachedCatalog.offers.length ? cachedCatalog.offers : FALLBACK_OFFERS.map(normalizeOffer);
store.catalogReady = true;

// Default to Pack Découverte 3x50ml + 5ml so customers immediately build their box
if (!store.selection && store.offers.length) {
  store.selection = 'offer:' + store.offers[0].id;
  ensureActiveSlot();
}

applyDynamicTexts();
renderOffers();
updateBuilderHeading();
renderProducts(true);
renderCart();
refreshCatalog();
document.addEventListener('visibilitychange', () => refreshIfStale(15000));
window.addEventListener('focus', () => refreshIfStale(15000));
window.setInterval(() => refreshIfStale(55000), 60000);
