# Step 9 of 10. Sound

`film/score.json` says who plays when. The engine writes the notes, in the key and tempo of the look, with one short tune that belongs to this film. The noises come from the cues in the script.

{ "chords": [1, 6, 4, 5], "scenes": { "ticket": { "play": ["felt"], "energy": 1 }, "limits": { "play": [], "energy": 0 } } }

Give each instrument a meaning: one per character, or one for the old way and one for the new. Alone at first, together only when things come together. Energy 0 is silence, 1 the fewest notes, 2 adds a bass, 3 is the fullest. How they play together is `way.music` in the look. The limits get 0 or 1. Do not let two scenes in a row sound the same. A scene may have its own "chords".

The voice: give the words (film/voice.txt) to the person and ask for a recording, or carry on with the voice of this computer, which stays in the finished film if nobody hands in a better one. A recording is laid on the pictures phrase by phrase.

Submit: { score: { … }, voice: "path/to/recording.mp3" | "computer" | "none" }
