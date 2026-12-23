/* Bike figures. Each value is { v: value, ok: true } when it was read in the maker's own manual or
   website for that model, or ok: false when it comes from an older model or a secondary copy.
   ok:false values show a "check" mark on the site. Update them when you have the manual in hand. */
const SPEC_NAMES = {
  oil:     ["Engine oil (drain and refill)", "ఇంజిన్ ఆయిల్ (డ్రెయిన్ చేసి నింపడానికి)"],
  oilFull: ["Engine oil (engine opened)", "ఇంజిన్ ఆయిల్ (ఇంజిన్ విప్పినప్పుడు)"],
  grade:   ["Oil grade", "ఆయిల్ గ్రేడ్"],
  gear:    ["Final drive oil", "గేర్ ఆయిల్ (ఫైనల్ డ్రైవ్)"],
  plug:    ["Spark plug", "స్పార్క్ ప్లగ్"],
  gap:     ["Plug gap", "ప్లగ్ గ్యాప్"],
  valve:   ["Tappet gap, engine cold", "టాపెట్ గ్యాప్, ఇంజిన్ చల్లగా"],
  idle:    ["Idle speed", "ఐడిల్ స్పీడ్"],
  tyre:    ["Tyre pressure, rider only", "టైర్ గాలి, ఒక్కరికి"],
  tyre2:   ["Tyre pressure, with pillion", "టైర్ గాలి, ఇద్దరికి"],
  size:    ["Tyre size", "టైర్ సైజు"],
  lever:   ["Brake lever free play", "బ్రేక్ లివర్ ఫ్రీ ప్లే"],
  pedal:   ["Rear brake pedal free play", "వెనుక బ్రేక్ పెడల్ ఫ్రీ ప్లే"],
  clutch:  ["Clutch lever free play", "క్లచ్ లివర్ ఫ్రీ ప్లే"],
  chain:   ["Chain slack", "చైన్ లూజు"],
  battery: ["Battery", "బ్యాటరీ"],
  fuse:    ["Fuse", "ఫ్యూజ్"],
  torque:  ["Tightening torque", "బిగించే టార్క్"],
  tank:    ["Petrol tank", "పెట్రోల్ ట్యాంక్"]
};
const y = v => ({ v, ok: true }), q = v => ({ v, ok: false });

/* Words used inside the figures, longest first: [English, Telugu, Hindi] */
const FIG_WORDS = [
  [" if the strainer is cleaned", ", స్ట్రైనర్ క్లీన్ చేస్తే", ", स्ट्रेनर साफ करने पर"],
  ["change every 2 years", "2 ఏళ్లకి ఒకసారి మార్చాలి", "हर 2 साल में बदलें"],
  ["older SCV110 manual", "పాత SCV110 మాన్యువల్", "पुराना SCV110 मैनुअल"],
  ["older Shine SP", "పాత Shine SP", "पुरानी Shine SP"],
  ["Front and rear", "ముందు, వెనుక", "आगे और पीछे"],
  ["in and ex", "ఇన్‌లెట్, ఎగ్జాస్ట్", "इनलेट और एग्जॉस्ट"],
  ["Rear axle nut", "వెనుక యాక్సిల్ నట్", "पिछला एक्सल नट"],
  ["strainer plug", "స్ట్రైనర్ ప్లగ్", "स्ट्रेनर प्लग"],
  ["both levers", "రెండు లివర్లు", "दोनों लीवर"],
  ["engine hot", "ఇంజిన్ వేడిగా", "इंजन गरम"],
  ["Drain bolt", "డ్రెయిన్ బోల్ట్", "ड्रेन बोल्ट"],
  ["sleeve nut", "స్లీవ్ నట్", "स्लीव नट"],
  ["self start", "సెల్ఫ్ స్టార్ట్", "सेल्फ स्टार्ट"],
  ["or higher", "లేదా పైది", "या उससे ऊपर"],
  ["exhaust", "ఎగ్జాస్ట్", "एग्जॉस्ट"],
  ["others", "మిగతావి", "बाकी"],
  ["Inlet", "ఇన్‌లెట్", "इनलेट"],
  ["Front", "ముందు", "आगे"],
  ["rear", "వెనుక", "पीछे"],
  ["Main", "మెయిన్", "मेन"],
  [" and ", ", ", " और "],
  [" or ", " లేదా ", " या "]
];

const BIKES = {
  activa: {
    name: "Activa", te: "యాక్టివా", make: "Honda", kind: "s",
    model: ["Activa 6G, 110 cc, BS6", "యాక్టివా 6G, 110 cc, BS6"],
    spec: {
      oil: y("0.55 L (0.60 L if the strainer is cleaned)"), oilFull: y("0.75 L"), grade: y("10W-30, JASO MA or MB, API SJ or higher"),
      gear: y("0.09 L, change every 2 years"), plug: y("NGK MR8E-9 / Bosch UR5DEO"), gap: y("0.8 – 0.9 mm"),
      valve: q("0.16 ± 0.02 mm, in and ex (older SCV110 manual)"), idle: y("1700 ± 100 rpm"),
      tyre: y("Front 22 psi, rear 29 psi"), tyre2: y("Front 22 psi, rear 36 psi"), size: y("Front 90/90-12, rear 90/100-10"),
      lever: y("10 – 20 mm, both levers"), battery: y("12 V 3 Ah (ETZ4)"), fuse: y("Main 20 A, others 7.5 A"),
      torque: y("Drain bolt 24 N·m, strainer plug 20 N·m"), tank: y("5.3 L")
    },
    due: [
      ["Engine oil", "ఇంజిన్ ఆయిల్", 6000, "R"], ["Oil strainer screen", "ఆయిల్ స్ట్రైనర్", 12000, "C"],
      ["Spark plug", "స్పార్క్ ప్లగ్", 12000, "R"], ["Air filter", "ఎయిర్ ఫిల్టర్", 18000, "R"],
      ["Drive belt", "డ్రైవ్ బెల్ట్", 24000, "R"], ["Tappet gap", "టాపెట్ గ్యాప్", 6000, "I"]
    ],
    note: ["Many websites say 0.8 L of oil. Honda's own manual says 0.55 L when you only drain it. Overfilling causes smoke and loss of power.",
           "చాలా వెబ్‌సైట్లు 0.8 లీటర్ ఆయిల్ అని చెబుతాయి. హోండా మాన్యువల్ ప్రకారం డ్రెయిన్ చేసినప్పుడు 0.55 లీటర్ మాత్రమే. ఎక్కువ పోస్తే పొగ వస్తుంది, పికప్ తగ్గుతుంది."],
    src: "Honda Activa 6G owner's manual (K0PA)"
  },
  splendor: {
    name: "Splendor", te: "స్ప్లెండర్", make: "Hero", kind: "m",
    model: ["Splendor+ FI, 97.2 cc, BS6", "స్ప్లెండర్+ FI, 97.2 cc, BS6"],
    spec: {
      oil: y("0.85 L"), oilFull: y("1.0 L"), grade: y("10W-30 SL, JASO MA2"), plug: y("NGK CR7HSA / Bosch UR4AC"), gap: y("0.6 – 0.7 mm"),
      valve: y("Inlet 0.10 mm, exhaust 0.10 mm"), idle: y("1400 ± 100 rpm, engine hot"),
      tyre: y("Front 25 psi, rear 28 psi"), tyre2: y("Front 25 psi, rear 41 psi"), size: y("Front and rear 80/100-18"),
      lever: y("10 – 20 mm"), pedal: y("20 – 30 mm"), clutch: y("10 – 20 mm"), chain: y("25 mm"),
      battery: y("12 V 3 Ah (ETZ-4, self start)"), fuse: y("15 A and 10 A"),
      torque: y("Rear axle nut 5.4 kgf-m, sleeve nut 4.4 kgf-m"), tank: y("9.8 L")
    },
    due: [
      ["Engine oil", "ఇంజిన్ ఆయిల్", 6000, "R"], ["Oil strainer and centrifugal filter", "ఆయిల్ స్ట్రైనర్, సెంట్రిఫ్యూగల్ ఫిల్టర్", 6000, "C"],
      ["Chain clean, oil and adjust", "చైన్ క్లీన్, ఆయిల్, అడ్జస్ట్", 2000, "I"], ["Tappet gap", "టాపెట్ గ్యాప్", 3000, "I"],
      ["Spark plug", "స్పార్క్ ప్లగ్", 12000, "R"], ["Air filter", "ఎయిర్ ఫిల్టర్", 15000, "R"], ["Front fork oil", "ముందు ఫోర్క్ ఆయిల్", 30000, "R"]
    ],
    note: ["Splendor+ XTEC 2.0 is different: 0.95 L of oil at draining, and 33 psi in the rear tyre with a pillion. Check the model name first.",
           "స్ప్లెండర్+ XTEC 2.0 వేరు: డ్రెయిన్ చేసినప్పుడు 0.95 లీటర్ ఆయిల్, ఇద్దరికి వెనుక టైర్ 33 psi. ముందు మోడల్ పేరు చూడండి."],
    src: "Hero Splendor+ FI owner's manual (Feb 2020)"
  },
  passion: {
    name: "Passion", te: "ప్యాషన్", make: "Hero", kind: "m",
    model: ["Passion Pro FI, 113.2 cc, BS6", "ప్యాషన్ ప్రో FI, 113.2 cc, BS6"],
    spec: {
      oil: y("0.75 L"), oilFull: y("0.95 L"), grade: y("10W-30 SL, JASO MA2"), plug: y("NGK CR7HSA / Bosch UR4AC"), gap: y("0.6 – 0.7 mm"),
      valve: y("Inlet 0.08 mm, exhaust 0.12 mm"), idle: y("1400 ± 100 rpm"),
      tyre: q("Front 25 psi, rear 28 psi (Passion+)"), size: y("Front and rear 80/100-18"),
      clutch: y("10 – 20 mm"), chain: y("30 mm"),
      battery: y("12 V 3 Ah (ETZ-4)"), fuse: y("15 A and 10 A"),
      torque: y("Rear axle nut 5.4 kgf-m, sleeve nut 4.4 kgf-m"), tank: y("10 L")
    },
    due: [
      ["Engine oil", "ఇంజిన్ ఆయిల్", 6000, "R"], ["Chain clean, oil and adjust", "చైన్ క్లీన్, ఆయిల్, అడ్జస్ట్", 2000, "I"],
      ["Air filter", "ఎయిర్ ఫిల్టర్", 15000, "R"]
    ],
    note: ["Passion Pro takes less oil than Splendor (0.75 L), and its tappet gap is different for inlet and exhaust. Passion+ has the 97.2 cc engine.",
           "ప్యాషన్ ప్రోకి స్ప్లెండర్ కంటే తక్కువ ఆయిల్ (0.75 లీటర్). ఇన్‌లెట్, ఎగ్జాస్ట్ టాపెట్ గ్యాప్ వేరు వేరు. ప్యాషన్+ లో 97.2 cc ఇంజిన్ ఉంటుంది."],
    src: "Hero Passion Pro FI owner's manual (Oct 2021)"
  },
  honda: {
    name: "Shine", te: "షైన్", make: "Honda", kind: "m",
    model: ["Shine 125 and SP125, BS6", "షైన్ 125, SP125, BS6"],
    spec: {
      oil: y("0.85 L"), oilFull: y("1.0 L"), grade: y("5W-30"), plug: q("NGK CPR8EA-9 (SP125)"), gap: q("0.8 – 0.9 mm"),
      valve: q("Inlet 0.08 mm, exhaust 0.12 mm (older Shine SP)"), idle: y("1500 ± 100 rpm"),
      tyre: q("Front 25 psi, rear 33 psi (SP125)"), chain: q("20 – 30 mm (SP125)"), clutch: q("10 – 20 mm")
    },
    due: [["Full service with engine oil", "ఇంజిన్ ఆయిల్‌తో పూర్తి సర్వీస్", 6000, "R"]],
    note: ["Unicorn, Livo, CD 110 and other Honda bikes have their own figures. Use the owner's manual for those.",
           "యూనికార్న్, లివో, CD 110 లాంటి ఇతర హోండా బైక్‌లకు విలువలు వేరు. వాటికి ఓనర్స్ మాన్యువల్ చూడండి."],
    src: "Honda Shine 125 product page, SP125 and Shine SP manuals"
  }
};
