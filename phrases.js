"use strict"
///contains all the texts the participant sees, in all the languages.
///the language is set by the URL parameter lang, e.g. /?lang=English
///
///usage: phrase("next") or, for a text with {placeholders}: phrase("stepFirst", { model: "M1" })
///
///a text of a few lines is an array of lines. the green screen does not wrap lines, so:
/// - keep a line up to about 60 characters
/// - keep the number of lines close to the one of the other languages (there may be controls below the text)
///Hebrew is drawn in a left-to-right canvas, so [] and <> look here in the opposite direction than on the screen.
///RTL + text + END_RTL sets the right order for a Hebrew line that has English letters in it.
///
///names that are saved in the database (color, model and action names) are not here: they must not be translated.

const DEFAULT_LANGUAGE = "Hebrew";
const LANGUAGES = ["English", "Hebrew", "German"];
const RTL = "\u2067";
const END_RTL = "\u2069";

///not case sensitive. a missing or unknown language gives the default one
function languageFromUrl(search) {
    const asked = (new URLSearchParams(search).get("lang") || "").trim().toLowerCase();
    return LANGUAGES.find(language => language.toLowerCase() == asked) || DEFAULT_LANGUAGE;
}

const uiLanguage = languageFromUrl(window.location.search);

function phrase(key, values = {}) {
    const text = [].concat(PHRASES[key][uiLanguage]).join("\n");
    return text.replace(/\{(\w+)\}/g, (placeholder, name) => (name in values) ? values[name] : placeholder);
}

const PHRASES = {
    /////////////////// BUTTONS OF THE GREEN SCREEN //////////////////////////
    next: {
        Hebrew: "המשך",
        English: "Continue",
        German: "Weiter"
    },
    reconnect: {
        Hebrew: "התחבר מחדש",
        English: "Reconnect",
        German: "Verbinden"
    },

    /////////////////// BUTTONS PANEL (up to 7 letters in a line) //////////////////////////
    buttonAdd: {
        Hebrew: ["הוסף", "< <"],
        English: ["add", "< <"],
        German: ["anbauen", "< <"]
    },
    buttonDelete: {
        Hebrew: ["מחק", "> >"],
        English: ["delete", "> >"],
        German: ["löschen", "> >"]
    },
    buttonRed: {
        Hebrew: "אדום",
        English: "red",
        German: "rot"
    },
    buttonBlack: {
        Hebrew: "שחור",
        English: "black",
        German: "schwarz"
    },
    buttonGreen: {
        Hebrew: "ירוק",
        English: "green",
        German: "grün"
    },
    buttonBlue: {
        Hebrew: "כחול",
        English: "blue",
        German: "blau"
    },
    buttonReBuild: {
        Hebrew: ["בנה", "מחדש"],
        English: ["re", "Build"],
        German: ["Neu-", "bau"]
    },
    buttonSave: {
        Hebrew: "שמור",
        English: "Save",
        German: "sichern"
    },

    /////////////////// LABELS AND ONE LINE MESSAGES IN FRONT //////////////////////////
    blocksMenu: {
        Hebrew: "תפריט אבני בניין",
        English: "Building blocks menu",
        German: "Bausteinmenü"
    },
    stepFirst: {
        Hebrew: RTL + "נא לבצע את שלב 1 במודל {model}, לפי התמונה שלמעלה" + END_RTL,
        English: "Please do step 1 in Model {model}, following the above picture",
        German: "Bitte Schritt 1 in Modell {model} nach dem Bild oben ausführen"
    },
    stepNextSameModel: {
        Hebrew: RTL + "יפה מאוד. נא לבצע את השלב הבא, שלב {step}, במודל זה ({model})" + END_RTL,
        English: "Very good. Please do next step {step} in this Model ({model})",
        German: "Sehr gut. Bitte den nächsten Schritt {step} in diesem Modell ({model})"
    },
    stepNextOtherModel: {
        Hebrew: RTL + "יפה מאוד. נא לבצע את שלב {step} במודל {model} (נמצא במקום אחר)" + END_RTL,
        English: "Very good. Please do step {step} in Model {model} (located in other place)",
        German: "Sehr gut. Bitte Schritt {step} in Modell {model} (an einem anderen Ort)"
    },
    stepAgainSameModel: {
        Hebrew: RTL + "נא לבצע שוב את שלב {step} במודל זה ({model})" + END_RTL,
        English: "Please do again step {step} in this Model ({model})",
        German: "Bitte Schritt {step} in diesem Modell ({model}) wiederholen"
    },
    stepAgainOtherModel: {
        Hebrew: RTL + "נא לבצע שוב את שלב {step} במודל ({model})" + END_RTL,
        English: "Please do again step {step} in Model ({model})",
        German: "Bitte Schritt {step} in Modell ({model}) wiederholen"
    },
    stepWrong: {
        Hebrew: "{step} מהלך שגוי. הורד את האבן [<<] ונסה שוב",
        English: "{step} Wrong move. Remove the block [> >] and try again",
        German: "{step} Falscher Zug. Stein entfernen [> >] und erneut versuchen"
    },
    noMoreSteps: {
        Hebrew: "אין עוד שלבים",
        English: "no more steps",
        German: "Keine weiteren Schritte"
    },
    waitForConnection: {
        Hebrew: "לא ניתן להקליק עד שיושלם חיבור האבן הקודמת",
        English: "You can't click until the previous block is connected",
        German: "Klicken ist erst möglich, wenn der vorige Stein verbunden ist"
    },
    deleteWrongFirst: {
        Hebrew: "יש למחוק קודם את האבן השגויה",
        English: "First delete the wrong block",
        German: "Bitte zuerst den falschen Stein löschen"
    },
    endOfPart1: {
        Hebrew: "סיימת את השלב הראשון. התבונן/י במסך הירוק מאחוריך להוראות",
        English: "You finished the first stage. See the green screen behind you",
        German: "Erste Phase beendet. Bitte den grünen Bildschirm hinter Ihnen lesen"
    },
    endOfExamA: {
        Hebrew: "סיימת את שלב הרצה 1 מתוך 2. התבונן/י במסך הירוק מאחוריך להוראות",
        English: "You finished run 1 of 2. See the green screen behind you",
        German: "Durchgang 1 von 2 beendet. Bitte den grünen Bildschirm hinter Ihnen lesen"
    },
    endOfExperiment: {
        Hebrew: "סיימת את הניסוי. התבונן/י במסך הירוק מאחוריך לפרידה",
        English: "You finished the experiment. See the green screen behind you",
        German: "Experiment beendet. Bitte den grünen Bildschirm hinter Ihnen lesen"
    },

    /////////////////// GREEN SCREEN: SETUP //////////////////////////
    welcome: {
        Hebrew: [
            "במסך זה יופיעו הנחיות",
            "",
            "מאחוריך מספר לבנים לבניית המודל",
            "",
            "[אחרי שראינו את האבנים יש להקליק על כפתור [המשך",
            "הקלקה פרושה להצביע עם הקרן על הכפתור וללחוץ על ההדק"
        ],
        English: [
            "Instructions will appear on this screen",
            "",
            "Behind you are several blocks for building the model",
            "",
            "After looking at the blocks, click the [Continue] button",
            "To click, point the ray at the button and press the trigger"
        ],
        German: [
            "Auf diesem Bildschirm erscheinen Anweisungen",
            "",
            "Hinter Ihnen sind einige Steine zum Bauen des Modells",
            "",
            "Sehen Sie sich die Steine an und klicken Sie auf [Weiter]",
            "Klicken heißt: mit dem Strahl auf die Taste zeigen",
            "und den Abzug drücken"
        ]
    },
    editID: {
        Hebrew: [
            "יש ללחוץ (להקליק) בתוך השדה השחור",
            "ולאחר שנפתחה המקלדת, להזין את המספרים",
            "שקיבלת ממנהלת הניסוי",
            "אם לא קיבלת מספר ניסוי, יש להשאיר אותו ריק",
            "לסיום לחצ/י המשך",
            "", "", "", ""
        ],
        English: [
            "Click inside the black field",
            "and when the keyboard opens, enter the numbers",
            "you received from the experimenter",
            "If you got no experiment number, leave it empty",
            "When done, press Continue",
            "", "", "", ""
        ],
        German: [
            "Klicken Sie in das schwarze Feld",
            "und geben Sie auf der Tastatur die Nummern ein,",
            "die Sie von der Versuchsleitung erhalten haben",
            "Ohne Experimentnummer lassen Sie das Feld leer",
            "Drücken Sie zum Abschluss Weiter",
            "", "", "", ""
        ]
    },
    participantNumber: {
        Hebrew: "מספר משתתף/ת",
        English: "Participant number",
        German: "Teilnahmenummer"
    },
    experimentNumber: {
        Hebrew: "מספר ניסוי",
        English: "Experiment number",
        German: "Experimentnummer"
    },
    modelName: {
        Hebrew: "שם המודל",
        English: "Model name",
        German: "Name des Modells"
    },
    editGroup: {
        Hebrew: [
            "יש להזין את אות הקבוצה שקיבלת ממנהלת הניסוי",
            "בסיום לחצ/י המשך"
        ],
        English: [
            "Enter the group letter you received from the experimenter",
            "When done, press Continue"
        ],
        German: [
            "Geben Sie den Gruppenbuchstaben der Versuchsleitung ein",
            "Drücken Sie danach Weiter"
        ]
    },
    waitForPairAgain: {
        Hebrew: "ממתין מחדש לבן הזוג",
        English: "Waiting again for your partner",
        German: "Es wird erneut auf Ihr Gegenüber gewartet"
    },

    /////////////////// GREEN SCREEN: LEARNING //////////////////////////
    selectBlock: {
        Hebrew: [
            "ניתן לבחור את אחת מאבני הבניין שמאחוריך",
            "על ידי לחיצה (הקלקה) על אחת מן הבליטות",
            " המופיעות על גבי האבן",
            " לחיצה תצבע את הבליטה בצבע צהוב",
            "",
            "נא בחר/י את האבן הארוכה ביותר",
            " ואז לחצ/י על המשך"
        ],
        English: [
            "You can select one of the building blocks behind you",
            "by clicking one of the studs",
            "on the block",
            "Clicking colors the stud yellow",
            "",
            "Please select the longest block",
            "and then press Continue"
        ],
        German: [
            "Sie können einen der Bausteine hinter Ihnen auswählen,",
            "indem Sie auf eine der Noppen",
            "des Steins klicken",
            "Durch den Klick wird die Noppe gelb",
            "",
            "Bitte wählen Sie den längsten Stein",
            "und drücken Sie dann Weiter"
        ]
    },
    colorButtons: {
        Hebrew: [
            "מעל אבני הבניין, מופיע לוח עם כפתורים שונים",
            " שישמשו אותך לאורך הניסוי",
            "",
            "נא לחצ/י על כפתור",
            " לבחירת צבע אדום לאבן",
            "[אדום]"
        ],
        English: [
            "Above the building blocks there is a panel of buttons",
            "that you will use throughout the experiment",
            "",
            "Please press the button",
            "that colors the block red",
            "[red]"
        ],
        German: [
            "Über den Bausteinen befindet sich ein Feld mit Tasten,",
            "die Sie während des Experiments verwenden",
            "",
            "Bitte drücken Sie die Taste,",
            "die den Stein rot färbt",
            "[rot]"
        ]
    },
    rotateButtons: {
        Hebrew: [
            "",
            " לרשותך גם כפתורים לסיבוב האבן",
            "",
            "הכפתורים יפעלו על האבן שנבחרה:",
            "",
            " סובב/י את האבן למצב עומד על ידי בחירת כפתור מתאים ",
            "  אבן שוכבת אופקית [ / ]",
            "אבן עומדת [ | ]",
            "אבן שוכבת אנכית [ -- ] "
        ],
        English: [
            "",
            "There are also buttons for rotating the block",
            "",
            "The buttons act on the selected block:",
            "",
            "Use the right button to make the block stand upright",
            "[ / ] block lying, pointing away from you",
            "[ | ] block standing",
            "[ -- ] block lying, from side to side"
        ],
        German: [
            "",
            "Es gibt auch Tasten zum Drehen des Steins",
            "",
            "Die Tasten wirken auf den ausgewählten Stein:",
            "",
            "Stellen Sie den Stein mit der passenden Taste aufrecht",
            "[ / ] Stein liegt, von Ihnen weg zeigend",
            "[ | ] Stein steht",
            "[ -- ] Stein liegt quer"
        ]
    },
    modelScreen: {
        Hebrew: [
            "משמאלך בסיס למודל",
            "",
            "בחר/י את המודל",
            " M1 ",
            "על ידי לחיצה (הקלקה) על הבליטה שבו",
            " כך שהיא תיצבע בצבע צהוב",
            "",
            "לאחר מכן לחצ/י המשך"
        ],
        English: [
            "On your left is the base of a model",
            "",
            "Select the model",
            "M1",
            "by clicking its stud",
            "so that it turns yellow",
            "",
            "Then press Continue"
        ],
        German: [
            "Links von Ihnen ist die Basis eines Modells",
            "",
            "Wählen Sie das Modell",
            "M1",
            "durch einen Klick auf seine Noppe,",
            "sodass sie gelb wird",
            "",
            "Drücken Sie danach Weiter"
        ]
    },
    trainingScreen: {
        Hebrew: [
            "לפני הוספת אבן למודל יש לבחור בליטה במודל",
            " ובליטה בחלק המתחבר כך שיצבעו בצבע צהוב",
            " לאחר מכן יש ללחוץ על כפתור [>>]. לאחר ",
            "לחיצה על כפתור זה, האבן תוצמד למודל",
            " והנקודות שנבחרו יתלכדו",
            "",
            "להסרת האבן האחרונה שנוספה למודל ",
            "יש ללחוץ על כפתור [<<].כעת ",
            "חבר/י מספר אבנים למודל על פי הנחיות המנחה"
        ],
        English: [
            "Before adding a block, select a stud on the model and",
            "a stud on the block to connect, so that both are yellow",
            "Then press the [< <] button",
            "The block will be attached to the model",
            "and the selected points will meet",
            "",
            "To remove the last block added to the model,",
            "press the [> >] button. Now connect several blocks",
            "to the model, following the experimenter's instructions"
        ],
        German: [
            "Wählen Sie vor dem Anbauen eine Noppe am Modell und",
            "eine Noppe am neuen Stein, sodass beide gelb sind",
            "Drücken Sie dann die Taste [< <]",
            "Der Stein wird am Modell befestigt",
            "und die gewählten Punkte treffen sich",
            "",
            "Den zuletzt angebauten Stein entfernen Sie mit [> >]",
            "Verbinden Sie jetzt einige Steine mit dem Modell,",
            "wie es Ihnen die Versuchsleitung erklärt"
        ]
    },

    /////////////////// GREEN SCREEN: START OF PART 1 (connectModels + role + connectStart) //////////////////////////
    connectModelsA: {
        Hebrew: [
            "מימינך ומשמאלך בסיסים לשני מודלים",
            "מאחורי אבני הבניין ישנם שני בסיסים נוספים"
        ],
        English: [
            "On your right and left are the bases of two models",
            "Behind the building blocks there are two more bases"
        ],
        German: [
            "Rechts und links von Ihnen sind die Basen zweier Modelle",
            "Hinter den Bausteinen sind zwei weitere Basen"
        ]
    },
    connectModelsB: {
        Hebrew: [
            "מימינך ומשמאלך בסיסים לשני מודלים",
            "שני מודלים נוספים יוצגו לפניך בהמשך"
        ],
        English: [
            "On your right and left are the bases of two models",
            "Two more models will be shown to you later"
        ],
        German: [
            "Rechts und links von Ihnen sind die Basen zweier Modelle",
            "Zwei weitere Modelle werden Ihnen später gezeigt"
        ]
    },
    connectModelsC: {
        Hebrew: [
            "משמאלך שוב הבסיס למודל",
            "שלושה מודלים נוספים יוצגו לפניך בהמשך"
        ],
        English: [
            "On your left is again the base of the model",
            "Three more models will be shown to you later"
        ],
        German: [
            "Links von Ihnen ist wieder die Basis des Modells",
            "Drei weitere Modelle werden Ihnen später gezeigt"
        ]
    },
    connectBuyer: {
        Hebrew: [
            "נבחרת להיות משתתף מסוג קונה ולכן לא קיבלת יכולת חדשה",
            "עליך לבחור את צבע החלק בכל צעד"
        ],
        English: [
            "You were chosen to be a buyer, so you got no new ability",
            "You have to choose the color of the part in every step"
        ],
        German: [
            "Sie sind in der Kaufrolle und haben keine neue Fähigkeit",
            "Sie müssen die Farbe des Teils in jedem Schritt wählen"
        ]
    },
    connectSeller: {
        Hebrew: [
            "נבחרת להיות משתתף מסוג מוכר ולכן קיבלת יכולת חדשה",
            "בחירת צבע החלק בכל צעד תיעשה באופן אוטומטי על ידי המערכת"
        ],
        English: [
            "You were chosen to be a seller, so you got a new ability",
            "The system chooses the part's color in every step for you"
        ],
        German: [
            "Sie sind in der Verkaufsrolle und haben eine neue Fähigkeit",
            "Das System wählt die Farbe in jedem Schritt automatisch"
        ]
    },
    connectStart: {
        Hebrew: [
            "רק לאחר קבלת הוראה מהמנחה ניתן ",
            "להתחיל לבנות את המודלים בהתאם",
            "להסברים שיופיעו מעל אבני הבניין. בהצלחה"
        ],
        English: [
            "Only when the experimenter tells you to,",
            "start building the models, following the",
            "instructions above the building blocks. Good luck"
        ],
        German: [
            "Beginnen Sie erst auf Anweisung der Versuchsleitung,",
            "die Modelle nach den Erklärungen über den",
            "Bausteinen zu bauen. Viel Erfolg"
        ]
    },

    /////////////////// GREEN SCREEN: THE DEAL //////////////////////////
    dealIntroBuyer: {
        Hebrew: [
            " עד כה השקעת {time} דקות בבנית 22 צעדים ",
            "לבן זוג שלך לניסוי המערכת בחרה בכל צעד את הצבע לחלק באופן",
            "אוטומטי. כעת אתה עובר לשלב המבחן, שכולל גם הוא 22 צעדים",
            "כזכור, הנבדק שיסיים את שלב המבחן במספר הדקות הכי נמוך בכל",
            "קבוצה יזכה בבונוס נוסף",
            "אתה יכול להציע לבן הזוג שלך לקנות ממנו את היכולת שיש לו,",
            "שהמערכת בוחרת את הצבע לחלק באופן אוטומטי. זאת תמורת מספר ",
            "דקות שיתווספו לזמן שלך בשלב המבחן לצורך חישוב הבונוס",
            "בן הזוג שלך מבקש עבור עסקה זו מספר דקות שירדו מהזמן שלו",
            "בשלב המבחן (לחץ המשך)"
        ],
        English: [
            "",
            "So far you have spent {time} minutes building 22 steps",
            "For your partner, the system chose the part's color",
            "automatically in every step. You now move to the exam stage,",
            "which also has 22 steps. As you recall, the participant with",
            "the fewest exam minutes in each group wins an extra bonus",
            "You can offer to buy from your partner the ability to have",
            "the system choose the color automatically, in return for",
            "minutes added to your exam time when calculating the bonus",
            "For this deal, your partner asks for a number of minutes",
            "to be taken off their own exam time (press Continue)"
        ],
        German: [
            "",
            "Bisher haben Sie {time} Minuten für 22 Schritte gebraucht",
            "Bei Ihrem Gegenüber wählte das System die Farbe automatisch",
            "Nun folgt die Prüfungsphase, ebenfalls mit 22 Schritten",
            "Wer in der Gruppe die wenigsten Prüfungsminuten braucht,",
            "erhält einen zusätzlichen Bonus. Sie können Ihrem Gegenüber",
            "die Fähigkeit der automatischen Farbwahl abkaufen. Dafür",
            "werden für den Bonus Minuten zu Ihrer Prüfungszeit addiert",
            "Ihr Gegenüber verlangt für dieses Geschäft eine Anzahl",
            "Minuten, die von der eigenen Prüfungszeit abgezogen werden",
            "(Weiter drücken)"
        ]
    },
    dealIntroSeller: {
        Hebrew: [
            "",
            " עד כה השקעת {time} דקות בבנית 22 צעדים ",
            "לבן זוג שלך לניסוי לא הייתה את היכולת שהמערכת בוחרת את הצבע",
            "לחלק באופן אוטומטי ועליו היה לבחור את הצבע לחלק בכל צעד. כעת",
            "אתה עובר לשלב המבחן, שכולל גם הוא 22 צעדים. כזכור, הנבדק",
            " שיסיים את שלב המבחן במספר הדקות הכי נמוך בכל קבוצה יזכה",
            "בבונוס נוסף",
            "אתה יכול לוותר על היכולת שלך ולהציע אותה לבן הזוג שלך תמורת",
            "מספר דקות שירדו מהזמן שלך בזמן המבחן לצורך חישוב הבונוס ולבצע",
            "את 22 הצעדים הבאים עם הצורך לבחור צבע לכל חלק. בן הזוג שלך",
            "מציע עבור עסקה זו מספר דקות שיתווספו לזמן שלו בשלב המבחן",
            "(לחץ המשך)"
        ],
        English: [
            "",
            "So far you have spent {time} minutes building 22 steps",
            "Your partner did not have the automatic color ability and",
            "had to choose the part's color in every step. You now move",
            "to the exam stage, which also has 22 steps. As you recall,",
            "the participant with the fewest exam minutes in each group",
            "wins an extra bonus. You can give up your ability and offer it",
            "to your partner, in return for minutes taken off your exam",
            "time when calculating the bonus, and do the next 22 steps",
            "choosing the color of every part yourself. For this deal, your",
            "partner offers minutes to be added to their own exam time",
            "(press Continue)"
        ],
        German: [
            "",
            "Bisher haben Sie {time} Minuten für 22 Schritte gebraucht",
            "Ihr Gegenüber musste die Farbe in jedem Schritt selbst wählen",
            "Nun folgt die Prüfungsphase, ebenfalls mit 22 Schritten",
            "Wer in der Gruppe die wenigsten Prüfungsminuten braucht,",
            "erhält einen zusätzlichen Bonus. Sie können Ihre Fähigkeit",
            "Ihrem Gegenüber anbieten. Dafür werden für den Bonus Minuten",
            "von Ihrer Prüfungszeit abgezogen, und Sie wählen in den",
            "nächsten 22 Schritten die Farbe jedes Teils selbst",
            "Ihr Gegenüber bietet für dieses Geschäft eine Anzahl Minuten,",
            "die zur eigenen Prüfungszeit addiert werden",
            "(Weiter drücken)"
        ]
    },
    dealOfferBuyer: {
        Hebrew: [
            "אם העסקה תצא לפועל, תבצע את 22 הצעדים הבאים ללא צורך",
            "לבחור צבע לחלקים. אם תציע ערך נמוך ממה שיבקש בן הזוג, לא",
            "תתבצע העסקה. לדוגמא: אם תציע לבן זוג שלך לקנות ממנו את",
            "היכולת ב-5 דקות, והעסקה תתקבל, ותבצע את שלב המבחן",
            "ב-18 דקות, הזמן הסופי שלך לצורך חישוב הבונוס יהיה 23 דקות",
            "רשום בכמה דקות תהיה מוכן לקנות את היכולת הזאת"
        ],
        English: [
            "If the deal is made, you do the next 22 steps without having",
            "to choose colors. If you offer less than your partner asks,",
            "there is no deal. Example: you offer to buy the ability for",
            "5 minutes, the deal is made, and you finish the exam stage in",
            "18 minutes: your final time for the bonus is 23 minutes",
            "Enter how many minutes you would pay for this ability"
        ],
        German: [
            "Kommt das Geschäft zustande, müssen Sie in den nächsten 22",
            "Schritten keine Farben wählen. Bieten Sie weniger, als Ihr",
            "Gegenüber verlangt, gibt es kein Geschäft. Beispiel: Sie",
            "kaufen für 5 Minuten und brauchen 18 Minuten für die Prüfung:",
            "Ihre Endzeit für den Bonus beträgt 23 Minuten",
            "Für wie viele Minuten würden Sie die Fähigkeit kaufen?"
        ]
    },
    dealOfferSeller: {
        Hebrew: [
            "אם העסקה תצא לפועל, תבצע את 22 הצעדים הבאים כאשר עליך גם",
            "לבחור צבע לחלקים. אם תבקש ערך גבוה ממה שיציע בן הזוג, לא ",
            "תתבצע העסקה. לדוגמא: אם תציע לבן הזוג שלך לקנות ממך את היכולת",
            " ב-5 דקות, והעסקה תתקבל, ותבצע  את שלב המבחן ב-23 דקות, הזמן",
            "הסופי שלך לצורך חישוב הבונוס יהיה 18 דקות",
            "רשום בכמה דקות תהיה מוכן למכור את היכולת הזאת"
        ],
        English: [
            "If the deal is made, you also have to choose the colors in",
            "the next 22 steps. If you ask for more than your partner",
            "offers, there is no deal. Example: you offer to sell the ability",
            "for 5 minutes, the deal is made, and you finish the exam stage",
            "in 23 minutes: your final time for the bonus is 18 minutes",
            "Enter for how many minutes you would sell this ability"
        ],
        German: [
            "Kommt das Geschäft zustande, müssen Sie in den nächsten 22",
            "Schritten auch die Farben wählen. Verlangen Sie mehr, als Ihr",
            "Gegenüber bietet, gibt es kein Geschäft. Beispiel: Sie",
            "verkaufen für 5 Minuten und brauchen 23 Minuten für die",
            "Prüfung: Ihre Endzeit für den Bonus beträgt 18 Minuten",
            "Für wie viele Minuten würden Sie die Fähigkeit verkaufen?"
        ]
    },
    waitForPairAnswer: {
        Hebrew: "יש להמתין לתשובת בן הזוג",
        English: "Please wait for your partner's answer",
        German: "Bitte warten Sie auf die Antwort Ihres Gegenübers"
    },
    pairNotConnected: {
        Hebrew: "שגיאה: בן הזוג אינו מחובר",
        English: "ERROR - other user is not connected",
        German: "FEHLER - Ihr Gegenüber ist nicht verbunden"
    },
    dealDoneSeller: {
        Hebrew: [
            "העסקה התבצעה, ירדו לך ",
            "{minutes}",
            "דקות מזמן המבחן לצורך חישוב הבונוס. ",
            "כעת ימשיכו 22 הצעדים הבאים",
            "לחץ המשך כדי להתחיל"
        ],
        English: [
            "The deal was made. For the bonus calculation,",
            "{minutes}",
            "minutes are taken off your exam time",
            "The next 22 steps will now follow",
            "Press Continue to start"
        ],
        German: [
            "Das Geschäft ist zustande gekommen. Für den Bonus werden",
            "{minutes}",
            "Minuten von Ihrer Prüfungszeit abgezogen",
            "Es folgen nun die nächsten 22 Schritte",
            "Drücken Sie Weiter, um zu beginnen"
        ]
    },
    dealDoneBuyer: {
        Hebrew: [
            "העסקה התבצעה, התווספו לך ",
            "{minutes}",
            "דקות לזמן המבחן לצורך חישוב הבונוס",
            "כעת ימשיכו 22 הצעדים הבאים",
            "לחץ המשך כדי להתחיל"
        ],
        English: [
            "The deal was made. For the bonus calculation,",
            "{minutes}",
            "minutes are added to your exam time",
            "The next 22 steps will now follow",
            "Press Continue to start"
        ],
        German: [
            "Das Geschäft ist zustande gekommen. Für den Bonus werden",
            "{minutes}",
            "Minuten zu Ihrer Prüfungszeit addiert",
            "Es folgen nun die nächsten 22 Schritte",
            "Drücken Sie Weiter, um zu beginnen"
        ]
    },
    dealNotDone: {
        Hebrew: [
            "העסקה לא התבצעה. כעת ימשיכו 22 הצעדים הבאים",
            "לחץ המשך כדי להתחיל"
        ],
        English: [
            "The deal was not made. The next 22 steps will now follow",
            "Press Continue to start"
        ],
        German: [
            "Kein Geschäft. Es folgen nun die nächsten 22 Schritte",
            "Drücken Sie Weiter, um zu beginnen"
        ]
    },

    /////////////////// GREEN SCREEN: EXAMS (not reached in the current flow) AND END //////////////////////////
    examA: {
        Hebrew: [
            "בשלב הבא יש לבנות מודל במינימום זמן",
            "מי שיסיים את הבנייה בשלב זה ובשלב",
            "הבא בזמן המהיר ביותר, יקבל בונוס",
            "נא לחצ/י המשך ואז הסתובב/י והתחל/י בבנייה"
        ],
        English: [
            "In the next stage, build a model in minimum time",
            "Whoever finishes building in this stage and the",
            "next one in the fastest time will get a bonus",
            "Press Continue, then turn around and start building"
        ],
        German: [
            "Bauen Sie nun ein Modell in möglichst kurzer Zeit",
            "Wer diese und die nächste Phase",
            "am schnellsten beendet, erhält einen Bonus",
            "Weiter drücken, dann umdrehen und mit dem Bauen beginnen"
        ]
    },
    examB: {
        Hebrew: [
            "הגעת לשלב האחרון בו יש לבנות שני מודלים במינימום זמן",
            "מי שיסיים את הבנייה של השלב הזה והשלב",
            " הקודם בזמן הקצר ביותר יקבל בונוס",
            "נא לחצ/י המשך ואז הסתובב/י והתחל/י בבנייה"
        ],
        English: [
            "In this last stage, build two models in minimum time",
            "Whoever finishes building in this stage and the",
            "previous one in the shortest time will get a bonus",
            "Press Continue, then turn around and start building"
        ],
        German: [
            "Letzte Phase: zwei Modelle in möglichst kurzer Zeit bauen",
            "Wer diese und die vorige Phase",
            "am schnellsten beendet, erhält einen Bonus",
            "Weiter drücken, dann umdrehen und mit dem Bauen beginnen"
        ]
    },
    lastScreen: {
        Hebrew: "תודה רבה. הורד את המשקפיים והחזר אותם לנסיין",
        English: [
            "Thank you very much",
            "Take off the headset and return it to the experimenter"
        ],
        German: [
            "Vielen Dank. Bitte nehmen Sie die Brille ab",
            "und geben Sie sie der Versuchsleitung zurück"
        ]
    }
};
