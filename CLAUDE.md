# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A VR (WebXR) research experiment built with Babylon.js. Pairs of participants assemble LEGO-like models from step pictures. One of each pair (the "seller") starts with automatic color selection; between the two parts of the session the pair can trade that ability for minutes of exam time.

## Running and deploying

There is no build step, package manager, linter or test suite: plain scripts loaded by `index.html`, with Babylon.js coming from its CDN.

- Run locally: `.vscode/launch.json` opens `index.html` in Chrome from disk, or serve the folder with `python -m http.server 8000` and open `http://localhost:8000/`.
- **Local runs use the live AWS backend.** The page opens the production WebSocket on load, and a session writes to the real DynamoDB tables. Test with IDs `666` and `667`.
- Production is GitHub Pages, served from the root of `master`: a push to `master` deploys the client.
- `server_backup/` holds copies of the server code (Lambda, `us-east-1`), as it ran on 2026-12-24. Pushing does not deploy it: change the code in AWS with the AWS MCP tools. A Lambda change is live at once, so check that the copy here is current before replacing the code, and update it after the change.

### Language

The URL parameter `lang` sets the UI language: `/?lang=English`, `/?lang=Hebrew` or `/?lang=German` (not case sensitive). Without it, or with an unknown value, the UI is in Hebrew.

### Special inputs on the ID and group screens

- ID `666` / `667`: a test pair with a short session (6 steps instead of 44) and no forced training.
- ID with a leading `9`: the `9` is stripped and training enforcement is off, for a participant who restarts.
- ID `record`: builds a model and saves it as reference data (the menu gets reBuild and Save buttons). **Save is blocked in AWS** and fails without a message in the app: see "Protection" in `server_backup/README.md` to open it, and block it again afterwards.
- Groups `A`, `B`, `C` are the experiment conditions: the four models are in one, two or four "worlds" (skybox and ground color). `D` rebuilds all the models and `E` is for screenshots.

To skip the enforced training by hand, set `enforceTraining` to false in `lego1.js`.

## Architecture

The scripts share one global scope, with no modules. `phrases.js` loads first and depends on no other script. `lego1.js`, `students.js` and `messages.js` load in the page head, before the inline script in `index.html`, so they may use its globals (`camera`, `ground`, `near`, `socket`, `messageBox`, the menu constants) only inside functions that run later.

- `index.html`: the WebSocket (connect, ping, reconnect, incoming messages), REST helpers `getData`/`postData`, and scene creation.
- `phrases.js`: all the participant-facing texts in the three languages (`PHRASES`), the selected language (`uiLanguage`) and `phrase(key, values)`, which returns the text to show.
- `lego1.js`: blocks, models, connecting and deleting, the button panel (`near`), worlds, and recording/rebuilding models.
- `students.js`: `Session` (`currentSession`), the experiment logic: pairing, step order, checking each step, timing and reporting.
- `messages.js`: `Messages` (`messageBox`), the green instruction screen behind the participant and its screen state machine; also `FbMessages` (floating text line with an optional picture) and `Timer`.

### Session flow

`Messages.screenDone()` runs on every Continue click and switches on `currentScreen`; each screen has a `show<Screen>()` and, if it has input to collect, a `done<Screen>()`. Setup and training screens lead to `currentSession.initSession()`, after which `Session` drives the steps.

- `modelInConnectedStage` lists which model (`M1`-`M4`) each step belongs to; `connectedStage` is the index in it and advances only on a correct connection.
- After an animated connection finishes, `Session.reportConnect(block)` compares the block with the reference row for that model and step (color, rotation, type, both connection points, destination block). A wrong block must be deleted before going on.
- At the middle of the list `endPart1` is set and the buy/sell screens appear. When the server sends `continue`, `showStartPart2()` swaps `currAutoColor` if there was a deal. `initPart2()` then calls `reportConnect()` **with no argument**, which takes the `endPart1` early-return branch and resumes the steps.
- The second half runs with `part = "examB"`. `initExamA()`, `initExamB()` and their screens are left from an earlier design and are not reached in the current flow.

User actions are sent as a `reportClick` window event. `Session` listens to it to log actions, and `Messages` listens to it to enable Continue during training.

### Models and blocks

A model is a one-stud base block (`blockNum` 0) whose child meshes are the added blocks; each block's child spheres are its connection points (`p0`, `p-0.5`, and so on). State is kept in `mesh.metadata`: `modelName` (`car`, `chair`, `dog`, `man`: the database key and picture prefix) is not the same as `modelTitle` (`M1`-`M4`: the label used by `getModel()` and the step list). Step pictures are `textures/<modelName><step>.JPG`; the file-name case matters on GitHub Pages.

### Experiment ID

The ID screen also has an optional Experiment ID. `Session.userId` is the database ID: `<experimentId>_<number>`, or only the number when there is no experiment ID; `myPairId` and `pairName` get the same prefix. Use `Session.userNumber` (the number alone) for logic on the ID itself, such as `666`/`667`. `experimentId` is also sent on its own with `initUser` and with each logged action.

### Pairing and the deal

An even ID starts with auto color (`startAutoColor` "YES", the seller) and is paired with ID + 1, the buyer. A deal is made when the seller asks for no more minutes than the buyer offers. The offer fields are named `secondsOffered` but hold minutes.

### Backend

- WebSocket API `lego_Couples` (`8j2tm9v9f1`, stage `production`). Client actions and their Lambdas: `initUser` (`lego_initUser_buySell`), `offerSeconds` (`lego_send_message`), `updateTime` (`lego_update_time`), `ping` (`lego_ping`), `updateUserConnectionInfo` (`lego_reConnect`). Route changes need a new deployment to the stage. Replies are dispatched on `ansStatus` in `index.html`.
- REST API `logorest` (`9ewp86ps3e`, stage `development`): `/model` reads (`lego_api2db`) and writes (`lego_recordModel`) the reference models in table `lego_recordModel`; `/users` (`lego_users_data`) logs the actions in table `lego_users`.
- The participants' table `lego_couples` has the key `ID` + `startAutoColor`. It is **shared with other programs** ("auto color" and "ogen"). `lego_initUser_buySell` is this app's own `initUser`; it must never overwrite records without a `connectionId`, which belong to those programs. The Lambda named `initUser` is the shared one that the other programs use: do not change it for this app.
- `lego_send_message` saves the offer first. For the first participant to answer it then fails with `Exception Error: 'secondsOffered'` in the log (the pair has no offer yet), which is the normal wait. The second offer sends `continue` to both.
- Since 2026-12-25 `POST /model` is blocked, both APIs are limited to 50 requests per second (burst 100, shared with the other LEGO programs), and the three tables have point-in-time recovery. Details and how to undo: "Protection" in `server_backup/README.md`.

## Pitfalls

- Colors are matched **by reference**: `colorVector2Name()` and the selected-stud checks use `==` on the `Color3` constants in `lego1.js`. Assign those constants; a clone or a new equal `Color3` breaks them.
- Rotations are the opposite: always take them from `rotationName2Vector()`, which returns a clone, because Babylon changes a mesh's rotation in place. Compare with `rotationVector2Name()`, never by Euler values.
- The flip functions are named differently from the rotation they set: `flipX` sets "Y", `flipY` sets "Z", `flipZ` sets "X". The reference data uses the rotation names.
- Babylon.js is pinned to one version in all the CDN links of `index.html`; change them together, then recheck the rotation logic.
- Never write participant-facing text in the code: add it to `PHRASES` in all three languages and show it with `phrase()`. Line breaks are placed by hand to fit the screen (see the notes at the top of `phrases.js`).
- Button names, colors, model names and action names are identifiers that are used in the logic and saved in the database: translate only the title of a button, never its name.
