/* Storyloop sample content.
   Each series has a cast (the "character sheet" the AI will keep consistent)
   and episodes made of panels. A panel has a scene, optional "living" effects,
   characters on stage and speech bubbles / captions.
   kind: "say" = speech, "think" = thought, "cap" = narrator caption, "end" = closing line */
window.STORYLOOP_DATA = {
  series: [
    {
      id: "second-heir",
      title: "The Second Heir",
      genre: "Drama",
      style: "Cinematic Expressive Realism",
      logline: "A housemaid finds a birth certificate that could split a billionaire family in two.",
      cast: [
        { id: "amara", name: "Amara", role: "Housemaid", color: "#ff7a6b", look: "woman, early 20s, oval face, long dark braid over left shoulder, warm brown eyes, grey housemaid uniform with white collar, small silver earrings" },
        { id: "zayan", name: "Zayan Malik", role: "The heir", color: "#8fb4ff", look: "man, late 20s, sharp jaw, swept-back black hair, cold grey eyes, tailored charcoal suit, never smiles" },
        { id: "kabir", name: "Kabir", role: "Repair-shop owner", color: "#ffc24b", look: "man, mid 20s, curly dark hair, warm brown skin, easy grin, oil-stained canvas jacket over a white tee" }
      ],
      episodes: [
        {
          title: "The locked drawer",
          vote: { q: "Should Amara hand the paper over?", a: ["She hands it over", "She runs"], base: [41, 59] },
          panels: [
            { scene: "mansion", living: true, fx: ["drift", "flicker"], shot: "wide establishing shot from the gates, no people", action: "a quiet, watchful stillness, with one study window glowing", set: "a grand white mansion at night, forty lit windows, light rain, wet marble steps", motion: "rain falling, window lights flickering, slow camera push-in", chars: [], lines: [{ kind: "cap", text: "The Malik mansion. Forty rooms, and every one of them keeps a secret." }] },
            { scene: "mansion", shot: "medium shot, waist up, eye level", action: "pauses in a dark corridor holding a cleaning cloth, tired but alert", set: "a mansion corridor at night, gilded portraits, a chandelier as the only light", chars: [{ id: "amara", at: "c" }], lines: [{ kind: "say", who: "amara", text: "One more room, then I’m done for the night." }] },
            { scene: "office", living: true, fx: ["flicker"], shot: "medium close-up from slightly above", action: "slowly pulls open a locked desk drawer, eyes wide with suspicion", set: "a wood-panelled study at night, a brass desk lamp as the only light, dust floating in the beam", motion: "dust drifting in the lamp beam, lamp flickering once every 3 seconds", chars: [{ id: "amara", at: "l" }], lines: [{ kind: "think", who: "amara", text: "A locked drawer… and the key is still in it?" }] },
            { scene: "office", shot: "tight close-up on her face", action: "reads an old birth certificate in shock, lips parted, breath held", set: "the same study, lamp light falling across the paper", chars: [{ id: "amara", at: "l" }], lines: [{ kind: "cap", text: "A birth certificate. Father: Haroon Malik. Son: Kabir." }, { kind: "think", who: "amara", text: "Kabir? There’s no Kabir in this family." }] },
            { scene: "mansion", shot: "over-the-shoulder from behind Amara", action: "Zayan stands in the doorway, cold and furious; Amara freezes", set: "the study doorway, corridor chandelier glowing behind him", chars: [{ id: "amara", at: "l" }, { id: "zayan", at: "r" }], lines: [{ kind: "say", who: "zayan", text: "What are you doing in my father’s study?" }] },
            { scene: "mansion", living: true, fx: ["drift", "glow"], shot: "dramatic low-angle close-up", action: "holds out his hand, demanding the paper, jaw tight", set: "the study doorway, backlit by the chandelier", motion: "slow push-in, chandelier light pulsing, his breath visible", chars: [{ id: "zayan", at: "c" }], lines: [{ kind: "say", who: "zayan", text: "Give me that paper. Now." }, { kind: "end", text: "To be continued…" }] }
          ]
        },
        {
          title: "Run",
          vote: { q: "Who is Kabir’s real father?", a: ["Haroon Malik", "Someone else"], base: [37, 63] },
          panels: [
            { scene: "rain", living: true, fx: ["rain"], chars: [{ id: "amara", at: "c" }], lines: [{ kind: "cap", text: "She runs." }] },
            { scene: "rain", living: true, fx: ["rain", "flicker"], chars: [{ id: "amara", at: "l" }], lines: [{ kind: "think", who: "amara", text: "If this family hid a son, what else have they hidden?" }] },
            { scene: "city", chars: [{ id: "kabir", at: "r" }], lines: [{ kind: "cap", text: "Across the city, a man is closing up his small repair shop." }, { kind: "say", who: "kabir", text: "Another slow day." }] },
            { scene: "city", living: true, fx: ["glow"], chars: [{ id: "amara", at: "l" }, { id: "kabir", at: "r" }], lines: [{ kind: "say", who: "amara", text: "Are you Kabir? You need to see this." }] },
            { scene: "city", living: true, fx: ["drift", "glow"], chars: [{ id: "kabir", at: "c" }], lines: [{ kind: "say", who: "kabir", text: "That’s my name… but that’s not my father." }, { kind: "end", text: "To be continued…" }] }
          ]
        }
      ],
      upcoming: ["The family dinner", "Lady Farah’s terms", "Two signatures"]
    },
    {
      id: "signal-after-midnight",
      title: "Signal After Midnight",
      genre: "Mystery",
      style: "Cinematic Expressive Realism",
      logline: "A late-night radio host gets a caller who knows tomorrow’s headlines.",
      cast: [
        { id: "noor", name: "Noor", role: "Radio host", color: "#4fd1c5", look: "30s, headphones round her neck, tired eyes" },
        { id: "caller", name: "Caller nine", role: "Unknown voice", color: "#b4a7ff", look: "Never seen. Only heard." }
      ],
      episodes: [
        {
          title: "Caller number nine",
          vote: { q: "Does Noor read the page on air?", a: ["Yes, live", "No, she hides it"], base: [52, 48] },
          panels: [
            { scene: "night", living: true, fx: ["drift", "blink"], chars: [], lines: [{ kind: "cap", text: "Every night at midnight, Noor hosts the city’s only late-night call-in show." }] },
            { scene: "studio", living: true, fx: ["flicker"], chars: [{ id: "noor", at: "c" }], lines: [{ kind: "say", who: "noor", text: "Caller nine, you’re on the air. What’s keeping you up tonight?" }] },
            { scene: "studio", chars: [{ id: "noor", at: "l" }], lines: [{ kind: "say", who: "caller", text: "You are. At 12:40 you’ll read a headline. Don’t." }] },
            { scene: "studio", living: true, fx: ["flicker"], chars: [{ id: "noor", at: "l" }], lines: [{ kind: "think", who: "noor", text: "There’s nothing on my script for 12:40…" }] },
            { scene: "studio", living: true, fx: ["glow"], chars: [{ id: "noor", at: "c" }], lines: [{ kind: "cap", text: "12:40. A new page slides out of the printer." }, { kind: "say", who: "noor", text: "That’s… my name." }, { kind: "end", text: "To be continued…" }] }
          ]
        }
      ],
      upcoming: ["The 1:15 headline", "Who owns the tower"]
    },
    {
      id: "monsoon-hearts",
      title: "Monsoon Hearts",
      genre: "Romance",
      style: "Cinematic Expressive Realism",
      logline: "Two strangers share a bus stop, an umbrella, and the worst storm of the year.",
      cast: [
        { id: "hira", name: "Hira", role: "Bookworm", color: "#ffb86b", look: "Mid 20s, yellow raincoat, same book every day" },
        { id: "sameer", name: "Sameer", role: "Architect", color: "#7ed6a5", look: "Late 20s, rolled-up sleeves, big black umbrella" }
      ],
      episodes: [
        {
          title: "Shared umbrella",
          vote: { q: "Will it rain tomorrow?", a: ["Yes, pour", "Not a cloud"], base: [71, 29] },
          panels: [
            { scene: "rain", living: true, fx: ["rain"], chars: [], lines: [{ kind: "cap", text: "Two strangers. One bus stop. The worst storm of the year." }] },
            { scene: "rain", living: true, fx: ["rain"], chars: [{ id: "hira", at: "l" }, { id: "sameer", at: "r" }], lines: [{ kind: "say", who: "hira", text: "Is this seat taken? I’m soaked anyway." }, { kind: "say", who: "sameer", text: "Only by my umbrella. It can move." }] },
            { scene: "rain", chars: [{ id: "hira", at: "l" }, { id: "sameer", at: "r" }], lines: [{ kind: "say", who: "sameer", text: "You read the same book every morning on the 7:15." }, { kind: "think", who: "hira", text: "He noticed?" }] },
            { scene: "garden", living: true, fx: ["fireflies"], chars: [{ id: "hira", at: "l" }, { id: "sameer", at: "r" }], lines: [{ kind: "cap", text: "The bus never came. They walked instead." }] },
            { scene: "garden", living: true, fx: ["fireflies", "glow"], chars: [{ id: "hira", at: "l" }, { id: "sameer", at: "r" }], lines: [{ kind: "say", who: "hira", text: "Same stop tomorrow?" }, { kind: "say", who: "sameer", text: "Only if it rains." }, { kind: "end", text: "To be continued…" }] }
          ]
        }
      ],
      upcoming: ["The 7:15", "Dry spell"]
    }
  ]
};
