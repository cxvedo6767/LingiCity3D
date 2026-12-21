var G = [
  "პირდაპირ წადი, მერე მარცხნივ",
  "მარჯვნივ მოუხვიე და გაჩერდი",
  "უკან დაბრუნდი"
];

var D = {
  en: {
    v: "en-US",
    m: [
      [
        [
          "Welcome! What would you like to drink?",
          ["I would like a coffee, please.", "I am going to the museum.", "How much is the book?"],
          ["coffee", "drink", "like"]
        ],
        [
          "Anything to eat?",
          ["Yes, a sandwich, please.", "The bus is red.", "The museum is green."],
          ["sandwich", "eat", "yes"]
        ]
      ],
      [
        [
          "Hello! Can I help you?",
          ["Excuse me, where is the museum?", "I like green water.", "Two coffees, please."],
          ["where", "museum", "excuse"]
        ],
        [
          "Go straight, then turn left.",
          null,
          ["straight", "left", "turn"]
        ]
      ],
      [
        [
          "Welcome to the museum! This painting is 300 years old.",
          ["It is beautiful!", "I want a sandwich.", "Turn left."],
          ["beautiful", "nice", "great"]
        ],
        [
          "Do you like art?",
          ["Yes, I like it very much.", "No, the café is a train.", "Two euros, left."],
          ["art", "like", "very much", "yes"]
        ]
      ],
      [
        [
          "Hello! What are you looking for?",
          ["I am looking for a book.", "Turn right at the café.", "It is 300 years old."],
          ["book", "looking", "read"]
        ],
        [
          "Here it is.",
          ["How much is it?", "Where is the bus?", "Where is the library?"],
          ["how much", "price", "cost"]
        ]
      ],
      [
        [
          "Bonjour! Fresh croissants and cakes are ready. What do you want?",
          ["I would like a croissant, please.", "The fountain is blue.", "Where is the train?"],
          ["croissant", "cake", "want", "like"]
        ],
        [
          "Would you like tea or juice?",
          ["A cup of tea, please.", "My book is flying.", "Turn back now."],
          ["tea", "juice", "cup"]
        ]
      ],
      [
        [
          "Good morning! Welcome to LingvoCity School. What subject do you study?",
          ["I study languages every day.", "The park is a shoe.", "Two sandwiches, please."],
          ["study", "languages", "school"]
        ],
        [
          "Are you ready to practice with classmates?",
          ["Yes, learning together is fun!", "No, the blackboard is a bus.", "Turn right into soup."],
          ["learning", "together", "fun", "yes"]
        ]
      ],
      [
        [
          "Great view over the city! Are you ready for the grand finale?",
          ["Yes, let's celebrate!", "I want a red bus.", "Where is the shoe?"],
          ["celebrate", "yes", "ready", "finale"]
        ],
        [
          "Have a wonderful day in LingvoCity!",
          ["Thank you, see you soon!", "The cake is a bicycle.", "Go to sleep."],
          ["thank", "see you", "wonderful"]
        ]
      ]
    ]
  },
  de: {
    v: "de-DE",
    m: [
      [
        [
          "Willkommen! Was möchten Sie trinken?",
          ["Ich möchte einen Kaffee, bitte.", "Ich gehe ins Museum.", "Wie viel kostet das Buch?"],
          ["kaffee", "möchte", "trinken"]
        ],
        [
          "Möchten Sie auch etwas essen?",
          ["Ja, ein Sandwich, bitte.", "Der Bus ist rot.", "Das Museum ist grün."],
          ["sandwich", "essen", "ja"]
        ]
      ],
      [
        [
          "Hallo! Kann ich Ihnen helfen?",
          ["Entschuldigung, wo ist das Museum?", "Ich mag grünes Wasser.", "Zwei Kaffee, bitte."],
          ["wo", "museum", "entschuldigung"]
        ],
        [
          "Gehen Sie geradeaus, dann links.",
          null,
          ["geradeaus", "links", "gehen"]
        ]
      ],
      [
        [
          "Willkommen im Museum! Dieses Bild ist 300 Jahre alt.",
          ["Das ist wunderschön!", "Ich möchte ein Sandwich.", "Gehen Sie links."],
          ["wunderschön", "schön", "toll"]
        ],
        [
          "Mögen Sie Kunst?",
          ["Ja, sehr gern.", "Nein, das Café ist ein Zug.", "Zwei Euro, links."],
          ["kunst", "gern", "ja"]
        ]
      ],
      [
        [
          "Guten Tag! Was suchen Sie?",
          ["Ich suche ein Buch.", "Biegen Sie rechts ab.", "Es ist 300 Jahre alt."],
          ["buch", "suche", "lesen"]
        ],
        [
          "Bitte sehr, hier ist es.",
          ["Wie viel kostet es?", "Wo ist der Bus?", "Wo ist die Bibliothek?"],
          ["wie viel", "kostet", "preis"]
        ]
      ],
      [
        [
          "Willkommen in der Bäckerei! Was darf es sein?",
          ["Ich nehme ein Croissant, bitte.", "Der Brunnen ist blau.", "Wo ist der Zug?"],
          ["croissant", "nehme", "bäckerei"]
        ],
        [
          "Möchten Sie Tee oder Saft?",
          ["Einen Tee, bitte.", "Mein Buch fliegt.", "Geh zurück."],
          ["tee", "saft", "bitte"]
        ]
      ],
      [
        [
          "Guten Morgen! Willkommen in der Schule. Was lernst du?",
          ["Ich lerne jeden Tag Sprachen.", "Der Park ist ein Schuh.", "Zwei Sandwiches, bitte."],
          ["lerne", "sprachen", "schule"]
        ],
        [
          "Lernst du gern mit anderen?",
          ["Ja, zusammen lernen macht Spaß!", "Nein, die Tafel ist ein Bus.", "Biege in Suppe ab."],
          ["zusammen", "lernen", "spaß", "ja"]
        ]
      ],
      [
        [
          "Tolle Aussicht über die Stadt! Bereit für das Finale?",
          ["Ja, feiern wir!", "Ich will einen roten Bus.", "Wo ist der Schuh?"],
          ["feiern", "ja", "finale", "stadt"]
        ],
        [
          "Einen schönen Tag in LingvoCity!",
          ["Vielen Dank, bis bald!", "Der Kuchen ist ein Fahrrad.", "Schlaf gut."],
          ["danke", "bis bald", "schönen"]
        ]
      ]
    ]
  },
  fr: {
    v: "fr-FR",
    m: [
      [
        [
          "Bienvenue ! Que désirez-vous boire ?",
          ["Je voudrais un café, s'il vous plaît.", "Je vais au musée.", "Combien coûte le livre ?"],
          ["café", "voudrais", "boire"]
        ],
        [
          "Et pour manger ?",
          ["Oui, un sandwich, s'il vous plaît.", "Le bus est rouge.", "Le musée est vert."],
          ["sandwich", "manger", "oui"]
        ]
      ],
      [
        [
          "Bonjour ! Je peux vous aider ?",
          ["Excusez-moi, où est le musée ?", "J'aime l'eau verte.", "Deux cafés, s'il vous plaît."],
          ["où", "musée", "excusez"]
        ],
        [
          "Allez tout droit, puis tournez à gauche.",
          null,
          ["droit", "gauche", "allez"]
        ]
      ],
      [
        [
          "Bienvenue au musée ! Ce tableau a 300 ans.",
          ["C'est magnifique !", "Je veux un sandwich.", "Tournez à gauche."],
          ["magnifique", "beau", "super"]
        ],
        [
          "Vous aimez l'art ?",
          ["Oui, beaucoup.", "Non, le café est un train.", "Deux euros, à gauche."],
          ["art", "beaucoup", "oui"]
        ]
      ],
      [
        [
          "Bonjour ! Vous cherchez quelque chose ?",
          ["Je cherche un livre.", "Tournez à droite.", "Il a 300 ans."],
          ["livre", "cherche", "lire"]
        ],
        [
          "Voilà, c'est ici.",
          ["Combien ça coûte ?", "Où est le bus ?", "Où est la bibliothèque ?"],
          ["coûte", "combien", "prix"]
        ]
      ],
      [
        [
          "Bonjour ! Nos viennoiseries sont chaudes. Que voulez-vous ?",
          ["Je voudrais un croissant, s'il vous plaît.", "La fontaine est bleue.", "Où est le train ?"],
          ["croissant", "voudrais", "viennoiserie"]
        ],
        [
          "Vous prenez du thé ou du jus ?",
          ["Un thé, s'il vous plaît.", "Mon livre vole.", "Reviens en arrière."],
          ["thé", "jus", "plaît"]
        ]
      ],
      [
        [
          "Bonjour ! Bienvenue à l'école. Qu'étudies-tu ?",
          ["J'étudie les langues tous les jours.", "Le parc est une chaussure.", "Deux sandwichs, s'il vous plaît."],
          ["étudie", "langues", "école"]
        ],
        [
          "Tu aimes apprendre avec les autres ?",
          ["Oui, apprendre ensemble est super !", "Non, le tableau est un bus.", "Tourne dans la soupe."],
          ["apprendre", "ensemble", "super", "oui"]
        ]
      ],
      [
        [
          "Belle vue sur la ville ! Prêt pour la fête finale ?",
          ["Oui, célébrons !", "Je veux un bus rouge.", "Où est la chaussure ?"],
          ["célébrons", "oui", "fête", "ville"]
        ],
        [
          "Bonne journée à LingvoCity !",
          ["Merci, à bientôt !", "Le gâteau est un vélo.", "Bonne nuit."],
          ["merci", "bientôt", "journée"]
        ]
      ]
    ]
  }
};

var P = [
  {
    ic: "☕",
    n: "კაფე",
    who: "მიმტანს კაფესთან",
    t: "კაფეში შეკვეთა",
    x: -28,
    z: -24,
    a: [
      "მიმტანმა სასმელი შემოგთავაზა. შეუკვეთე ყავა.",
      "საჭმელზე გეკითხება. შეუკვეთე სენდვიჩი."
    ],
    h: [
      "მინიშნება: აირჩიე ან თქვი ფრაზა, რომელიც ყავის შეკვეთას ნიშნავს.",
      "მინიშნება: ეძებე ფრაზა სენდვიჩის შეკვეთით."
    ]
  },
  {
    ic: "🧭",
    n: "გზა",
    who: "გამვლელს ქუჩაზე",
    t: "გზის პოვნა",
    x: 11,
    z: 9,
    a: [
      "გამვლელს ჰკითხე, სად არის მუზეუმი.",
      "გამვლელმა გზა აგიხსნა. რას ნიშნავს მისი სიტყვები?"
    ],
    h: [
      "მინიშნება: იკითხე, სად არის მუზეუმი.",
      "მინიშნება: ყურადღება მიაქციე მიმართულებას — პირდაპირ და მარცხნივ."
    ]
  },
  {
    ic: "🏛",
    n: "მუზეუმი",
    who: "გიდს მუზეუმთან",
    t: "მუზეუმის მისია",
    x: 32,
    z: -24,
    a: [
      "გიდმა 300-წლიანი ნახატი გაჩვენა. გამოხატე დადებითი შთაბეჭდილება.",
      "გიდი გეკითხება, გიყვარს თუ არა ხელოვნება. უპასუხე."
    ],
    h: [
      "მინიშნება: გამოხატე აღფრთოვანება ნახატზე.",
      "მინიშნება: დაადასტურე, რომ ხელოვნება მოგწონს."
    ]
  },
  {
    ic: "📚",
    n: "წიგნები",
    who: "გამყიდველს წიგნების მაღაზიასთან",
    t: "წიგნის პოვნა და ფასი",
    x: -28,
    z: 26,
    a: [
      "გამყიდველს უთხარი, რომ წიგნს ეძებ.",
      "წიგნი გამოჩნდა. ჰკითხე, რა ღირს."
    ],
    h: [
      "მინიშნება: თქვი, რომ წიგნს ეძებ.",
      "მინიშნება: ჰკითხე ფასი."
    ]
  },
  {
    ic: "🥐",
    n: "საცხობი",
    who: "მცხობელს საცხობთან",
    t: "საცხობის შეკვეთა",
    x: 34,
    z: 28,
    a: [
      "შეუკვეთე კრუასანი სასიამოვნო ტონით.",
      "ახლა სასმელი აირჩიე — ჩაი ან წვენი."
    ],
    h: [
      "მინიშნება: მოძებნე ან თქვი სიტყვა „croissant“.",
      "მინიშნება: აირჩიე სასმლის შეკვეთის ფრაზა."
    ]
  },
  {
    ic: "🏫",
    n: "სკოლა",
    who: "მასწავლებელს სკოლასთან",
    t: "სკოლის მისია",
    x: 56,
    z: -24,
    a: [
      "მასწავლებელს უთხარი, რას სწავლობ ყოველდღე.",
      "უპასუხე, მოგწონს თუ არა სწავლა სხვებთან ერთად."
    ],
    h: [
      "მინიშნება: აირჩიე ფრაზა, სადაც ენების შესწავლაზეა საუბარი.",
      "მინიშნება: დადებითად უპასუხე ერთად სწავლაზე."
    ]
  },
  {
    ic: "🗼",
    n: "პანორამა",
    who: "მეგზურს სკვერის კოშკთან",
    t: "ფინალისთვის მზადება",
    x: -48,
    z: -48,
    a: [
      "მეგზური ზეიმისთვის გემზადება. უპასუხე დადებითად.",
      "დაემშვიდობე და მადლობა გადაუხადე."
    ],
    h: [
      "მინიშნება: დაეთანხმე ზეიმს.",
      "მინიშნება: აირჩიე მადლობისა და დამშვიდობების ფრაზა."
    ]
  }
];