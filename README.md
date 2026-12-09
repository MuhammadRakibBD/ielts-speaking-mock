# IELTS Speaking Mock Room

A mock IELTS Speaking test: an examiner reads Part 1, Part 2 and Part 3 questions aloud, you answer by voice or text, and get estimated band scores for all four criteria. Answered questions are tracked so none repeat.

Live site: https://muhammadrakibbd.github.io/ielts-speaking-mock/

## Examiners

Four examiners — Alex and Robin (women), Sam and Jordan (men) — are drawn as realistic portraits in `avatar.js`. Their lips move with the spoken question: each letter and letter pair (a, o, m/b/p, f/v, th, sh…) has its own mouth shape, timed to the voice from the browser's word events or the Claude voice's playback position. They also blink, breathe and move their heads slightly. With "This device's voice", a male or female voice is picked automatically to match the examiner (Settings → Device voice → "Match the examiner").
