# La Sociedad de los Siete Secretos: the portal

This folder is the complete website for the birthday adventure. It is a plain
static site (HTML, CSS and JavaScript). It has no server, no accounts and no
tracking, and after the first visit it keeps working without internet.

> **Privacy rule:** everything in this folder becomes public once it is on
> GitHub. Never add family messages, photos, the final phrase, the seal cipher
> or the two Word guides to it.

---

## What is in the folder

| File | What it does | Will you edit it? |
|---|---|---|
| `index.html` | The page itself | No |
| `style.css` | Colours, fonts, layout and animations | Only for visual changes |
| `missions.js` | **All texts, answers, hints and the organizer PIN** | Yes, this is the one |
| `app.js` | The logic: screens, answers, seals, saving, organizer panel | No |
| `sw.js` | Offline mode. Holds the version number `CACHE_VERSION` | Only to raise the version |
| `manifest.json` | Name and icon when the portal is added to the home screen | No |
| `assets/` | Emblem icons and the two fonts (Cinzel, EB Garamond) with their licences | No |
| `.nojekyll` | An empty file GitHub Pages needs. It is hidden on Mac and Windows. Upload it too | No |

---

## 1. Try it on your computer (optional)

Opening `index.html` by double-clicking works for a quick look, but offline
mode stays off that way, and the footer will say *"Modo sin conexión no
disponible"*. That is expected. For a real test, use a tiny local server:

1. Open a terminal in this folder.
   - **Mac:** in Finder, right-click the folder, choose *New Terminal at Folder*.
   - **Windows:** open the folder, click the address bar, type `cmd` and press Enter.
2. Type `python3 -m http.server 8000` (on Windows: `py -m http.server 8000`) and press Enter.
3. Open <http://localhost:8000> in the browser.
4. To stop it, go back to the terminal and press `Ctrl + C`.

---

## 2. Publish on GitHub Pages

You need a free GitHub account. GitHub sometimes renames buttons. If one is
not where this guide says, follow GitHub's own guide:
<https://docs.github.com/en/pages/quickstart>.

1. **Create the repository.** On github.com, click **+** (top right) then
   **New repository**. Name it `septem-arcana`, choose **Public**, and click
   **Create repository**.
2. **Upload the files.** On the new repository page, click
   **uploading an existing file** (or **Add file → Upload files**).
   Open this folder on your computer, select **everything inside it**, and drag
   it onto the page. The `assets` folder can be dragged as a whole.
   - `index.html` must be at the top level, not inside another folder.
   - Make sure `.nojekyll` is included. To see hidden files:
     **Mac** Finder: press `Cmd + Shift + .` ·
     **Windows** Explorer: *View → Show → Hidden items*.
3. Scroll down and click **Commit changes**.
4. **Turn on Pages.** Go to **Settings → Pages**. Under *Build and deployment*,
   set *Source* to **Deploy from a branch**, *Branch* to **main** and the
   folder to **/ (root)**, then click **Save**.
5. Wait 1 to 3 minutes. Refresh the Pages settings page and it shows the address:
   **`https://YOUR-USERNAME.github.io/septem-arcana/`**
   The **Actions** tab shows a green tick when it is live.

---

## 3. Check it on the real phone (important)

Do this on the phone your dad will use, in the browser he will use.

1. Open the address. At the bottom, the small text should change from
   *"Preparando el portal…"* to
   **"Portal preparado para funcionar sin conexión."**
   Only that sentence means offline mode is really ready. If it says
   *"Modo sin conexión no disponible…"*, reload once with internet on. If the
   message stays, the browser does not support offline mode (for example some
   private windows), so use another browser.
2. Turn on **airplane mode**, close the browser completely, open it again and
   open the address. The portal must appear at the same screen.
3. Play a few screens, close and reopen, and check that progress, hints and
   seals are still there.
4. Optional: *Add to Home Screen* (Safari: Share button; Chrome: ⋮ menu).
   The portal then opens like an app, with the eye emblem as its icon.
5. Turn airplane mode off again. The Google Maps link in Mission IV needs internet.

**The QR code:** make it only after step 1 works. Use the exact address above
(with `https://` and the final `/`). A simple free option is the QR feature
built into Chrome or Edge on a computer (Share → *Create QR code*). Scan the
printed QR with a **second** phone before printing the invitation card.

**Backup phone:** open the portal on a second phone too and wait for the
"preparado" message, so it is cached as a spare.

---

## 4. The organizer panel ("Panel del Consejo")

The small **◈** symbol at the bottom right opens it. Enter the PIN.
The default PIN is **7391**.

What you can do there:

- **Seleccionar pantalla → Ir a la pantalla:** jump to any screen. The seals
  are set automatically to match that point of the adventure.
- **Omitir etapa actual:** let him pass the current screen (validation override).
- **Mostrar soluciones:** all answers, plus the Mission IV coordinates.
- **Revelar todas las pistas de esta etapa.**
- **Corregir inventario:** tick or untick individual seals.
- **Exportar progreso / Importar progreso:** copy the progress as text and
  restore it later (for example onto the backup phone). The import checks the
  text carefully, explains what is wrong if it is damaged, and asks before
  replacing anything. Keep these backups private.
- **Reiniciar aventura:** erase everything (asks for confirmation).

Always **close the panel** before giving the phone back.

**Before the birthday:** after all your tests, open the panel on the real phone
and use **Reiniciar aventura**, so he starts at 0 of 7.

### Changing the PIN

1. Open `missions.js` (on GitHub: click the file, then the pencil ✎ icon).
2. Near the top, change `const ORGANIZER_PIN = '7391';` to your number,
   keeping the quote marks.
3. Raise the version in `sw.js` (see section 6) and commit.

The PIN is only a courtesy lock. Anyone who knows where to look can read it in
the public files, the same as the answers. That is acceptable for a family
game, but do not reuse a PIN that matters anywhere else.

---

## 5. Changing texts, hints or answers

Everything the candidate reads is in **`missions.js`**, one block per screen,
in order:

```js
  {
    id: "I.3",
    title: "El código de las tres virtudes",
    text: `Tres virtudes, tres guardianes,
un secreto entre los tres.`,
    button: "Descifrar el secreto",
    kind: "digits",
    length: 2,
    answers: ["49"],
    hints: [
      "Primera pista…",
      "Segunda pista…"
    ]
  },
```

- **Texts** in back-quotes `` `like this` `` may span several lines. Texts in
  "double quotes" must stay on one line.
- **Answers:** add another accepted spelling to the `answers` list, for example
  `answers: ["Derek", "Derek Smith"]`. Capital letters, accents, spaces,
  hyphens and punctuation are ignored automatically.
- **Hints:** each line in `hints` is revealed one at a time.
- **Do not change `id` values or the order of screens** once anyone has
  started playing: saved progress points to those ids.
- Keep every comma and bracket. If the page turns blank after an edit, a comma
  or quote is probably missing next to what you changed.

Visual changes (colours, sizes) are in `style.css`. The colours are at the top,
under `:root`.

---

## 6. After ANY change: raise the version

Phones keep the version they saved for offline use. To make them pick up a
change:

1. Open `sw.js` and change `const CACHE_VERSION = 'v1';` to `'v2'`
   (then `'v3'` next time, and so on).
2. Commit, wait for GitHub Pages to update (1 to 3 minutes).
3. On the phone: open the portal with internet, **close it completely**, and
   open it again. The new version is only switched in when the portal is
   closed, so it never changes in the middle of a mission.

**Freeze the files a few days before the birthday** and do the phone check in
section 3 one last time.

---

## 7. If something goes wrong on the day

| Problem | What to do |
|---|---|
| He pressed something by accident or you need to skip a step | ◈ → PIN → *Omitir etapa actual* or *Ir a la pantalla* |
| A seal is missing or extra in the row | ◈ → PIN → *Corregir inventario* |
| The browser lost the progress (storage cleared) | ◈ → PIN → *Ir a la pantalla* where he was (seals adjust), or *Importar progreso* from a backup |
| The footer says *"No se pudo guardar. Avise al Consejo."* | The browser refuses to save (often a private window). Use a normal window and restore the stage with the panel |
| No internet | Everything works offline except the Google Maps link. Use the printed map and the backup coordinates |
| Phone dies | Use the backup phone: ◈ → *Ir a la pantalla* |

---

## Limits to know about

- Answers and the PIN are visible to anyone who reads the source. This is a
  family game, not a security system.
- No website can guarantee that a browser never clears saved data. The portal
  asks the browser to keep it ("persistent storage"), but keep the backup
  phone and paper answers ready anyway.
- Arrival buttons ("He llegado al destino") are confirmations. There is no GPS.
- Sound is off by default, only plays a short tone after he turns it on, and
  is always silent during Mission V.

## Licences

The fonts Cinzel and EB Garamond are under the SIL Open Font License 1.1. The
licence texts are in `assets/fonts/`. Everything else was made for this gift.
