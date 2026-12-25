# Recording a model

How to record the correct steps of a model. Five LEGO programs have this record mode: `legoBuyCellCollor`, `legoBasic`, `legoProgPub`, `legoCollect` and `lego_ogen`. They all save to the same AWS table (`lego_recordModel`), so **a saved model affects all of them**. Use `legoBuyCellCollor`, as described here.

## Before you start

- **Open saving in AWS.** It is normally blocked. The settings to remove are under "Protection" in [server_backup/README.md](server_backup/README.md#protection-set-in-aws-on-2026-12-25).
- **Saving under an existing name overwrites that model at once, in all the programs.** Note the time before you save, so that the table can be restored to it.
- **Use exactly 11 blocks** for the four experiment models (`man`, `car`, `dog`, `chair`): the sessions expect 11 steps for each.
- **A shorter model leaves old steps behind.** Saving 8 blocks over 11 keeps the old steps 9-11, which must be deleted in AWS.
- **A new name is saved but not used.** The experiments load only the four names above, so a new model also needs a code change.
- **Step pictures are not created.** Every step needs a picture, `textures/<name><step>.JPG`, in every program that uses the model. If you change an existing model, replace its pictures too.

## 1. Enter record mode

Use a computer, not the headset: a real keyboard is needed, because the on-screen one has only digits.

1. Open https://nimrodh.github.io/legoBuyCellCollor/?lang=English and press **Continue**.
2. In **Participant number**, type `record` (lowercase). Leave **Experiment number** empty. (In `lego_ogen` only, the experiment number must be `777`.)
3. Press **Continue**.
4. Enter the model name: `man`, `car`, `dog` or `chair` from the on-screen keys, or type a new name. Press **Continue**.

The green screen keeps showing "Model name"; this is normal. Drag the mouse to turn around to the blocks, the button panel and the base of the model, labeled "for record".

## 2. Add each block

The order in which you add the blocks is the order of the steps.

1. Click a stud on a block in the menu. It turns yellow.
2. Choose a **color**. Do not skip this: participants cannot match the default purple.
3. Set the direction: `/` pointing away from you, `|` standing, `---` side to side.
4. Click a stud on the model, so that it is yellow too.
5. Press **add < <** and wait about 2 seconds, until the block is in place, before clicking again.

**delete > >** removes the last block.

## 3. Save and check

1. Press **Save** once, when the whole model is ready. It saves all the blocks.
2. Reload the page, enter record mode with the same name, and press **reBuild** while the base is still empty. The full model should appear. Do not rely on "postData done" in the browser console: it can also appear when saving fails.
3. **Block saving again in AWS**, with the two settings under "Protection" in [server_backup/README.md](server_backup/README.md#protection-set-in-aws-on-2026-12-25).
