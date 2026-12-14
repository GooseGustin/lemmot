# Lemmot v1: content and data inventory

Everything that has to be created, recorded, written, drawn, filmed or decided before Lemmot v1 can run. It's based on the v1 scope in the prototype: onboarding, Today, Learn, 6 exercise types, review, Watch (one feed, no replies), the full dictionary, Speak, Reviewer mode, accounts and child profiles.

Quantities are **suggested launch targets**, not requirements. They assume launching with **Units 1–3 complete (15 lessons)** and the other units visible but locked, then releasing about one unit a month.

---

## Where to start: the order of work

Some content can't be made until other content exists. Work in this order:

| Step | What | Why it comes here | Who |
|---|---|---|---|
| 1 | **Standards and governance** (section 1) | Every word, recording and caption depends on the spelling standard, dialect list and consent rules | Community council, linguist, legal |
| 2 | **Master lexicon and curriculum plan** for Units 1–3 (sections 2–3) | Lessons, review cards and the dictionary all draw from one word list | Linguist, teachers |
| 3 | **Recording setup and speaker roster** (section 4) | Avoids re-recording later because of bad audio or missing consent | Producer, speakers |
| 4 | **Record and annotate** Unit 1–3 words, phrases and sentences (section 4) | Exercises can't be built without audio | Speakers, audio editor, linguist |
| 5 | **Pictures** for concrete words and unit banners (section 6) | Pick-the-picture and match-pairs exercises need them | Illustrator |
| 6 | **Author exercise items** (section 3) | Built from the recorded and pictured items | Teachers, content editor |
| 7 | **Dictionary entries** for every lesson word, then common words (section 5) | Fed by the lexicon and recordings | Linguist, speakers |
| 8 | **UI copy, consent texts and their audio versions** (sections 9–10) | Needed for onboarding and Speak | Writer, legal, speakers |
| 9 | **Video clips backlog and subtitling** (section 7) | The feed needs weeks of clips banked before launch | Creators, subtitlers |
| 10 | **Speak prompt bank and reviewer guidelines** (sections 8, 11) | Contribution flow and review | Linguist, council, reviewers |
| 11 | **Configuration** of streaks, milestones, review timing and offline packs (section 12) | Ties it all together | Product, engineering |

**Start this week:** step 1 (decisions) and step 3 (speaker roster plus a recording test). Both take calendar time, so nothing else should wait on them.

---

## 1. Standards and governance (decide before creating anything)

These aren't content, but every piece of content depends on them.

1. **Spelling standard (orthography).** The approved alphabet, special letters and how tone is written.
   - Which tones Berom distinguishes, and the mark for each. The prototype uses á high, ā mid, à low, â falling, ǎ rising only as placeholders.
   - Whether every tone is marked or only some (some writing systems leave one tone unmarked).
   - Rules for splitting words into syllables (needed for "Spelling with tone" and "Spell it slowly").
   - How words are written with no tone marks, used for search ("a" finds à, á, â).
2. **Dialect list.** The approved names of the dialect areas that replace [Dialect area A–D]. Agree which dialect the core lessons are taught in, and how other dialects are labelled (tags on clips, speakers and dictionary entries). An agreed statement that no dialect is more correct is also needed for the app copy.
3. **Restricted speech policy.** What counts as sacred, private or not for sharing outside the community. Reviewers use it for "Restricted", and nothing restricted may appear in lessons, the dictionary, clips or training data.
4. **Consent and data policy.**
   - What "Use for learning in the app" and "Use to train Berom speech technology" each allow.
   - Who decides which projects may use recordings (the council).
   - What happens on withdrawal, including the honest statement that models already trained can't forget a recording.
   - How long data is kept, and where it's stored.
   - Parental consent rules for child profiles (children can't record or reply).
   - Release forms for everyone filmed or recorded, covering speakers, creators and people appearing in clips.
5. **Credit policy.** How contributors and speakers are named: by name, anonymous, or by role and village.
6. **Language of instructions for v1.** The prototype assumes English. Decide whether Hausa ships in v1; if it does, every UI string and explainer below is needed in Hausa too.
7. **Approval workflow.** Who signs off lessons, dictionary entries, clips and culture content, and how quickly. Decide whether one approval or two is required.
8. **Cultural motifs and colours.** The council's approval of the geometric motifs and the earthy colour palette, which replace the current placeholder shapes.

**Output:** a short written standards document, plus signed consent and release templates.

---

## 2. Master lexicon (the single source of truth)

One spreadsheet or database of every Berom word and phrase the app uses. Lessons, review cards, exercises and the dictionary all draw from it, so a word is entered once and reused everywhere.

**Fields per item:**

| Field | Example or notes |
|---|---|
| ID | `W0001` |
| Spelling with tone marks | per the standard in section 1 |
| Search form (no marks) | generated or entered |
| Syllables | split per the rules in section 1 |
| Tone per syllable | e.g. High, Low |
| English gloss(es) | main meaning first, then synonyms for English search |
| Part of speech | noun, verb, greeting, number, phrase… |
| Category | Family, Greetings, Counting, Market, Farming, Festivals, Everyday |
| Unit and lesson where first taught | blank for dictionary-only words |
| Concrete / picturable? | yes/no, which decides whether it needs a picture |
| Dialect notes | variants in other dialect areas |
| Restricted? | yes/no |
| Related words | IDs of related entries |
| Status | draft / recorded / approved |

**Launch target:** about 90 new words and phrases for Units 1–3 (about 6 per lesson), plus about 60 more common words for the dictionary, so **about 150 approved entries**. Also about 60 lesson sentences, about 4 per lesson, used in build-the-sentence, examples and review.

---

## 3. Course content (Learn path, lessons, exercises, review)

### 3.1 Curriculum plan (scope and sequence)
For each of the 6 units (Greetings, Family, Counting, Market, Farming, Festivals):
- Unit title in English, and in Berom if wanted, with audio.
- A one-line unit description (shown on the banner: "Greeting relatives, asking after family").
- A learning goal (what a learner can say or understand by the end).
- Number of lessons. The prototype assumes 5.
- Banner illustration (section 6).

For each **lesson** (15 at launch):
- Lesson title ("Greeting relatives").
- Target words and phrases (lexicon IDs), about 6.
- Target sentences (lexicon IDs), about 4.
- The exercise sequence (section 3.2), about 10–15 items per lesson.
- Estimated time (the prototype shows "about 5 min").

### 3.2 Exercise items (6 types in v1)
Each item needs exactly the data below. "Audio" always means the recording from section 4, normal speed plus slow.

**Pick the picture**
- Target word (lexicon ID) with its audio.
- 4 pictures: 1 correct and 3 distractors from the same category.
- English labels for each picture, shown after checking.

**Match pairs**
- 4 pairs, each a Berom word with its audio, matched to an English meaning or a picture.
- Words should come from the same lesson or unit.

**Build the sentence**
- The English prompt ("Good morning, mother").
- The Berom sentence with its audio.
- Word tiles in the correct order, each with its own audio clip (recorded separately or cut from the sentence).
- 1–2 distractor tiles with audio.
- Any accepted alternative word orders.

**Tone pick**
- Target word with audio.
- Its correct tone pattern, and 3 distractor patterns.
- Each pattern's name for screen readers ("Low, then high").

**Listen and choose**
- Phrase audio.
- 3–4 English options, one of them correct.
- Optional pictures for the options.

**Listen and repeat**
- Reference audio from the speaker.
- Text and English gloss.
- **Pitch annotation:** syllable timings plus the speaker's tone contour, so the app can give tone-aware feedback.
- Feedback lines for common mistakes ("Try a higher tone on the second syllable"). One template set is enough, with per-item adjustments.

**Shared by all exercises:** the correct-answer text and audio shown in the "Almost. Here's how it sounds" sheet, plus a set of encouraging feedback lines. The prototype has "Nice!", "You said that beautifully" and "Good ear"; 10–20 varied lines would be better.

**Launch target:** about 180 exercise items (15 lessons × about 12).

### 3.3 Review (spaced repetition)
- A review card definition for each lexicon item: which exercise types it can appear in (listen and choose, tone pick, pick the picture).
- Generated mostly from the lexicon and recordings, so little new content is needed.
- Review timing rules are configuration (section 12).

### 3.4 Lesson-complete screen
- Celebration copy, in several variants.
- The phrase recorded during the lesson is reused, so no new content.

---

## 4. Audio recordings

### 4.1 What to record (launch, Units 1–3)

| Recording set | About how many | Notes |
|---|---|---|
| Lesson words and phrases, normal speed | 90 | one speaker for v1 |
| Same, slow (careful) speed | 90 | record it, or time-stretch while keeping pitch (test first, since tone must survive) |
| Lesson sentences, normal and slow | 120 | 60 × 2 |
| Build-the-sentence tiles, including distractors | about 80 | can often be cut from the sentence recordings |
| Extra dictionary words, normal and slow | 120 | 60 × 2 |
| Dictionary example sentences | about 200 | 2 per entry; reuse lesson sentences where possible |
| Syllable timing for "Spell it slowly" | 150 entries | annotation on the existing recordings, no new audio |
| Today greetings (morning / afternoon / evening, plus a child variant) | 4–6 | Berom header on Today |
| Welcome greeting (first screen) | 1 | |
| Unit titles in Berom | 6 | optional |
| Speak prompts, reference audio for non-readers | 300 | see section 8 |
| **Read-aloud versions of key screens** | about 15 | see 4.2 |

**Total at launch: roughly 1,000–1,200 recorded items.** About 450 of them are core lesson audio, which is the first priority.

### 4.2 Read-aloud audio for screens (for non-readers and elders)
The design promises an audio version of the important texts:
- Consent intro (onboarding), about 30 s.
- "What does this mean?" for each of the two consent switches.
- The Speak page introduction ("Help Berom speak").
- The withdraw explanation.
- The child-profile explanation.
- The Save-your-progress screen.
- Reviewer instructions.
- The "Why are you here?" options (5), if non-readers should be able to answer them.
- The daily-goal options (3), optional.

Record each in English, and in Berom where it should be (agree which in section 1).

### 4.3 Recording specification
- **Master files:** WAV, 48 kHz, 24-bit, mono. Keep the masters forever, because they're the archive.
- **App delivery:** compressed (e.g. Opus or AAC at about 32–48 kbps mono), loudness-matched (about −16 LUFS) and trimmed of silence. This keeps data costs low.
- **Environment:** a quiet room, the same microphone, a pop filter, 3 takes per item, best take chosen.
- **File naming:** `LexiconID_Speed_SpeakerID_Take.wav`, e.g. `W0001_normal_S01_t2.wav`.
- **Metadata per file:** speaker ID, dialect area, date, consent reference, transcription, gloss, tone pattern, approved by.
- **Annotation:** syllable start and end times, and a pitch (tone) contour for listen-and-repeat and dictionary items.

### 4.4 Speaker roster
- **v1 needs one main voice** for lessons and the dictionary, with a backup speaker in the same dialect.
- For each speaker: name, role (Elder, Teacher), dialect area, signed consent and release, credit preference, and a short bio recording (used if they also appear as creators).

### 4.5 Sound effects
- The correct-answer chime (soft), the lesson-complete sound, and the start and stop recording tones. You can license these; they don't need recording.

---

## 5. Dictionary entries

### 5.1 Fields per entry
Each entry reuses its lexicon row (section 2), plus:

| Field | Notes |
|---|---|
| Audio, normal and slow | one speaker in v1, labelled with speaker role and dialect area |
| Syllable timings | for "Spell it slowly" |
| Tone contour | drawn as the pitch line |
| Picture | only for concrete words |
| 2 example sentences | Berom text, audio, English translation, and source (clip and timestamp, or lesson) |
| Related words | 2–4 links |
| Status shown to the learner | computed from their progress, so no data entry |

### 5.2 Launch target
- Every lesson word, about 90, **must** have an entry.
- Add about 60 high-frequency everyday words, so about **150 entries**.
- Growth after launch comes from "Ask a speaker to add it" requests, which go to reviewers.

### 5.3 Voice search: a dependency, not just content
"Say the word, or hum its tune" needs **speech recognition for Berom**, which doesn't exist yet. The options for v1:
- **(a)** Ship voice search as a later feature and keep typed search.
- **(b)** Use simple matching against the roughly 150 dictionary recordings, which only works for words already in the dictionary.
- **(c)** Use it as the first application of the speech-technology recordings collected in Speak.

The decision affects how many Speak recordings you need early.

---

## 6. Pictures and illustrations

| Item | About how many | Notes |
|---|---|---|
| Concrete word pictures (for pick the picture, match pairs, dictionary) | 60 | flat, warm style, one object per picture, no text |
| Unit banner illustrations | 6 | Greetings, Family, Counting, Market, Farming, Festivals |
| Welcome illustration (hills, rock formations) | 1 | the current placeholder is shapes only |
| Empty-state illustrations | 4–5 | no saved clips, no dictionary results, offline, error, reviewer queue done |
| Lesson-complete celebration shapes | 1 set | geometric motifs, once the council approves them |
| App icon / logo / favicon | 1 set | including a share-preview image for links |
| Default avatars (profiles, child profile) | 2–4 | geometric, not faces |
| Dialect map | 1 | optional in v1, since the dialect step is cut |

**Style guide for the illustrator:** colour palette, line weight, people shown in everyday Plateau life, no mascots, and the council's approval of cultural motifs.

---

## 7. Video clips (Watch feed)

### 7.1 How many
The feed ends each day with "You're caught up for today", and the prototype shows **3 clips a day**. So:
- **The launch backlog should be at least 4 weeks: about 90 clips** (or about 30 at 1 a day, if you choose a gentler pace).
- After launch, a steady flow of about 20 clips a week.
- One **Today's clip** chosen per day, shown on the Today screen.

### 7.2 Per clip

| Item | Spec |
|---|---|
| Video master | vertical 9:16, 1080 × 1920, 15–60 s, clear audio |
| Renditions | HD, plus a Data Saver low-bitrate version |
| Poster frame | a still image shown before playing (Data Saver mode) |
| Berom subtitles, timed **word by word** | needed for tap-a-word; each word linked to its lexicon / dictionary ID |
| English subtitle line | per subtitle line |
| "New words" list | 2–5 lexicon IDs, which drive the Learn button count and sheet |
| Topic / title | "Greetings at dawn" |
| Caption (English) | one line |
| Creator ID | links to the creator profile (7.3) |
| Dialect tag | from the approved list |
| Length | automatic |
| Music or sound credit | if any |
| Suitable for children? | yes/no, for child profiles |
| Release forms | everyone visible or audible |
| Approval | the council reviews for restricted content |

### 7.3 Creator profiles
- Photo, name, role (Elder, Teacher, Creator), village or dialect area, a bio audio clip, verified-speaker status, credit preference and signed agreement.
- Enough creators to make 90 clips. Aim for about 8–12 regular contributors, with elders well represented.

### 7.4 Subtitling workload
Word-level timing is the slowest part of each clip, roughly 20–40 minutes per clip for a trained subtitler. Plan a subtitling team, or a tool that suggests timings for a person to correct.

---

## 8. Speak (voice contributions)

- **A prompt sentence bank of about 300 sentences** at launch. Each needs Berom text, an English translation, **reference audio** (so non-readers know what to say) and a category. Aim for coverage of all tones and sounds, which the linguist plans.
- **Daily prompt sets:** 5 prompts per user per day, drawn from the bank.
- **Data saved per contribution:** prompt ID, contributor ID, dialect, consent choices at the time, device and noise level, date, and review outcome. This is a schema to define, not content to write.
- **Noise check thresholds** (config): what counts as "Quiet enough".
- **"Where your voice helped" project list:** a name and description for each project, e.g. "Helped train the first Berom voice".
- **Thank-you and toast messages** (section 10).

---

## 9. Consent, legal and policy texts

Each needs a final English text and an audio version (section 4.2):
1. Consent intro (onboarding).
2. Consent switch 1, "Use for learning in the app": short label, one-line description, and the "What does this mean?" explanation.
3. Consent switch 2, "Use to train Berom speech technology": the same three parts.
4. The share-your-voice toggle on lesson complete.
5. The reply-consent toggle (not needed in v1, since replies are cut).
6. The withdraw confirmation and the "being removed" notice.
7. The credit options text.
8. The account-gate explanation ("Your recordings need to belong to you…").
9. The child-profile explanation and parental consent.
10. Privacy policy and terms of use (web pages).
11. The SMS code message, WhatsApp message and email template for sign-in.
12. Contributor and creator agreements, and release forms (paper or digital).

---

## 10. Interface copy (all on-screen text)

An inventory of every string, which the developers can export as a list. Groups:
- **Onboarding:** welcome promise ("Hear it. Speak it. Keep it alive."), the 5 "Why" options, the 3 goal options with descriptions, button labels.
- **Today:** greetings (with Berom audio, section 4.1), card titles, guest banner, offline banner, goal-met message.
- **Learn:** unit and lesson titles (section 3), Path / Words labels, dialect filter, locked-unit text.
- **Lesson:** exercise instructions (one per type), Check / Continue / Skip, feedback lines (section 3.2), lesson-complete text.
- **Watch:** tab label, caught-up card, error card, word-card labels.
- **Dictionary:** search placeholder, the "no tone marks needed" hint, listening state, no-results state, section headings, the tone-mark key, the orthography note.
- **Speak and Reviewer:** page intro, prompt labels, noise check, saved toasts, reviewer instructions, Approve / Re-record / Restricted labels and confirmation toasts.
- **Me:** milestone names and descriptions, settings labels and descriptions.
- **Account:** save-progress screen, phone, email and code screens, error messages (wrong code, no connection).
- **System:** offline, loading, error and empty-state texts (human and non-blaming, per the brief).
- **Notifications:** the one gentle daily reminder. Write 5–7 variants so it doesn't repeat.
- **Accessibility labels:** a screen-reader label for every icon button, including the video rail.
- **Share text:** what's sent when someone shares a clip.

**Style:** warm, respectful and brief, calling the user "you". Celebrate effort, never shame missed days.

---

## 11. Reviewer mode

- **Reviewer guidelines:** what "clear, correct, suitable to share" means, with good and bad audio examples.
- **Decision criteria** for Approve, Re-record and Restricted (linked to the restricted speech policy in section 1).
- **Re-record note templates:** gentle, specific reasons ("Background noise", "Please say it a little slower").
- **Reviewer roster:** approved fluent speakers, their dialect areas, and how someone becomes a reviewer.
- **Turnaround target:** how long contributors wait for review (the copy currently says "this week").
- **Calibration set:** about 20 sample recordings that every new reviewer reviews first, so decisions are consistent.

---

## 12. Configuration (product rules to decide and enter)

| Setting | What to decide |
|---|---|
| Daily goal mapping | what activities fill 5, 10 and 15 minutes |
| Streak rules | what counts as a day; time zone (West Africa Time) |
| Streak freezes | how many are held, how they're earned and when they're used |
| Milestones | list and criteria (prototype: First conversation, 100 words, First elder story watched) |
| Review timing (spaced repetition) | intervals, maximum cards per day, what makes a card "due" |
| Retention measure | how "86% remembered" is calculated |
| "Words you can recall" | which words count |
| Reminder | default time, and the one-reminder maximum |
| Offline packs | what each unit download contains, and its size target in MB |
| Data saver | video bitrate and poster behaviour |
| Child profiles | which features are hidden, and which content tags are allowed |
| Dialect defaults | which dialect lessons use, and how dialect filtering works |
| Clip schedule | how many new clips a day, and release time |

---

## 13. Launch checklist (minimum to go live)

- [ ] Standards document approved (spelling, tones, dialects, restricted speech, consent)
- [ ] Release and consent templates signed by all speakers and creators used
- [ ] Lexicon: about 150 approved entries
- [ ] Units 1–3: 15 lessons, about 180 exercise items, all approved
- [ ] Audio: about 450 core lesson recordings, plus dictionary and prompt audio, edited and annotated
- [ ] About 60 word pictures, 6 unit banners, welcome and empty-state illustrations, app icon
- [ ] Dictionary: about 150 entries with audio, syllable timings and 2 examples each
- [ ] Watch: about 90 clips (or 30 at 1 a day) with word-timed Berom subtitles and English, poster frames and both renditions
- [ ] 8–12 creator profiles
- [ ] Speak: about 300 prompts with reference audio, and the project list
- [ ] Reviewer guidelines, roster of at least 3 reviewers, calibration set
- [ ] All consent and legal texts, with audio versions
- [ ] Full UI copy inventory, including accessibility labels and notification variants
- [ ] Configuration decisions recorded (section 12)
- [ ] Voice-search decision made (section 5.3)

---

## 14. Not needed for v1 (held for later)
Listed so nobody spends effort on them yet:
- Dialect onboarding step and dialect map.
- Placement quiz questions (5 listening items with options).
- Fill-the-gap, minimal-pairs and say-what-you-see items, including minimal-pair word sets.
- Watch replies, reply prompts and reply moderation.
- Elders / Songs / Challenges feed curation and challenge prompts.
- Culture notes: text, audio and illustration per unit.
- Extra speakers per dictionary word (aim for 3, from different dialect areas).
- Hausa (or Berom) interface translation, unless decided otherwise in section 1.
