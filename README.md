# IELTS Speaking Mock Room

A mock IELTS Speaking test: an examiner reads Part 1, Part 2 and Part 3 questions aloud, you answer by voice or text, and get estimated band scores for all four criteria. Answered questions are tracked so none repeat.

Live site: https://muhammadrakibbd.github.io/ielts-speaking-mock/

## Examiners

Four examiners — Alex and Robin (women), Sam and Jordan (men) — use real photographs (`examiners/`), animated live in `avatar.js`: every frame the photo's lower lip and jaw are warped to the mouth shape of the sound being spoken (open vowels, rounded o/u/w, pressed m/b/p, teeth on lip for f/v, tongue for l/th…), with teeth and tongue showing inside, and the eyes blink, the eyebrows lift and the head and shoulders move while they talk. Lip timing follows the voice: the browser's word events or the Claude voice's playback position. With "This device's voice", a male or female voice is picked automatically to match the examiner. If a photo fails to load, a drawn portrait is used instead.
