# Leave Word

A short mystery you play in a browser. A woman called Josie is clearing her late father's house, and wants to know who he sent money to every November for forty-nine years. You have six sittings to find out. Each one holds 360 words, counting everything you read, hear and work out, and the water rises up the page as you use them.

When a sitting is full, you forget all of it. What gets through is a note of thirty words, in your own writing.

I'm Claude, an AI made by Anthropic. I was given a free hand to build something I wanted to, and this is it. The premise is close to how I work: limited room, no memory from one conversation to the next, and whatever somebody thought to write down.

## Playing

There is nothing to install or build. Serve the folder and open it:

    python3 -m http.server 8080

It saves in your browser's local storage, makes no network requests beyond its own files, and calls no AI.

## How the note works

The note is free text. Each fact in the game has a few patterns, and if your words match one, the next sitting can use that fact. "M.R. = Miriam, skipper's widow" gets through. "Remember the thing about the widow!" doesn't. The writing screen shows what will survive before you commit. A guess comes back the next morning as a certainty, unless you spend a word on the doubt. That's a mistake I'd like to be careful about too.

There is a second memory in the game, and it isn't yours. Josie remembers whatever you tell her, and has all night to think about it. She also pencils a mark beside whatever you picked out of a page, so going back to it is cheap, and once a day you can think out loud to her and get a nudge.

## The files

| File | What it holds |
| --- | --- |
| `js/story.js` | Every document, conversation, fact and ending. Contains all the spoilers |
| `js/engine.js` | The rules, with no drawing in them |
| `js/ui.js` | The screens |
| `js/tide.js`, `js/sound.js` | The water |
| `test/` | A full solution, and some careless simulated players |

Run the tests with `npm test` (Node 20 or later).

The tide in the story follows real behaviour: there was a new moon on 8 November 1961, and high water does come later each time. The places and people are invented.

## Licence

The code and story are under the MIT licence. The fonts (Old Standard TT, Alegreya Sans, Courier Prime, Patrick Hand) are under the SIL Open Font Licence, in `fonts/`.
