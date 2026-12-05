// ---------- הצעות מחיר ----------
// הצעה = פרטי לקוח + סעיפי שירות (כל סעיף ושורה עם ✓) + "האותיות הגדולות" + תנאי תשלום + נספחים.
// רק מה שמסומן נכנס למסמך המודפס. הנוסחים הם ברירת מחדל; את המחירים ממלאים בכל הצעה.
// משתמש בפונקציות ובנתונים מהקובץ הראשי (db, col, esc, js, uid, today, fail, goTab).

const QUOTE_STATUS = { draft: 'טיוטה', sent: 'נשלחה', approved: 'אושרה', rejected: 'נדחתה' };
const QUOTE_OPENING = 'בהמשך לשיחתנו ולאחר קבלת חומר רקע ראשוני, הנני מתכבד להעביר אליך הצעת מחיר לביצוע הפעולות עליהן דנו בשיחתנו.';

// במקום המחיר יש מקום ריק (___) שממלאים בכל הצעה.
// שורה היא טקסט או off('...') – שורה חלופית (ניסוח אחר / תוספת). בהצעה חדשה כל השורות מסומנות.
const BLANK = '___';
const off = text => ({ text, on: false });
const QUOTE_CATALOG = [
  { key: 'strategy', title: 'תכנית העבודה ואסטרטגיית הפעולה',
    text: 'עם קבלת פרטים משלימים תיערך ישיבת צוות מקצועית במשרדנו בהשתתפות חוקרים, עוקבים ומדובבים בעלי ניסיון ייעודי, לבניית דרכי פעולה אפשריות (דפ"א). בהמשך לכך נקיים פגישה עם הלקוח להצגת דרכי הפעולה ולתיאום ציפיות. לאחר קבלת החלטה ואישור מטעמכם, הצוותים המיומנים של משרדנו יחלו בביצוע המשימות בשטח.',
    lines: [] },
  { key: 'background', title: 'איתור, חקירת רקע ומידענות',
    text: 'במסגרת חקירה זו נפעל לקבל מידע אודות זהות הנבדק, נערוך בדיקה לגבי פועלו ודרכי ההתקשרות עימו, וכן בדיקת היתכנות ליצירת קשר ראשוני עם מקורבים אליו. חקירות אלו יבוצעו "מרחוק" (הצלבת מידע, חיפוש במאגרים ומידענות), ללא מגע עם הנבדק.',
    lines: [`חקירת רקע ומידענות: ${BLANK} ₪.`,
      off('במידה ותידרשנה חקירות פרונטליות או טלפוניות בכיסוי, שכר הטרחה יהיה כמפורט בסעיף החקירות בכיסוי.')] },
  { key: 'address', title: 'איתור כתובת',
    text: 'במסגרת חקירה זו נפעל לאתר כתובות רלוונטיות לפעילותו ולאורח חייו של הנבדק, כגון כתובת מגורים וכתובת משרד.',
    lines: [`איתור כל כתובת (ללא ביקור בכתובת וללא תיעוד): ${BLANK} ₪.`, `תיעוד בכתובת: ${BLANK} ₪.`] },
  { key: 'tracking', title: 'מעקבים',
    text: 'מעקבים אחר הנבדק במטרה לבחון ולתעד את התנהלותו, פעולותיו, עיסוקו וסביבת חייו, ולאסוף מידע אודות נחקרים פוטנציאליים מהם ניתן לדלות מידע רלוונטי. המעקב יבוצע ע"י שני חוקרים בעלי רישיון מטעם משרד המשפטים.',
    lines: ['מעקב ע"י צוות של שני חוקרים: ___ ₪ לשעה לצוות, וכן ___ ₪ לק"מ נסיעה לשני כלי הרכב.',
      'במידה ונדרש עוקב נוסף: ___ ₪ לשעה ו-___ ₪ לק"מ נסיעה.',
      off('מעקב ע"י שני חוקרים, בעדיפות לרכב + קטנוע: ___ ₪ לשעה ו-___ ₪ לק"מ נסיעה עבור כל עוקב.'),
      off('עלות כוללת של ___ ₪ עבור ___ ימי מעקב.'),
      'המחירים כוללים צילום תמונות ווידאו ו/או הקלטה קולית, לפי הצורך והיכולת.',
      off('בסיום הפעילות יופק דו"ח פעילות בליווי תמונות וסרטי וידאו.')] },
  // חקירות בכיסוי ודיבוב – סעיף אחד (פעילות דומה). שורות שחוזרות על עצמן בניסוח אחר מופיעות בלי ✓ כחלופה
  { key: 'cover', title: 'חקירות בכיסוי ודיבוב',
    text: 'הפעלת חוקר / מדובב מיומן הפועל בכיסוי מלא ליצירת קשר עם הנבדק ו/או עם נחקרים נוספים במעגליהם הטבעיים, העמקת האמון ודיבובם לצורך קבלת מידע, תוך תיעוד הפגישות.',
    // שורות המחיר שהיו כפולות בניסוח אחר אוחדו (כל אחת מופיעה פעם אחת); שאר השורות בניסוחן המקורי
    lines: ['הכנת סיפור הכיסוי ובדיקות שטח: ___ ₪.',
      'לאחר 2 פגישות יבחן הצוות את הממצאים. במידה ויידרשו פגישות נוספות, הנושא ייבחן בהתאם לצורך המבצעי.',
      'במסגרת החקירה נבנה סיפור כיסוי מותאם לצרכי דיבוב וקבלת מידע מהנבדק.',
      'גיוס והפעלת חוקר מיומן מהמגזר הרלוונטי, המנוסה בחקירות סמויות ובדיבוב, הפועל בכיסוי מלא ליצירת קשר עם היעד במעגליו הטבעיים (מבית הכנסת ועד ליצירת קשר עסקי).',
      'כל הוצאה נוספת הדרושה להשלמת הפעילות (כגון תשלום עבור נסיעה לא מתוכננת, הוצאות במסעדה או תשלום על שירות מהנבדק) תחויב בנוסף, לפי התיעוד.',
      'לאחר החיבור הראשוני תיערך פגישה נוספת לבחינת ההיתכנות, המשך הפעילות והתמחור.',
      'חיבור, פגישה ראשונה ויצירת מגע עם הנבדק (חקירה פרונטאלית בכיסוי): ___ ₪ לפגישה, ועוד ___ ₪ לק"מ נסיעה עד למקום הפגישה וחזרה (תהליך הדורש תכנון וזמן ממושך).',
      'פגישה נוספת עם אותו נחקר / עם הנבדק: ___ ₪ לפגישה (במידה ותידרש לצורך קבלת מידע נוסף או השלמת מידע).',
      'במידה ואדם אחר מגיע לפגישה במקום הנבדק: ___ ₪.',
      'במידה והאובייקט לא הגיע לפגישה שנקבעה והצוות ייאלץ לחזור ולהיפגש עם האובייקט במועד אחר: ___ ₪.',
      'חקירה פרונטאלית בכיסוי של נחקר נוסף באותו מעמד / של נחקרים אחרים: ___ ₪ לפגישה ראשונה, ___ ₪ לכל פגישה נוספת.',
      'חקירה טלפונית / שיחת טלפון בכיסוי: ___ ₪ לשיחה.',
      'במידה ויידרשו שני חוקרים למפגש עם הנבדק: תוספת של ___ ₪.',
      'הבאת איש מקצוע / מומחה לצורך הכיסוי והעמקת האמון: ___ ₪.'] },
  { key: 'cyber', title: 'סייבר ורשתות חברתיות',
    text: 'התחקות אחר פועלו של הנבדק ברשתות החברתיות, כניסה בכיסוי לקבוצות ולאתרים בהם הוא פעיל, והכרת הנבדק לעומק: משפחה, עסקים, סכסוכים, חובות ומחלוקות.',
    lines: ['התחקות ברשתות ואיתור סכסוכים ומחלוקות: ___ ₪.',
      'כניסה בכיסוי לקבוצות ויצירת קשר ראשוני עם הנבדקים: ___ ₪ (חקירה זו עשויה להימשך שבועות רבים).'] },
  { key: 'financial', title: 'חקירה כלכלית',
    text: 'בדיקת מצבו הכלכלי של הנבדק: נכסים (מקרקעין ורכבים), חברות ותאגידים בהם הוא בעל מניות או בעל תפקיד, עיקולים, תיקי הוצאה לפועל, הליכי חדלות פירעון וחובות, וכן איתור מקורות הכנסה.',
    lines: [`חקירה כלכלית מקיפה: ${BLANK} ₪.`, `איתור נכסים וחשבונות נוספים לפי הצורך: ${BLANK} ₪.`] },
  { key: 'sweep', title: 'בדיקת האזנות סתר',
    text: 'סריקה אלקטרונית מקצועית לאיתור אמצעי האזנה, מצלמות נסתרות ואמצעי מעקב (כגון GPS) בבית, במשרד או ברכב, וכן בדיקת הטלפון הנייד לאיתור תוכנות ריגול.',
    lines: [`סריקת משרד / דירה: ${BLANK} ₪.`, `סריקת רכב: ${BLANK} ₪.`, `בדיקת טלפון נייד: ${BLANK} ₪.`, 'בסיום הבדיקה יימסר דו"ח ממצאים.'] },
  { key: 'cameras', title: 'התקנת מצלמות סמויות',
    text: 'התקנה והפעלה של מצלמות ו/או אמצעי הקלטה סמויים, בהתאם לחוק ובמקום שבשליטת המזמין, לצורך תיעוד האירועים הרלוונטיים.',
    lines: [`התקנה והפעלה: ${BLANK} ₪.`, `השכרת ציוד: ${BLANK} ₪ ליום.`, `פירוק הציוד והעברת התיעוד: ${BLANK} ₪.`,
      off(`מצלמה סמויה לתיעוד כניסות ויציאות: ${BLANK} ₪ לשבוע.`)] },
  { key: 'police', title: 'שיתוף פעולה עם המשטרה',
    text: 'ריכוז הראיות שנאספו לתיק מסודר, ליווי המזמין בהגשת תלונה ותיאום מול גורמי האכיפה, לרבות העברת חומרים לפי הצורך.',
    lines: [`הכנת תיק ראיות וליווי בהגשת התלונה: ${BLANK} ₪.`, `ליווי מול גורמי האכיפה: ${BLANK} ₪ לשעה.`,
      off(`מתן עדות במשטרה על הפעילות: ${BLANK} ₪.`)] },
  { key: 'blockedNumber', title: 'איתור מספר חסוי',
    text: 'החוקר יתקין את התוכנה הייעודית בטלפון וישתמש בכרטיס SIM משוכפל של הלקוח. הטלפון יהיה ברשות החוקר 24/7 לצורך מעקב וקבלת שיחות לא מזוהות. לאחר קבלת השיחה, משרד החקירות ינסה לאתר את האדם המסתתר מאחורי המספר החסוי.',
    lines: [`שכפול המספר של הלקוח וחיבורו לטלפון זמני ולתוכנה הייעודית: ${BLANK} ₪.`,
      off(`הקמת חברת תקשורת זמנית, שכפול המספר וחיבורו לטלפון זמני ולתוכנה: ${BLANK} ₪ לחודש הראשון, ${BLANK} ₪ לכל חודש נוסף.`),
      'רכישת טלפון זמני או קבלת טלפון זמני מהלקוח – לפי עלות הטלפון.',
      `זמינות קבועה יומיומית למענה לשיחות לא מזוהות: ${BLANK} ₪ ליום.`,
      `שיחת דיבוב מול המקור המאיים: ${BLANK} ₪.`,
      `שיוך המספר החסוי לאדם המאיים: ${BLANK} ₪ (אם מדובר בכרטיס פרי-פייד, לא תמיד ניתן לאתר את בעל המספר).`,
      `מתן עדות במשטרה על הפעילות והאיתור: ${BLANK} ₪.`] },
  { key: 'report', title: 'דו"ח חקירה',
    text: 'בסיום החקירה ועם תשלום יתרת החוב יימסר למזמין דו"ח מסכם, בצירוף התיעוד (תמונות, הקלטות וסרטונים).',
    lines: [] },
];

// "האותיות הגדולות" – on: מסומן כברירת מחדל. {origin} = מוצא הנסיעות מפרטי המשרד
const QUOTE_TERMS = [
  { on: true, text: 'המחירים הנ"ל אינם כוללים מע"מ.' },
  { on: true, text: 'יציאה לפעילות מעקב מותנית במינימום 5 שעות.' },
  { on: true, text: 'שעות פעילות ונסיעות יחושבו מ{origin} וחזרה.' },
  { on: true, text: 'ביטול מעקב פחות מ-12 שעות לפני מועדו יחויב בתשלום 5 שעות מעקב.' },
  { on: true, text: 'המחירים הנ"ל אינם כוללים הוצאות נדרשות כגון חניה, כבישי אגרה ומסעדות (בכפוף להצגת קבלות).' },
  { on: true, text: 'מחיר שעת מעקב הינו ליום חול. בשבת (מכניסת שבת ועד יום א\' ב-6:00) 150%, ובחגים 200%.' },
  { on: true, text: 'עדות בבית משפט – ___ ₪ לחוקר.' },
  { on: false, text: 'חתימה על תצהיר ו/או הכנה לפני משפט – ___ ₪.' },
  { on: false, text: 'במקרה של הרחבת החקירה ו/או בקשה לחקירות נוספות, ייקבע מחיר בנפרד ומראש, בטרם תחילת הפעילות.' },
  { on: false, text: 'חומר החקירה יוותר בידי משרד החקירות עד לפירעון הסופי וגמר החשבון.' },
  { on: false, text: 'שעות הפעילות – מהבוקר ועד השכבה.' },
  { on: true, text: 'מיותר לציין כי החקירות תבוצענה במסגרת החוק בלבד.' },
  { on: false, text: 'החקירות יבוצעו תוך הקפדה יתרה על כללי האתיקה והדין הישראלי, ותחת הקלטות אודיו ווידאו במידת האפשר.' },
  { on: true, text: 'לתשומת לב המזמין, על פי חוק חוקרים פרטיים, חוקר פרטי לא יקבל ולא יתנה את שכרו בכפוף לתוצאות החקירה.' },
];
const QUOTE_PAYMENT = [
  { on: true, text: 'הפעילות תתבצע לאחר העברת מקדמה על סך ___ ₪ פלוס מע"מ, בהעברה בנקאית.' },
  { on: false, text: 'הפעילות תתבצע לאחר העברת 50% מהעלות הצפויה כמקדמה, בהעברה בנקאית.' },
  { on: false, text: 'מעקבים – מקדמה בכל יום מעקב על סך ___ ₪, ותשלום היתרה בסיום יום הפעילות.' },
  { on: false, text: 'יתרת התשלום תשולם לא יאוחר מ-3 ימי עסקים מיום קבלת דו"ח החקירה.' },
  { on: false, text: 'תחילת העבודה מותנית בתשלום מראש של 50%, והיתרה תוך 7 ימי עסקים מיום קבלת דו"ח החקירה.' },
  { on: false, text: 'התשלום יתבצע לא יאוחר מ-30 ימי עסקים מיום קבלת דו"ח החקירה.' },
  { on: false, text: 'מעקבים – תשלום משוער מראש עבור כל יום מעקב. השלמת התשלום ומקדמה עבור יום מעקב נוסף הם תנאי לביצוע יום המעקב הנוסף.' },
  { on: false, text: 'חקירות בכיסוי – 50% מקדמה לפני החקירות, והשלמת התשלום תוך 48 שעות מיום קבלת דו"ח החקירה.' },
  { on: false, text: 'תשלום מראש של 50%, כל חודש בחודשו. היתרה תשולם עם מתן הדו"ח הסופי.' },
  { on: false, text: 'תשלום מראש.' },
];
// חוזה העבודה – נספח עם חתימת המזמין. {office} = שם המשרד מפרטי המשרד
const CONTRACT_CLAUSES = [
  'מבצע החקירה בפועל ייחשב משרד החקירות {office} ו/או מי שימונה על ידו (להלן: "משרד החקירות").',
  'המזמין יהא האדם או הישות ששמו יצוין בחוזה זה כמזמין העבודה (להלן: "המזמין"). בכל מקרה אחר, האדם החתום על הזמנה זו מתחייב אישית בכל האחריות הנובעת מההזמנה.',
  'המזמין מתחייב למסור למשרד החקירות את כל המידע שברשותו הנוגע לנושא החקירה ולעצם ביצועה, כולל כל מידע שנאסף על ידי משרד חקירות ו/או גוף אחר, ולעדכן את מבצע החקירה בכל פרט נוסף שייוודע לו במהלך החקירה.',
  'משרד החקירות לא יבצע חקירה לגבי מקרה שנידון בבית משפט ו/או נמצא בחקירה משטרתית, כאשר עצם החקירה תהווה עבירה על החוק.',
  'במידה ובמהלך החקירה יתברר כי הפרטים שמסר המזמין אינם נכונים ו/או שהזמנת העבודה מיועדת למטרה בלתי חוקית, יהא משרד החקירות זכאי להפסיק את ביצוע העבודה, ויהא זכאי למלוא השכר המוסכם עד לרגע הפסקת העבודה.',
  'המזמין מתחייב למסור למשרד החקירות את כל הידוע לו בדבר כל סיכון אפשרי עקב ביצוע העבודה, לרבות סיכונים הנוגעים להליכים משפטיים.',
  'המזמין מקנה למבצע החקירה את הסמכות המלאה להחליט בדבר שיטת ניהול העבודה, ומוותר מראש על כל טענה לפיה ניתן היה להשיג בניהול אחר של העבודה מידע אחר מזה שהושג בפועל.',
  'המזמין או מי מטעמו לא יבצע במקביל לעבודה כל פעולה בנושא מיוזמתו ושלא בידיעת משרד החקירות.',
  'משרד החקירות אינו מתחייב לדווח למזמין על הדרכים, האמצעים או המקורות ששימשו להשגת המידע.',
  'משרד החקירות יספק את המידע כפי שמצא בעת ביצוע העבודה, ואין לו מחויבות לספק למזמין מידע כפי ציפיותיו. בחילוקי דעות לגבי נכונות דו"ח העבודה תקבע גרסת משרד החקירות, אלא אם המזמין המציא השגות מוכחות אחרות.',
  'החתום על חוזה זה מטעם המזמין יהא אחראי וערב באופן אישי לתשלום עבור ביצוע העבודה.',
  'במידה והמזמין אינו עומד בהתחייבותו הכספית, יהא משרד החקירות זכאי לעכב ו/או להפסיק את ביצוע העבודה, ויהא זכאי לתשלום יחסי בהתאם לעבודה שבוצעה.',
  'במידה והחקירה כוללת מעקבים, הפסקת מעקב עקב ניתוק קשר עם האובייקט, קושי טכני או שיקול דעת משרד החקירות, תחייב את המזמין בהוצאות עד לשלב ההפסקה ועד לחזרת החוקרים למשרד.',
  'רישומי משרד החקירות בכל הנוגע להוצאות, לשעות העבודה ולמרחקי הנסיעה יחייבו את המזמין לכל דבר ועניין.',
  'המזמין מצהיר כי הזמנת העבודה היא למטרות שאינן פליליות ו/או שאינן לצורך ביצוע עבירה, וכי ידוע לו שאם יעלה חשד מבוסס לעבירה פלילית, משרד החקירות יהא רשאי לפנות לגורמים המתאימים וליידעם בנושא.',
  'המזמין מצהיר כי לא קיים משרד חקירות אחר שמטפל, נכון להיום, בנושא חקירה זו, וכי לא קיימת מחלוקת כספית או אחרת עם משרד חקירות אחר שטיפל בה.',
];
const RETURN_CLAUSE = 'כמתבקש על פי החוק*, אנו מחזירים לכם בזאת את כל המסמכים ו/או האישורים ו/או התמונות ו/או קבצי האודיו ו/או קבצי הווידאו ו/או כל מידע אחר שנמסר לנו, בין שבכתב, בין שבדפוס ובין שבכל מדיה אחרת. כמו כן, אנו מצרפים לדו"ח את כל חומר החקירה והראיות המקוריים שנאספו על ידינו במהלך החקירה.';
const RETURN_NOTE = '* חוק חוקרים פרטיים – פרק ג\', חובת החזקת מסמכים וחומר – סעיף 15א.';
const CONFIDENTIAL_CLAUSE = 'כל האינפורמציה הנמסרת על ידינו מיועדת, באופן הסודי ביותר, אך ורק עבור המזמין לבדו, והמזמין יהיה אחראי לכל תוצאה ו/או נזק העלולים להיגרם מחמת השימוש באינפורמציה או גילויה לאחרים. האינפורמציה אינה מבוססת תמיד על עובדות חותכות, אלא בנויה על ידיעות שנאספו על ידי חוקרים פרטיים.';
const CLOSING = 'תודה על ההזדמנות להגיש הצעת מחיר לתיק חקירה זה. אנו מצפים להשלים את תיק החקירה לשביעות רצונך.';
const PS = 'נ.ב. אם ברצונך לדון בפרטים הכלולים בהצעת מחיר זו, בתנאי התשלום, או אם דרוש לך מידע נוסף, אנא צור קשר טלפוני.';

// פרטי המשרד לכותרת ההצעה – פרופיל נפרד להצעות שלי ולהצעות עם אלון
const OFFICE_FIELDS = [
  ['name', 'שם המשרד'], ['subtitle', 'תיאור (למשל: חקירות ושירותי מידע)'], ['license', 'מספר רישיון / ח.פ.'],
  ['phone', 'טלפון'], ['email', 'אימייל'], ['address', 'כתובת'], ['origin', 'מוצא הנסיעות (עיר)'],
  ['bank', 'פרטי חשבון להעברה'], ['signer', 'שם החותם'], ['signerTitle', 'תפקיד החותם'],
];
const officeOf = owner => (db.settings.find(d => d.id === 'office') || {})[owner] || {};
const fill = (s, o) => s.replace('{origin}', o.origin || 'המשרד').replace('{office}', o.name || '');

let qDraft = null, qId = null; // ההצעה שבעריכה

function nextQuoteNumber() {
  return Math.max(1000, ...db.quotes.map(q => parseInt(q.number) || 0)) + 1;
}
function newQuote(owner) {
  const o = officeOf(owner);
  return {
    number: String(nextQuoteNumber()), date: today(), owner, status: 'draft',
    client: '', subject: '', opening: QUOTE_OPENING, goals: '',
    targetOn: false, target: { name: '', address: '', phone: '' },
    sections: QUOTE_CATALOG.map(s => ({ key: s.key, title: s.title, enabled: false, text: s.text,
      lines: s.lines.map(l => ({ text: typeof l === 'string' ? l : l.text, enabled: true })) })),
    planOn: false, plan: '',
    // כל השורות פתוחות (מסומנות) בהצעה חדשה; מורידים ✓ ממה שלא רלוונטי
    terms: QUOTE_TERMS.map(t => ({ text: fill(t.text, o), enabled: true })),
    payment: QUOTE_PAYMENT.map(t => ({ text: t.text, enabled: true })),
    bankOn: true, closingOn: true, confidentialOn: false, returnOn: false, contractOn: false
  };
}
const clone = o => JSON.parse(JSON.stringify(o));

// ---------- רשימת ההצעות ----------
const quotesSec = document.getElementById('quotes');
quotesSec.innerHTML = `
  <div class="qlist">
    <div class="toolbar">
      <h2>הצעות מחיר</h2>
      <input id="qSearch" placeholder="חיפוש לקוח או נושא...">
      <button class="btn" onclick="openOfficeForm()">פרטי המשרד</button>
      <button class="btn primary" onclick="openQuoteTab('new=mine')">+ הצעת מחיר חדשה</button>
      <button class="btn primary" onclick="openQuoteTab('new=alon')">+ הצעה חדשה עם אלון</button>
    </div>
    <div class="card"><div class="table-wrap"><table id="qTable"></table></div></div>
  </div>
  <div id="qEditor" hidden></div>`;
document.getElementById('qSearch').oninput = () => renderQuotes();

function renderQuotes() {
  if (qId !== null || qDraft) return; // לא מרנדרים מחדש באמצע עריכה
  const q = document.getElementById('qSearch').value.trim().toLowerCase();
  const list = db.quotes.filter(x => !q || [x.client, x.subject, x.number].join(' ').toLowerCase().includes(q))
    .sort((a, b) => (b.date || '').localeCompare(a.date || '') || (parseInt(b.number) || 0) - (parseInt(a.number) || 0));
  const t = document.getElementById('qTable');
  if (!list.length) {
    t.innerHTML = `<tr><td class="empty">${db.quotes.length ? 'לא נמצאו הצעות' : 'עדיין אין הצעות מחיר. לחצו "+ הצעת מחיר חדשה"'}</td></tr>`;
    return;
  }
  t.innerHTML = '<tr><th>מס\'</th><th>תאריך</th><th>לקוח</th><th>הנדון</th><th>בשם</th><th>שירותים</th><th>סטטוס</th><th></th></tr>' +
    list.map(x => `<tr>
      <td>${esc(x.number)}</td>
      <td>${fmtDate(x.date)}</td>
      <td><b>${esc(x.client)}</b></td>
      <td class="wrap">${esc(x.subject)}</td>
      <td>${x.owner === 'alon' ? 'עם אלון' : 'שלי'}</td>
      <td class="wrap" style="font-size:13px">${esc((x.sections || []).filter(s => s.enabled).map(s => s.title).join(' · '))}</td>
      <td><span class="badge ${x.status === 'approved' ? 'open' : ''}">${QUOTE_STATUS[x.status] || ''}</span></td>
      <td><button class="link" onclick="openQuoteTab('id=' + encodeURIComponent(${js(x.id)}))">עריכה</button>
          <button class="link" onclick="printQuote(${js(x.id)})">הדפסה / PDF</button>
          <button class="link" onclick="openQuoteTab('dup=' + encodeURIComponent(${js(x.id)}))">שכפול</button>
          <button class="link danger" onclick="deleteQuote(${js(x.id)})">מחיקה</button></td>
    </tr>`).join('');
}

function deleteQuote(id) {
  const x = db.quotes.find(q => q.id === id);
  if (!confirm(`למחוק את הצעת המחיר מס' ${x.number}?`)) return;
  col('quotes').doc(id).delete().catch(fail);
}
function duplicateQuote(id) {
  const { id: _, ...x } = clone(db.quotes.find(q => q.id === id));
  editQuote(null, x.owner, { ...x, number: String(nextQuoteNumber()), date: today(), status: 'draft' });
}

// שורות שהוסרו מהתבנית – נמחקות גם מהצעות שכבר נשמרו (פעם אחת, בטעינת הדף)
const REMOVED_LINES = [/^חקירות פרונטאליות וטלפוניות בכיסוי – מחיר כולל/];
// שורות שנוסחו מחדש – הנוסח הישן מוחלף בחדש גם בהצעות שנשמרו
const REWORDED_LINES = { 'עלות הפעילות עצמה (כגון תשלום עבור נסיעה או שירות מהנבדק) תחויב בנוסף, לפי התיעוד.': 'כל הוצאה נוספת הדרושה להשלמת הפעילות (כגון תשלום עבור נסיעה לא מתוכננת, הוצאות במסעדה או תשלום על שירות מהנבדק) תחויב בנוסף, לפי התיעוד.' };
function purgeRemovedLines() {
  db.quotes.forEach(q => {
    let changed = false;
    (q.sections || []).forEach(s => {
      (s.lines || []).forEach(l => { const t = String(l.text || '').trim(); if (REWORDED_LINES[t]) { l.text = REWORDED_LINES[t]; changed = true; } });
      const kept = (s.lines || []).filter(l => !REMOVED_LINES.some(r => r.test(String(l.text || '').trim())));
      if (kept.length !== (s.lines || []).length) { s.lines = kept; changed = true; }
    });
    if (changed) { const { id, ...data } = q; col('quotes').doc(id).set(data).catch(fail); }
  });
}

// כל הצעה נפתחת בלשונית משלה: quote.html?new=mine|alon, ?id=..., ?dup=...
function openQuoteTab(params) { window.open('quote.html?' + params, '_blank'); }
function openFromUrl() {
  const p = new URLSearchParams(location.search);
  const id = p.get('id'), dup = p.get('dup'), owner = p.get('new');
  if (owner === 'mine' || owner === 'alon') editQuote(null, owner);
  else if (id && db.quotes.some(q => q.id === id)) editQuote(id);
  else if (dup && db.quotes.some(q => q.id === dup)) duplicateQuote(dup);
}

// ---------- עורך ההצעה ----------
function editQuote(id, owner, preset) {
  qId = id || null;
  qDraft = id ? clone(db.quotes.find(q => q.id === id)) : (preset || newQuote(owner));
  delete qDraft.id;
  document.title = `הצעת מחיר ${qDraft.number}`;
  document.querySelector('#quotes .qlist').hidden = true;
  document.getElementById('qEditor').hidden = false;
  renderQuoteEditor();
  window.scrollTo(0, 0);
}
function closeQuoteEditor() {
  qId = null; qDraft = null;
  if (location.search) history.replaceState(null, '', 'quote.html'); // הלשונית עוברת לרשימת ההצעות
  document.title = 'הצעות מחיר';
  document.querySelector('#quotes .qlist').hidden = false;
  document.getElementById('qEditor').hidden = true;
  renderQuotes();
}

// שדה שמתעדכן ישירות ב-qDraft לפי data-path (למשל sections.2.lines.0.text)
const qInput = (path, value, attrs = '') => `<input data-path="${path}" value="${esc(value)}" ${attrs}>`;
const qArea = (path, value, rows = 3) => `<textarea data-path="${path}" rows="${rows}">${esc(value)}</textarea>
  <div class="ai-row">${aiBtn(path)}</div>`;
const qCheck = (path, on, rerender = true) => `<input type="checkbox" data-path="${path}" ${on ? 'checked' : ''} ${rerender ? 'data-rerender="1"' : ''}>`;

// רשימת שורות עם ✓ (שורות מחיר, אותיות גדולות, תנאי תשלום)
function qLines(path, lines, addLabel) {
  return `<div class="qlines" data-list="${path}">${lines.map((l, i) => `
      <div class="qline ${l.enabled ? '' : 'off'}" data-row="${i}">
        ${DRAG}
        ${qCheck(`${path}.${i}.enabled`, l.enabled)}
        ${qInput(`${path}.${i}.text`, l.text, 'placeholder="כתבו כאן..." autocomplete="off"')}
        ${aiBtn(`${path}.${i}.text`, true)}
        <button type="button" class="link danger" onclick="qRemove('${path}', ${i})" title="מחיקת השורה">✕</button>
      </div>`).join('')}
    <button type="button" class="link" onclick="qAdd('${path}')">+ ${addLabel}</button></div>`;
}
const getPath = path => path.split('.').reduce((o, k) => o[k], qDraft);
function qRemove(path, i) { getPath(path).splice(i, 1); renderQuoteEditor(); }

// גרירה: לוחצים לחיצה ממושכת על ☰ וגוררים את השורה (או הסעיף) למעלה או למטה.
// עובד בעכבר ובמגע; ההצעה מודפסת לפי הסדר החדש.
const DRAG = '<span class="qdrag" title="לחיצה קבועה וגרירה למעלה או למטה">☰</span>';
function startDrag(e) {
  const handle = e.target.closest('.qdrag');
  if (!handle) return;
  const row = handle.closest('[data-row]'), box = row.parentElement;
  e.preventDefault();
  row.classList.add('dragging');
  const rowsOf = () => [...box.children].filter(el => el.hasAttribute('data-row'));
  const after = rowsOf().at(-1).nextElementSibling; // מה שבא אחרי השורות (כפתור "+ שורה")
  const move = ev => {
    // גלילה אוטומטית ליד קצה המסך
    if (ev.clientY < 60) window.scrollBy(0, -14);
    else if (ev.clientY > innerHeight - 60) window.scrollBy(0, 14);
    const target = rowsOf().find(r => r !== row && ev.clientY < r.getBoundingClientRect().top + r.offsetHeight / 2);
    box.insertBefore(row, target || after);
  };
  // מאזינים לכל הדף (לא לידית): הזזת השורה בדף מנתקת "תפיסה" של הידית עצמה
  const end = () => {
    document.removeEventListener('pointermove', move);
    document.removeEventListener('pointerup', end);
    document.removeEventListener('pointercancel', end);
    row.classList.remove('dragging');
    const order = rowsOf().map(r => +r.dataset.row);
    if (order.every((v, i) => v === i)) return; // לא זז
    const path = box.dataset.list, list = getPath(path), moved = order.map(i => list[i]);
    list.splice(0, list.length, ...moved);
    renderQuoteEditor();
    document.getElementById('qSaved').textContent = 'יש שינויים שלא נשמרו';
  };
  document.addEventListener('pointermove', move);
  document.addEventListener('pointerup', end);
  document.addEventListener('pointercancel', end);
}
document.getElementById('qEditor').addEventListener('pointerdown', startDrag);
function qAdd(path) { getPath(path).push({ text: '', enabled: true }); renderQuoteEditor(); }
function qAddSection() {
  qDraft.sections.push({ key: 'custom', title: 'סעיף נוסף', enabled: true, text: '', lines: [{ text: '', enabled: true }] });
  renderQuoteEditor();
}
function qRemoveSection(i) { qDraft.sections.splice(i, 1); renderQuoteEditor(); }

// הצעות שנוצרו מהתבנית הישנה כוללות סכומים – מחליפים כל סכום במקום ריק (___), והשורות עצמן נשארות
const AMOUNT = /\d[\d,]*(\.\d+)?(?=\s*(₪|ש"ח))/g;
const hasPrices = q => /\d[\d,]*(\.\d+)?\s*(₪|ש"ח)/.test(JSON.stringify([q.sections.map(s => s.lines), q.terms, q.payment]));
function stripPrices() {
  if (!confirm('להחליף את כל הסכומים בהצעה במקום ריק (___)? השורות עצמן יישארו.')) return;
  const blank = lines => lines.forEach(l => l.text = l.text.replace(AMOUNT, '___'));
  qDraft.sections.forEach(s => blank(s.lines));
  blank(qDraft.terms);
  blank(qDraft.payment);
  renderQuoteEditor();
  document.getElementById('qSaved').textContent = 'יש שינויים שלא נשמרו';
}

function renderQuoteEditor() {
  const q = qDraft, el = document.getElementById('qEditor');
  const opt = (v, cur, label) => `<option value="${v}" ${v === cur ? 'selected' : ''}>${label}</option>`;
  el.innerHTML = `
    <div class="toolbar no-print">
      <button class="btn" onclick="closeQuoteEditor()">חזרה לרשימה</button>
      <h2>${qId ? 'עריכת הצעת מחיר' : 'הצעת מחיר חדשה'} ${q.owner === 'alon' ? '– עם אלון' : ''}</h2>
      <span id="qSaved" class="muted"></span>
      <button class="btn" onclick="previewQuote()">תצוגה והדפסה</button>
      ${hasPrices(q) ? `<button class="btn" onclick="stripPrices()">ריקון הסכומים</button>` : ''}
      ${qId && q.status === 'approved' ? `<button class="btn" onclick="quoteToProject()">פתיחת פרוייקט מההצעה</button>` : ''}
      <button class="btn primary" onclick="saveQuote()">שמירה</button>
    </div>

    <div class="card">
      <div class="qgrid">
        <div class="field"><label>מס' הצעה</label>${qInput('number', q.number)}</div>
        <div class="field"><label>תאריך</label>${qInput('date', q.date, 'type="date"')}</div>
        <div class="field"><label>סטטוס</label><select data-path="status">${Object.entries(QUOTE_STATUS).map(([k, l]) => opt(k, q.status, l)).join('')}</select></div>
        <div class="field"><label>בשם</label><select data-path="owner" data-rerender="1">${opt('mine', q.owner, 'הפרטים שלי')}${opt('alon', q.owner, 'עם אלון')}</select></div>
      </div>
      <div class="two">
        <div class="field"><label>לכבוד (שם הלקוח)</label>${qInput('client', q.client, 'autocomplete="off"')}</div>
        <div class="field"><label>הנדון</label>${qInput('subject', q.subject, 'placeholder="למשל: הצעת מחיר לביצוע דיבוב" autocomplete="off"')}</div>
      </div>
      <div class="field"><label>פתיחה</label>${qArea('opening', q.opening, 2)}</div>
      <div class="field"><label>מטרות החקירה כפי שהוצגו לנו</label>${qArea('goals', q.goals, 3)}</div>
      <label class="qtoggle">${qCheck('targetOn', q.targetOn)} פרטי הנבדק</label>
      ${q.targetOn ? `<div class="qgrid">
        <div class="field"><label>שם</label>${qInput('target.name', q.target.name, 'autocomplete="off"')}</div>
        <div class="field"><label>כתובת</label>${qInput('target.address', q.target.address, 'autocomplete="off"')}</div>
        <div class="field"><label>טלפון</label>${qInput('target.phone', q.target.phone, 'autocomplete="off"')}</div>
      </div>` : ''}
    </div>

    <h3>השירותים – מסמנים ✓ את מה שנכלל בהצעה</h3>
    <div data-list="sections">${q.sections.map((s, i) => `
      <div class="card qsection ${s.enabled ? 'on' : ''}" data-row="${i}">
        <div class="qsec-head">
          ${DRAG}
          <label class="qtoggle big">${qCheck(`sections.${i}.enabled`, s.enabled)} ${esc(s.title)}</label>
        </div>
        ${s.enabled ? `
          <div class="field"><label>כותרת הסעיף</label>${qInput(`sections.${i}.title`, s.title)}</div>
          <div class="field"><label>תיאור</label>${qArea(`sections.${i}.text`, s.text, 3)}</div>
          <label class="hint">שורות מחיר – ממלאים את המחיר במקום ה-___ (רק המסומנות ייכנסו להצעה)</label>
          ${qLines(`sections.${i}.lines`, s.lines, 'שורה')}
          ${s.key === 'custom' ? `<button type="button" class="link danger" onclick="qRemoveSection(${i})">מחיקת הסעיף</button>` : ''}` : ''}
      </div>`).join('')}<span class="qlist-end"></span></div>
    <button class="btn" onclick="qAddSection()" style="margin-bottom:16px">+ סעיף חופשי</button>

    <div class="card">
      <label class="qtoggle big">${qCheck('planOn', q.planOn)} תוכנית העבודה / שלבים</label>
      ${q.planOn ? `<div class="field"><label>שלב בכל שורה</label>${qArea('plan', q.plan, 4)}</div>` : ''}
    </div>

    <div class="card">
      <h3 style="margin-top:0">האותיות הגדולות</h3>
      ${qLines('terms', q.terms, 'תנאי')}
    </div>
    <div class="card">
      <h3 style="margin-top:0">תנאי תשלום</h3>
      ${qLines('payment', q.payment, 'תנאי תשלום')}
      <label class="qtoggle">${qCheck('bankOn', q.bankOn, false)} להוסיף את פרטי החשבון להעברה (מ"פרטי המשרד")</label>
    </div>
    <div class="card">
      <h3 style="margin-top:0">סיום ונספחים</h3>
      <label class="qtoggle">${qCheck('closingOn', q.closingOn, false)} פסקת תודה, חתימה ונ.ב.</label>
      <label class="qtoggle">${qCheck('confidentialOn', q.confidentialOn, false)} סעיף סודיות המידע</label>
      <label class="qtoggle">${qCheck('returnOn', q.returnOn, false)} סעיף החזרת מסמכים (חוק חוקרים פרטיים, סעיף 15א)</label>
      <label class="qtoggle">${qCheck('contractOn', q.contractOn, false)} חוזה העבודה + אישור וחתימת המזמין (בעמוד נפרד)</label>
    </div>
    <div class="toolbar">
      <button class="btn primary" onclick="saveQuote()">שמירה</button>
      <button class="btn" onclick="previewQuote()">תצוגה והדפסה</button>
    </div>`;
}
// כל שינוי בשדה נשמר ב-qDraft; סימון/ביטול ✓ מצייר מחדש (כדי לפתוח/לסגור סעיף)
function onQuoteField(e) {
  const p = e.target.dataset.path;
  if (!p || !qDraft) return;
  const keys = p.split('.'), last = keys.pop(), obj = keys.reduce((o, k) => o[k], qDraft);
  obj[last] = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
  if (e.target.dataset.rerender && e.type === 'change') renderQuoteEditor();
  document.getElementById('qSaved').textContent = 'יש שינויים שלא נשמרו';
}
document.getElementById('qEditor').addEventListener('input', onQuoteField);
document.getElementById('qEditor').addEventListener('change', onQuoteField);

function saveQuote() {
  const id = qId || uid();
  col('quotes').doc(id).set(clone(qDraft)).catch(fail);
  qId = id;
  history.replaceState(null, '', 'quote.html?id=' + encodeURIComponent(id)); // רענון הלשונית יחזיר לאותה הצעה
  const s = document.getElementById('qSaved');
  if (s) s.textContent = 'נשמר ✓';
}

// הצעה שאושרה → פרוייקט חדש עם שם, לקוח וסוג (שלי / עם אלון)
// נפתח בתוכנת ניהול העסק בלשונית חדשה, עם טופס פרוייקט ממולא
function quoteToProject() {
  const q = qDraft;
  const p = new URLSearchParams({ newProject: q.owner, name: q.subject.replace(/^הצעת מחיר\s*(ל|–|-)?\s*/, '') || q.client, client: q.client });
  window.open('./?' + p, '_blank');
}

// ---------- פרטי המשרד ----------
const officeDlg = document.createElement('dialog');
officeDlg.id = 'officeDlg';
officeDlg.innerHTML = `<form method="dialog" id="officeForm">
    <h3>פרטי המשרד לכותרת ההצעה</h3>
    <div class="field"><label>הפרטים עבור</label><select name="profile"><option value="mine">הצעות שלי</option><option value="alon">הצעות עם אלון</option></select></div>
    ${OFFICE_FIELDS.map(([k, l]) => `<div class="field"><label>${l}</label><input name="${k}" autocomplete="off"></div>`).join('')}
    <hr style="border:none;border-top:1px solid var(--line);margin:14px 0">
    <div class="field"><label>מפתח Claude API – לכפתור "✨ ניסוח מקצועי" (משותף לכל ההצעות)</label>
      <input name="aiKey" type="password" autocomplete="off" placeholder="sk-ant-..." dir="ltr"></div>
    <p class="hint">המפתח נשמר בחשבון שלך בלבד (רק אתה יכול לקרוא אותו). מקבלים אותו ב-console.anthropic.com.</p>
    <div class="actions">
      <button class="btn primary" value="save">שמירה</button>
      <button class="btn" value="cancel" formnovalidate>ביטול</button>
    </div>
  </form>`;
document.body.appendChild(officeDlg);
const officeForm = officeDlg.querySelector('form');
let officeEdit = {};
function loadOfficeProfile() {
  const o = officeEdit[officeForm.elements.profile.value] || {};
  OFFICE_FIELDS.forEach(([k]) => officeForm.elements[k].value = o[k] || '');
}
function keepOfficeProfile(profile) {
  officeEdit[profile] = Object.fromEntries(OFFICE_FIELDS.map(([k]) => [k, officeForm.elements[k].value.trim()]));
}
function openOfficeForm() {
  const doc = db.settings.find(d => d.id === 'office') || {};
  officeEdit = { mine: { ...doc.mine }, alon: { ...doc.alon } };
  officeForm.elements.profile.value = 'mine';
  officeForm.elements.profile.dataset.prev = 'mine';
  loadOfficeProfile();
  officeForm.elements.aiKey.value = aiKey();
  officeDlg.showModal();
}
officeForm.elements.profile.onchange = e => {
  keepOfficeProfile(e.target.dataset.prev);
  e.target.dataset.prev = e.target.value;
  loadOfficeProfile();
};
officeForm.onsubmit = ev => {
  if (ev.submitter?.value !== 'save') return;
  keepOfficeProfile(officeForm.elements.profile.value);
  col('settings').doc('office').set(officeEdit).catch(fail);
  const key = officeForm.elements.aiKey.value.trim();
  if (key !== aiKey()) col('settings').doc('ai').set({ apiKey: key }).catch(fail);
};

// ---------- ✨ ניסוח מקצועי עם Claude ----------
// הקריאה ל-Claude נעשית מהדפדפן עם מפתח ה-API של המשתמש (נשמר במסמך settings/ai, שרק הוא יכול לקרוא).
// הספרייה הרשמית נטענת רק בלחיצה הראשונה.
const ANTHROPIC_SDK = 'https://cdn.jsdelivr.net/npm/@anthropic-ai/sdk@1.12.0/+esm';
const aiKey = () => (db.settings.find(d => d.id === 'ai') || {}).apiKey || '';
let claude = null, claudeKey = '';
async function getClaude() {
  const key = aiKey();
  if (!key) throw new Error('NO_KEY');
  if (!claude || claudeKey !== key) {
    const { default: Anthropic } = await import(ANTHROPIC_SDK);
    // המפתח של המשתמש עצמו, בדפדפן שלו – לא נשמר בקוד ולא בגיטהאב
    claude = new Anthropic({ apiKey: key, dangerouslyAllowBrowser: true });
    claudeKey = key;
  }
  return claude;
}
const REWRITE_SYSTEM = `אתה עורך לשון במשרד חקירות פרטיות בישראל, שמנסח הצעות מחיר ללקוחות.
המשתמש ישלח טקסט שכתב בעצמו בתוך <text>, ואת סוג השדה בהצעת המחיר.
נסח מחדש את הטקסט בעברית מקצועית, רשמית, ברורה וחד-משמעית, כפי שהיה מופיע בהצעת מחיר של משרד חקירות מקצועי.
כללים:
- שמור על כל העובדות, השמות, המספרים, הסכומים והמקומות הריקים (___) בדיוק כפי שהם. אל תוסיף מידע, הבטחות או פרטים שלא נכתבו.
- אם הטקסט הוא שורה אחת או משפט קצר, החזר שורה אחת או משפט קצר.
- השתמש במונחים מקצועיים מתחום החקירות (למשל: הנבדק / הנדון, מזמין העבודה, איסוף מידע, תיעוד) רק כשהם מתאימים לתוכן.
- החזר רק את הטקסט המנוסח, בלי הקדמה, בלי מרכאות ובלי הסברים.`;
async function rewriteText(text, fieldName) {
  const client = await getClaude();
  const response = await client.beta.messages.create({
    model: 'claude-opus-5-5',
    max_tokens: 16000,
    output_config: { effort: 'medium' },
    // אם Claude Opus 5.5 מסרב, מודל חלופי ממשיך אוטומטית
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    system: REWRITE_SYSTEM,
    messages: [{ role: 'user', content: `סוג השדה: ${fieldName}\n\n<text>\n${text}\n</text>` }],
  });
  if (response.stop_reason === 'refusal') throw new Error('REFUSAL');
  const out = response.content.filter(b => b.type === 'text').map(b => b.text).join('').trim();
  if (!out) throw new Error('EMPTY');
  return out;
}
// כפתור ✨ ליד שדה: מנסח, מחליף את הטקסט, ומשאיר "ביטול" שמחזיר את הנוסח הקודם
const aiBtn = (path, small) => `<button type="button" class="ai-btn ${small ? 'small' : ''}" onclick="aiRewrite('${path}', this)" title="ניסוח מקצועי וברור יותר עם Claude">✨${small ? '' : ' ניסוח מקצועי'}</button>`;
async function aiRewrite(path, btn) {
  const el = document.querySelector(`#qEditor [data-path="${path}"]`);
  const text = el.value.trim();
  if (!text) { alert('השדה ריק – כתבו קודם טקסט, ואז לחצו על ✨ כדי לנסח אותו.'); return; }
  const field = el.closest('.qsection')?.querySelector('.qsec-head label')?.textContent.trim()
    || el.closest('.field')?.querySelector('label')?.textContent.trim()
    || el.closest('.card')?.querySelector('h3')?.textContent.trim() || 'שדה בהצעת מחיר';
  const label = btn.innerHTML;
  btn.disabled = true; btn.innerHTML = '⏳ מנסח...';
  try {
    const out = await rewriteText(text, field);
    const before = el.value;
    el.value = out;
    el.dispatchEvent(new Event('input', { bubbles: true })); // נשמר בהצעה כמו הקלדה רגילה
    btn.nextElementSibling?.classList.contains('ai-undo') && btn.nextElementSibling.remove();
    const undo = document.createElement('button');
    undo.type = 'button'; undo.className = 'link ai-undo'; undo.textContent = 'ביטול הניסוח';
    undo.onclick = () => { el.value = before; el.dispatchEvent(new Event('input', { bubbles: true })); undo.remove(); };
    btn.after(undo);
  } catch (e) {
    if (e.message === 'NO_KEY') {
      if (confirm('כדי להשתמש בניסוח המקצועי צריך להזין מפתח Claude API ב"פרטי המשרד". לפתוח עכשיו?')) openOfficeForm();
    } else if (e.status === 401) alert('מפתח ה-API לא תקין. בדקו אותו ב"פרטי המשרד".');
    else if (e.status === 429) alert('יותר מדי בקשות ברגע זה. נסו שוב בעוד דקה.');
    else if (e.message === 'REFUSAL') alert('Claude לא ניסח את הטקסט הזה. אפשר לנסות לנסח אותו אחרת.');
    else alert('הניסוח נכשל: ' + (e.message || e));
  } finally { btn.disabled = false; btn.innerHTML = label; }
}

// ---------- המסמך להדפסה ----------
const printArea = document.createElement('div');
printArea.id = 'printArea';
printArea.hidden = true;
document.body.appendChild(printArea);
const on = list => (list || []).filter(l => l.enabled && l.text.trim());
const dotDate = d => d ? d.split('-').reverse().map((p, i) => i === 2 ? p.slice(2) : String(+p)).join('.') : '';

function quoteHtml(q) {
  const o = officeOf(q.owner);
  const contact = [o.address, o.phone && 'טל\' ' + o.phone, o.email, o.license].filter(Boolean).map(esc).join(' · ');
  const sections = q.sections.filter(s => s.enabled);
  const terms = on(q.terms).concat(on(q.payment));
  const plan = q.planOn ? q.plan.split('\n').map(s => s.trim()).filter(Boolean) : [];
  return `
  <div class="doc">
    <div class="lh">
      <div class="lh-name">${esc(o.name || 'שם המשרד')}</div>
      ${o.subtitle ? `<div class="lh-sub">${esc(o.subtitle)}</div>` : ''}
      ${contact ? `<div class="lh-contact">${contact}</div>` : ''}
    </div>
    <table class="meta"><tr><td>תאריך: ${esc(dotDate(q.date))}</td><td style="text-align:left">ה.מ.: ${esc(q.number)}</td></tr></table>
    <p>לכבוד<br><b>${esc(q.client)}</b><br>ג.נ.,</p>
    ${q.subject ? `<p class="subj">הנדון: ${esc(q.subject)}</p>` : ''}
    ${q.opening ? `<p>${esc(q.opening)}</p>` : ''}
    ${q.goals ? `<p><b>מטרות החקירה כפי שהוצגו לנו:</b> ${esc(q.goals)}</p>` : ''}
    ${q.targetOn && (q.target.name || q.target.address || q.target.phone) ? `<p><b>פרטי הנבדק:</b><br>
      ${[q.target.name && 'שם: ' + esc(q.target.name), q.target.address && 'כתובת: ' + esc(q.target.address), q.target.phone && 'טלפון: ' + esc(q.target.phone)].filter(Boolean).join('<br>')}</p>` : ''}
    ${sections.map((s, i) => `
      <h4>${i + 1}. ${esc(s.title)}</h4>
      ${s.text ? `<p>${esc(s.text)}</p>` : ''}
      ${on(s.lines).length ? `<ul>${on(s.lines).map(l => `<li>${esc(l.text)}</li>`).join('')}</ul>` : ''}`).join('')}
    ${plan.length ? `<h4>תוכנית העבודה</h4><ol>${plan.map(l => `<li>${esc(l)}</li>`).join('')}</ol>` : ''}
    ${terms.length ? `<h4 class="big">האותיות הגדולות</h4>${terms.map((l, i) => `<p class="term"><b>${hebNum(i + 1)}.</b> ${esc(l.text)}</p>`).join('')}` : ''}
    ${q.bankOn && o.bank ? `<p>פרטי חשבון להעברה: ${esc(o.bank)}</p>` : ''}
    ${q.confidentialOn ? `<p class="small">${esc(CONFIDENTIAL_CLAUSE)}</p>` : ''}
    ${q.closingOn ? `<p>${esc(CLOSING)}</p>
      <p class="sign">בכבוד רב,<br><b>${esc(o.signer || '')}</b>${o.signerTitle ? '<br>' + esc(o.signerTitle) : ''}${o.name ? '<br>' + esc(o.name) : ''}</p>
      <p class="small">${esc(PS)}</p>` : ''}
    ${q.returnOn ? `<div class="return"><p class="small"><b>חלק זה יתקיים לאחר סיום העבודה</b><br>${esc(RETURN_CLAUSE)}</p><p class="small">${esc(RETURN_NOTE)}</p></div>` : ''}
  </div>
  ${q.contractOn ? `
  <div class="doc page-break">
    <h3 class="center">חוזה העבודה</h3>
    <ol>${CONTRACT_CLAUSES.map(c => `<li>${esc(fill(c, o))}</li>`).join('')}</ol>
    <p>לאחר שקראתי והבנתי את הצעת המחיר והסכם שכר הטרחה, אני מאשר/ת את הזמנת העבודה בחתימת ידי.</p>
    <table class="sig"><tr class="line"><td></td><td></td><td></td><td></td></tr>
      <tr><td>שם פרטי ומשפחה</td><td>מס' ת"ז</td><td>חתימה</td><td>תאריך</td></tr></table>
  </div>` : ''}`;
}

// מספור עברי לאותיות הגדולות: א, ב ... י, יא, יב ... כ, כא
function hebNum(n) {
  const ones = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'], tens = ['', 'י', 'כ', 'ל', 'מ', 'נ'];
  if (n === 15) return 'טו';
  if (n === 16) return 'טז';
  return tens[Math.floor(n / 10)] + ones[n % 10];
}

let printing = null; // ההצעה שמוצגת בחלון התצוגה
function showPrint(q) {
  printing = q;
  printArea.innerHTML = `<div class="print-bar no-print">
      <button class="btn primary" onclick="savePdf()">שמירה כ-PDF</button>
      <button class="btn primary" onclick="saveWord()">שמירה כ-Word</button>
      <button class="btn" onclick="window.print()">הדפסה</button>
      <button class="btn" onclick="closePrint()">סגירה</button>
      <span class="muted" id="saveMsg"></span>
    </div><div id="docs">` + quoteHtml(q) + '</div>';
  printArea.hidden = false;
  document.body.classList.add('printing');
  document.title = `הצעת מחיר ${q.number}${q.client ? ' – ' + q.client : ''}`;
}
function closePrint() {
  printArea.hidden = true;
  document.body.classList.remove('printing');
  document.title = qDraft ? `הצעת מחיר ${qDraft.number}` : 'הצעות מחיר';
}
function previewQuote() { showPrint(qDraft); }
function printQuote(id) { showPrint(db.quotes.find(q => q.id === id)); }

// ---------- שמירה כקובץ ----------
const fileName = (q, ext) => `הצעת מחיר ${q.number}${q.client ? ' - ' + q.client : ''}`.replace(/[\\/:*?"<>|]+/g, ' ').trim() + ext;
function downloadBlob(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
const saveMsg = t => { const el = document.getElementById('saveMsg'); if (el) el.textContent = t; };

// PDF: דרך חלון השמירה של הדפדפן (שם הקובץ נלקח מכותרת הדף). כך העברית נשמרת מדויקת –
// ספריות PDF בדפדפן משבשות טקסט מימין לשמאל.
function savePdf() {
  saveMsg('בחלון שנפתח בחרו ביעד "שמירה כ-PDF" (Save as PDF) ולחצו שמירה');
  setTimeout(() => window.print(), 50);
}

// Word: מסמך HTML ש-Word פותח כמסמך רגיל (‎.doc), עם עיצוב ועמוד A4
const WORD_CSS = `
  @page Section1 { size: 21cm 29.7cm; margin: 2cm 2cm 2cm 2cm; }
  div.Section1 { page: Section1; }
  body { direction: rtl; font-family: David, "Times New Roman", serif; font-size: 12.5pt; line-height: 1.5; }
  p { margin: 4pt 0; }
  .lh { text-align: center; border-bottom: 2px solid #1d2a44; padding-bottom: 6pt; margin-bottom: 10pt; }
  .lh-name { font-size: 22pt; font-weight: bold; color: #1d2a44; }
  .lh-sub { font-size: 12pt; }
  .lh-contact { font-size: 10pt; color: #555555; }
  table.meta { width: 100%; } table.meta td { border: none; padding: 0; }
  .subj { font-weight: bold; text-decoration: underline; text-align: center; font-size: 13.5pt; }
  h4 { font-size: 13pt; color: #1d2a44; margin: 12pt 0 3pt; }
  h4.big { text-decoration: underline; text-align: center; }
  h3.center { text-align: center; text-decoration: underline; }
  .small { font-size: 10.5pt; }
  table.sig { width: 100%; margin-top: 30pt; } table.sig td { text-align: center; font-size: 10.5pt; padding: 3pt; }
  table.sig tr.line td { border-bottom: 1px solid #000000; height: 26pt; }`;
function saveWord() {
  const q = printing;
  const body = quoteHtml(q).replace(/<div class="doc page-break">/g, '<br clear="all" style="page-break-before:always"><div class="doc">');
  const html = `﻿<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40" dir="rtl">
<head><meta charset="utf-8"><title>${esc(fileName(q, ''))}</title>
<!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom></w:WordDocument></xml><![endif]-->
<style>${WORD_CSS}</style></head>
<body dir="rtl"><div class="Section1">${body}</div></body></html>`;
  downloadBlob(new Blob([html], { type: 'application/msword' }), fileName(q, '.doc'));
  saveMsg('קובץ ה-Word נשמר בתיקיית ההורדות ✓');
}
