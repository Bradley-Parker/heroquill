// The guide to the DM side of the app as an initiative tracker: written to be found by people searching
// for a free D&D 5e initiative or combat tracker. A section is a heading and a list of blocks, as in
// guides.mjs: a string is a paragraph, an array is a list. Button names are the words of ui.json.

export const TRACKER_GUIDE = {
  en: {
    label: "Initiative tracker for the DM",
    title: "Free D&D 5e Initiative Tracker for DMs: Monsters, Turns and an Online Table",
    desc: "A free D&D 5e initiative and combat tracker for Dungeon Masters: add SRD monsters, roll initiative, follow turns, rounds and conditions, and let players join from their phones. No account, works offline.",
    h1: "A free D&D 5e initiative tracker for the DM",
    intro:
      "Heroquill is a character creator for players and, on its other side, a combat tracker for the Dungeon Master: the order of initiative, the monsters with their stat blocks and dice, hit points, conditions that count down by themselves, and an online table your players join with a code. It is free, needs no account and works offline.",
    cta: "Ready to run your next fight?",
    sections: [
      [
        "Switch to the DM side",
        [
          "Open the app and choose DM in the switch at the top (on a phone it is at the top of the ☰ menu). The app remembers the side you used last, so next time it opens there.",
          "Everything is saved on your device, as for characters: there is nothing to sign up for, and the tracker works without a connection.",
        ],
      ],
      [
        "Campaigns, the party and encounters",
        [
          "A campaign keeps your players and your encounters together. Add the characters of the party once, with Add the party, and prepare as many encounters as you like before the session, each with its creatures and notes on the encounter (tactics, treasure, things to remember).",
        ],
      ],
      [
        "Add the monsters",
        [
          "Press Add creatures and choose:",
          [
            "Monsters: the monsters of the free rules (SRD 5.1 for the 2014 rules and SRD 5.2.1 for the 2024 ones), plus those of the content you added yourself, with their full stat block;",
            "By hand: any creature, with only the numbers you need;",
            "Characters: the characters of the party.",
          ],
          "Add several monsters of one kind at once: they form a group in the order. With Roll the hit points each one gets its own hit points instead of the average.",
        ],
      ],
      [
        "Roll initiative and run the turns",
        [
          "Roll initiative rolls for every creature that has none yet; characters keep what their players tell you, which you type in. A group of the same monsters can roll once for all. Then press Start the fight: the creature in turn is lit up, and Next turn moves on and counts the rounds.",
          "Add the lair to get its actions at initiative 20, with its effects on the area.",
        ],
      ],
      [
        "Monsters that roll their own attacks",
        [
          "The creature in turn shows its numbers, its actions and its attacks. One tap rolls an attack against the armor class of the target you pick in the order, and then its damage, which you can apply to one or more creatures at once. Recharge abilities have their own roll. Tap an ability on a monster's sheet to roll its check, or the pill below it for the saving throw.",
        ],
      ],
      [
        "Conditions and effects that count down",
        [
          "Give a creature a condition or an effect (a spell such as Bless, or one you make), with how many rounds it lasts. The rounds left are shown beside its name and go down by themselves at each round; when they end the effect goes away. Effects you make can be saved and used again in the next fight.",
        ],
      ],
      [
        "Play together with the online table",
        [
          "Open the table and give your players the join code, six letters and numbers. Each player opens Heroquill on their own phone or computer and joins with the code: you see a card with the main numbers of their sheet (hit points, armor class, speed, conditions, defenses, attacks and spells) and the rolls they make, and you can ask anyone for a roll against a DC, or write them a line. What you roll stays behind your screen.",
          "The online table is the only part that needs a connection. The rest of a player’s sheet stays on their device.",
        ],
      ],
    ],
  },
  it: {
    label: "Tracker dell’iniziativa per il DM",
    title: "Tracker dell’iniziativa gratuito per D&D 5e: mostri, turni e tavolo online per il DM",
    desc: "Un tracker gratuito dell’iniziativa e del combattimento di D&D 5e per il Dungeon Master: aggiungi i mostri dell’SRD, tira l’iniziativa, segui turni, round e condizioni, e fai entrare i giocatori dal telefono. Senza account, funziona offline.",
    h1: "Un tracker dell’iniziativa gratuito per il DM di D&D 5e",
    intro:
      "Heroquill crea i personaggi per i giocatori e, dall’altra parte, segue il combattimento per il Dungeon Master: l’ordine di iniziativa, i mostri con le loro statistiche e i loro dadi, i punti ferita, le condizioni che scalano da sole e un tavolo online in cui i giocatori entrano con un codice. È gratuito, non chiede account e funziona offline.",
    cta: "Pronto per il prossimo combattimento?",
    sections: [
      [
        "Passa al lato del DM",
        [
          "Apri l’app e scegli Master nel selettore in alto (sul telefono è in cima al menu ☰). L’app ricorda il lato che hai usato l’ultima volta e si riapre lì.",
          "Tutto resta sul tuo dispositivo, come i personaggi: non c’è nulla a cui iscriversi e il tracker funziona anche senza connessione.",
        ],
      ],
      [
        "Campagne, gruppo e incontri",
        [
          "Una campagna tiene insieme i giocatori e gli incontri. Aggiungi una volta sola i personaggi del gruppo, con Aggiungi il gruppo, e prepara prima della sessione tutti gli incontri che vuoi, ognuno con le sue creature e le note sull’incontro (tattiche, tesori, cose da ricordare).",
        ],
      ],
      [
        "Aggiungi i mostri",
        [
          "Premi Aggiungi creature e scegli:",
          [
            "Mostri: i mostri delle regole gratuite (SRD 5.1 per le regole 2014 e SRD 5.2.1 per quelle 2024), più quelli dei contenuti che hai aggiunto tu, con le statistiche complete;",
            "A mano: qualsiasi creatura, solo con i numeri che ti servono;",
            "Personaggi: i personaggi del gruppo.",
          ],
          "Aggiungi più mostri dello stesso tipo in un colpo: nell’ordine formano un gruppo. Con Tira i punti ferita ognuno ha i suoi punti ferita invece della media.",
        ],
      ],
      [
        "Tira l’iniziativa e gestisci i turni",
        [
          "Tira iniziativa tira per ogni creatura che non ce l’ha ancora; i personaggi tengono quella che ti dicono i giocatori, che scrivi tu. Un gruppo di mostri uguali può tirare una volta per tutti. Poi premi Inizia lo scontro: la creatura di turno si illumina, e Turno successivo va avanti e conta i round.",
          "Aggiungi la tana per avere le sue azioni a iniziativa 20, con i suoi effetti sull’area.",
        ],
      ],
      [
        "Mostri che tirano i propri attacchi",
        [
          "La creatura di turno mostra i suoi numeri, le sue azioni e i suoi attacchi. Un tocco tira l’attacco contro la classe armatura del bersaglio che scegli nell’ordine, poi i danni, che puoi applicare a una o più creature insieme. Le capacità a ricarica hanno il loro tiro. Tocca una caratteristica nella scheda di un mostro per tirare la prova, o la pillola sotto per il tiro salvezza.",
        ],
      ],
      [
        "Condizioni ed effetti che scalano da soli",
        [
          "Dai a una creatura una condizione o un effetto (un incantesimo come Benedizione, o uno creato da te) con quanti round dura. I round rimasti si vedono accanto al nome e scendono da soli a ogni round; quando finiscono, l’effetto se ne va. Gli effetti che crei si possono salvare e riusare nel combattimento successivo.",
        ],
      ],
      [
        "Giocate insieme con il tavolo online",
        [
          "Apri il tavolo e dai ai giocatori il codice per unirsi, sei lettere e numeri. Ogni giocatore apre Heroquill sul suo telefono o computer ed entra con il codice: tu vedi una scheda con i numeri principali del suo personaggio (punti ferita, classe armatura, velocità, condizioni, difese, attacchi e incantesimi) e i tiri che fa, e puoi chiedere un tiro contro una CD a chiunque, o scrivergli una riga. Quello che tiri tu resta dietro lo schermo.",
          "Il tavolo online è l’unica parte che ha bisogno della connessione. Il resto della scheda di un giocatore resta sul suo dispositivo.",
        ],
      ],
    ],
  },
  fr: {
    label: "Suivi d’initiative pour le MJ",
    title: "Suivi d’initiative gratuit pour D&D 5e : monstres, tours et table en ligne pour le MJ",
    desc: "Un tracker d’initiative et de combat gratuit pour D&D 5e, pour le Maître du Donjon : ajoute les monstres du SRD, lance l’initiative, suis les tours, les rounds et les états, et laisse les joueurs te rejoindre depuis leur téléphone. Sans compte, fonctionne hors ligne.",
    h1: "Un suivi d’initiative gratuit pour le MJ de D&D 5e",
    intro:
      "Heroquill crée les personnages pour les joueurs et, de l’autre côté, suit le combat pour le Maître du Donjon : l’ordre d’initiative, les monstres avec leurs caractéristiques et leurs dés, les points de vie, les états qui décomptent tout seuls et une table en ligne que les joueurs rejoignent avec un code. C’est gratuit, sans compte, et ça fonctionne hors ligne.",
    cta: "Prêt pour ton prochain combat ?",
    sections: [
      [
        "Passe du côté du MJ",
        [
          "Ouvre l’app et choisis MJ dans le sélecteur en haut (sur téléphone, il est en haut du menu ☰). L’app se souvient du côté utilisé la dernière fois et s’ouvre directement là.",
          "Tout reste sur ton appareil, comme les personnages : il n’y a rien à quoi s’inscrire, et le tracker fonctionne aussi sans connexion.",
        ],
      ],
      [
        "Campagnes, groupe et rencontres",
        [
          "Une campagne réunit tes joueurs et tes rencontres. Ajoute une seule fois les personnages du groupe, avec Ajouter le groupe, et prépare avant la séance autant de rencontres que tu veux, chacune avec ses créatures et ses notes sur la rencontre (tactiques, trésors, choses à retenir).",
        ],
      ],
      [
        "Ajoute les monstres",
        [
          "Appuie sur Ajouter des créatures et choisis :",
          [
            "Monstres : les monstres des règles gratuites (SRD 5.1 pour les règles 2014 et SRD 5.2.1 pour celles de 2024), plus ceux des contenus que tu as ajoutés toi-même, avec leurs caractéristiques complètes ;",
            "À la main : n’importe quelle créature, avec seulement les chiffres dont tu as besoin ;",
            "Personnages : les personnages du groupe.",
          ],
          "Ajoute plusieurs monstres du même type d’un coup : ils forment un groupe dans l’ordre. Avec Lancer les points de vie, chacun a ses propres points de vie au lieu de la moyenne.",
        ],
      ],
      [
        "Lance l’initiative et mène les tours",
        [
          "Lancer l’initiative lance pour chaque créature qui n’en a pas encore ; les personnages gardent celle que leurs joueurs te donnent, et que tu saisis. Un groupe de monstres identiques peut lancer une seule fois pour tous. Ensuite appuie sur Commencer le combat : la créature dont c’est le tour s’illumine, et Tour suivant passe à la suivante et compte les rounds.",
          "Ajoute le repaire pour avoir ses actions à l’initiative 20, avec ses effets sur la zone.",
        ],
      ],
      [
        "Des monstres qui lancent leurs propres attaques",
        [
          "La créature dont c’est le tour affiche ses valeurs, ses actions et ses attaques. Un appui lance l’attaque contre la classe d’armure de la cible que tu choisis dans l’ordre, puis les dégâts, que tu peux appliquer à une ou plusieurs créatures à la fois. Les capacités à recharge ont leur propre jet. Touche une caractéristique sur la fiche d’un monstre pour lancer le test, ou la pastille en dessous pour le jet de sauvegarde.",
        ],
      ],
      [
        "États et effets qui décomptent tout seuls",
        [
          "Donne à une créature un état ou un effet (un sort comme Bénédiction, ou un effet que tu crées) avec sa durée en rounds. Les rounds restants s’affichent à côté du nom et diminuent tout seuls à chaque round ; quand ils sont écoulés, l’effet disparaît. Les effets que tu crées peuvent être enregistrés et réutilisés au combat suivant.",
        ],
      ],
      [
        "Jouez ensemble avec la table en ligne",
        [
          "Ouvre la table et donne aux joueurs le code pour rejoindre, six lettres et chiffres. Chaque joueur ouvre Heroquill sur son téléphone ou son ordinateur et entre avec le code : tu vois une carte avec les nombres principaux de sa fiche (points de vie, classe d’armure, vitesse, états, défenses, attaques et sorts) et les jets qu’il fait, et tu peux demander un jet contre un DD à n’importe qui, ou lui écrire une ligne. Ce que tu lances reste derrière ton écran.",
          "La table en ligne est la seule partie qui a besoin d’une connexion. Le reste de la fiche d’un joueur reste sur son appareil.",
        ],
      ],
    ],
  },
  de: {
    label: "Initiative-Tracker für die SL",
    title: "Kostenloser D&D-5e-Initiative-Tracker: Monster, Züge und Online-Tisch für die SL",
    desc: "Ein kostenloser Initiative- und Kampf-Tracker für D&D 5e für die Spielleitung: füge SRD-Monster hinzu, würfle die Initiative, verfolge Züge, Runden und Zustände und lass deine Spieler vom Handy aus beitreten. Ohne Konto, funktioniert offline.",
    h1: "Ein kostenloser D&D-5e-Initiative-Tracker für die SL",
    intro:
      "Heroquill erstellt Charaktere für die Spieler und begleitet auf der anderen Seite den Kampf für die Spielleitung: die Initiativereihenfolge, die Monster mit ihren Werten und Würfeln, die Trefferpunkte, Zustände, die von selbst herunterzählen, und einen Online-Tisch, dem die Spieler mit einem Code beitreten. Es ist kostenlos, braucht kein Konto und funktioniert offline.",
    cta: "Bereit für den nächsten Kampf?",
    sections: [
      [
        "Wechsle auf die Seite der SL",
        [
          "Öffne die App und wähle SL im Schalter oben (auf dem Handy steht er oben im Menü ☰). Die App merkt sich die Seite, die du zuletzt benutzt hast, und öffnet sich beim nächsten Mal dort.",
          "Alles bleibt auf deinem Gerät, wie bei den Charakteren: Du musst dich nirgends anmelden, und der Tracker funktioniert auch ohne Verbindung.",
        ],
      ],
      [
        "Kampagnen, Gruppe und Begegnungen",
        [
          "Eine Kampagne hält deine Spieler und deine Begegnungen zusammen. Füge die Charaktere der Gruppe nur einmal mit Gruppe hinzufügen hinzu und bereite vor der Sitzung so viele Begegnungen vor, wie du willst, jede mit ihren Kreaturen und ihren Notizen zur Begegnung (Taktiken, Schätze, Dinge, an die du denken musst).",
        ],
      ],
      [
        "Monster hinzufügen",
        [
          "Tippe auf Kreaturen hinzufügen und wähle:",
          [
            "Monster: die Monster der freien Regeln (SRD 5.1 für die Regeln von 2014 und SRD 5.2.1 für die von 2024) plus die der Inhalte, die du selbst hinzugefügt hast, mit allen Werten;",
            "Von Hand: jede beliebige Kreatur, nur mit den Zahlen, die du brauchst;",
            "Charaktere: die Charaktere der Gruppe.",
          ],
          "Füge mehrere Monster derselben Art auf einmal hinzu: Sie bilden in der Reihenfolge eine Gruppe. Mit Trefferpunkte würfeln bekommt jedes seine eigenen Trefferpunkte statt des Durchschnitts.",
        ],
      ],
      [
        "Initiative würfeln und die Züge leiten",
        [
          "Initiative würfeln würfelt für jede Kreatur, die noch keine hat; Charaktere behalten den Wert, den ihre Spieler dir nennen und den du einträgst. Eine Gruppe gleicher Monster kann einmal für alle würfeln. Tippe dann auf Kampf beginnen: Die Kreatur am Zug leuchtet auf, und Nächster Zug geht weiter und zählt die Runden.",
          "Füge den Hort hinzu, um seine Aktionen bei Initiative 20 zu haben, mit seinen Effekten auf das Gebiet.",
        ],
      ],
      [
        "Monster, die ihre Angriffe selbst würfeln",
        [
          "Die Kreatur am Zug zeigt ihre Werte, ihre Aktionen und ihre Angriffe. Ein Tippen würfelt den Angriff gegen die Rüstungsklasse des Ziels, das du in der Reihenfolge wählst, danach den Schaden, den du auf eine oder mehrere Kreaturen gleichzeitig anwenden kannst. Fähigkeiten mit Aufladung haben ihren eigenen Wurf. Tippe auf eine Fähigkeit im Bogen eines Monsters, um die Probe zu würfeln, oder auf die Pille darunter für den Rettungswurf.",
        ],
      ],
      [
        "Zustände und Effekte, die von selbst herunterzählen",
        [
          "Gib einer Kreatur einen Zustand oder einen Effekt (einen Zauber wie Segnen oder einen selbst erstellten) mit der Anzahl Runden, die er dauert. Die verbleibenden Runden stehen neben dem Namen und sinken mit jeder Runde von selbst; wenn sie vorbei sind, verschwindet der Effekt. Selbst erstellte Effekte kannst du speichern und im nächsten Kampf wiederverwenden.",
        ],
      ],
      [
        "Gemeinsam spielen mit dem Online-Tisch",
        [
          "Öffne den Tisch und gib deinen Spielern den Beitrittscode, sechs Buchstaben und Ziffern. Jeder Spieler öffnet Heroquill auf seinem Handy oder Computer und tritt mit dem Code bei: Du siehst eine Karte mit den wichtigsten Zahlen seines Bogens (Trefferpunkte, Rüstungsklasse, Bewegungsrate, Zustände, Verteidigungen, Angriffe und Zauber) und die Würfe, die er macht, und kannst von jedem einen Wurf gegen einen SG verlangen oder ihm eine Zeile schreiben. Was du würfelst, bleibt hinter deinem Schirm.",
          "Der Online-Tisch ist der einzige Teil, der eine Verbindung braucht. Der Rest des Bogens eines Spielers bleibt auf seinem Gerät.",
        ],
      ],
    ],
  },
  es: {
    label: "Rastreador de iniciativa para el DM",
    title:
      "Rastreador de iniciativa gratis para D&D 5e: monstruos, turnos y mesa en línea para el DM",
    desc: "Un rastreador de iniciativa y de combate gratis para D&D 5e, para el Dungeon Master: añade los monstruos del SRD, tira la iniciativa, sigue turnos, asaltos y estados, y deja que los jugadores entren desde el móvil. Sin cuenta, funciona sin conexión.",
    h1: "Un rastreador de iniciativa gratis para el DM de D&D 5e",
    intro:
      "Heroquill crea los personajes de los jugadores y, por el otro lado, sigue el combate para el Dungeon Master: el orden de iniciativa, los monstruos con sus estadísticas y sus dados, los puntos de golpe, los estados que descuentan solos y una mesa en línea a la que los jugadores entran con un código. Es gratis, no pide cuenta y funciona sin conexión.",
    cta: "¿Listo para tu próximo combate?",
    sections: [
      [
        "Pasa al lado del DM",
        [
          "Abre la app y elige DM en el selector de arriba (en el móvil está al principio del menú ☰). La app recuerda el lado que usaste la última vez y se abre ahí.",
          "Todo se queda en tu dispositivo, como los personajes: no hay nada en lo que registrarse, y el rastreador funciona también sin conexión.",
        ],
      ],
      [
        "Campañas, grupo y encuentros",
        [
          "Una campaña reúne a tus jugadores y tus encuentros. Añade una sola vez los personajes del grupo, con Añadir el grupo, y prepara antes de la sesión todos los encuentros que quieras, cada uno con sus criaturas y sus notas del encuentro (tácticas, tesoros, cosas que recordar).",
        ],
      ],
      [
        "Añade los monstruos",
        [
          "Pulsa Añadir criaturas y elige:",
          [
            "Monstruos: los monstruos de las reglas gratuitas (SRD 5.1 para las reglas de 2014 y SRD 5.2.1 para las de 2024), más los de los contenidos que has añadido tú, con sus estadísticas completas;",
            "A mano: cualquier criatura, solo con los números que necesitas;",
            "Personajes: los personajes del grupo.",
          ],
          "Añade varios monstruos del mismo tipo de una vez: forman un grupo en el orden. Con Tirar los puntos de golpe cada uno tiene sus propios puntos de golpe en vez de la media.",
        ],
      ],
      [
        "Tira la iniciativa y lleva los turnos",
        [
          "Tirar iniciativa tira por cada criatura que aún no la tiene; los personajes conservan la que te dicen sus jugadores, y que escribes tú. Un grupo de monstruos iguales puede tirar una vez por todos. Luego pulsa Empezar el combate: la criatura en turno se ilumina, y Turno siguiente avanza y cuenta los asaltos.",
          "Añade la guarida para tener sus acciones con iniciativa 20, con sus efectos sobre la zona.",
        ],
      ],
      [
        "Monstruos que tiran sus propios ataques",
        [
          "La criatura en turno muestra sus números, sus acciones y sus ataques. Un toque tira el ataque contra la clase de armadura del objetivo que eliges en el orden, y después el daño, que puedes aplicar a una o a varias criaturas a la vez. Las habilidades de recarga tienen su propia tirada. Toca una característica en la ficha de un monstruo para tirar la prueba, o la píldora de debajo para la tirada de salvación.",
        ],
      ],
      [
        "Estados y efectos que descuentan solos",
        [
          "Da a una criatura un estado o un efecto (un conjuro como Bendición, o uno creado por ti) con los asaltos que dura. Los asaltos restantes se ven junto al nombre y bajan solos en cada asalto; cuando terminan, el efecto desaparece. Los efectos que creas se pueden guardar y reutilizar en el combate siguiente.",
        ],
      ],
      [
        "Jugad juntos con la mesa en línea",
        [
          "Abre la mesa y da a los jugadores el código para unirse, seis letras y números. Cada jugador abre Heroquill en su móvil u ordenador y entra con el código: tú ves una tarjeta con los números principales de su ficha (puntos de golpe, clase de armadura, velocidad, estados, defensas, ataques y conjuros) y las tiradas que hace, y puedes pedir a cualquiera una tirada contra una CD, o escribirle una línea. Lo que tiras tú se queda detrás de tu pantalla.",
          "La mesa en línea es la única parte que necesita conexión. El resto de la ficha de un jugador se queda en su dispositivo.",
        ],
      ],
    ],
  },
};
