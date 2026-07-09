# Gym Tracker

Personal lifting log for recording sets during a workout, with just enough past performance context to push for strength improvements, plus a light body check-in for cut/lean-bulk tracking. V1 is single-trainee; each Trainee owns their own history.

## Language

**Trainee**:
The person whose Routine, Sessions, Sets, and Body Check-ins are being tracked. V1 has one Trainee (you); later each friend or family member would be their own Trainee with separate data.
_Avoid_: User (when meaning the lifter), account holder, athlete, client

**Routine**:
The Trainee's single ordered cycle of Day Templates. It evolves in place (add, rename, reorder, remove Day Templates). Removing a Day Template does not delete past Sessions that used it. V1 has one Routine, not multiple named splits. Initial Day Template order is set deliberately in the one-time seed, not inferred from history.
_Avoid_: Program, plan, schedule, PPL (as a required structure), routine version, multiple routines

**Day Template**:
A named slot in the Routine with a personal list of Exercises (e.g. Legs & calves, Back / arms / forearms, Shoulders & abs). Created and ordered by the Trainee. Used to start a Session; not a hard constraint on what can be logged that day. Adding an Exercise mid-Session does not change the Day Template; template edits happen deliberately outside the Active Session. Initial Exercise lists in the seed come from the last Session of that Day Template.
_Avoid_: Workout type, session type, push/pull/legs day (unless the Trainee names one that way)

**Suggested Day Template**:
The next Day Template in the Routine after the last completed Session's Day Template. Shown as a soft default when starting a Session; the trainee can start any other Day Template instead.
_Avoid_: Next workout, required day, queue

**Dashboard**:
The home screen that summarizes Body Check-in, Training Phase, recent Sessions, and Suggested Day Template, then routes the Trainee to Start a Session or Body Check-ins. Not a place to log Sets.
_Avoid_: Home feed, overview hub, analytics home

**Session**:
A single gym visit, usually started from a Day Template, containing the Exercises actually performed. The Day Template's Exercises appear as a vertical list; the Trainee can open any Exercise first (e.g. if a machine is taken). Each Exercise appears at most once per Session — reopen it to add more Sets. Progress on each row is implicit (e.g. sets logged so far), not an explicit done flag. May end before every Exercise on the Day Template is done. Only one Session is active at a time.
_Avoid_: Workout day, training day, log entry, forced exercise order, exercise completed state, duplicate exercise blocks

**Active Session**:
The Session currently in progress. Logging Sets applies to this Session until it is ended. After Log Set, the Trainee stays on that Exercise so the next Set can be logged immediately. Only one Active Session is allowed; starting another prompts to end the current one first.
_Avoid_: Current workout, open log, concurrent sessions

**Discard Session**:
Removing an Active Session so it never becomes history. Allowed freely when it has no Sets; if Sets exist, requires confirmation. Discard does not change the Suggested Day Template.
_Avoid_: Cancel workout, delete history

**Ended Session**:
A Session closed by the Trainee (End Session) or by idle auto-end after a long gap with no Log Set (e.g. 12 hours). Ending advances the basis for the Suggested Day Template only when the Session has at least one Set. Ended Sessions are browsable in history (read-only first; Set Correction secondary).
_Avoid_: Completed workout (when meaning every exercise done), finished day, midnight auto-end

**Session Note**:
An optional short free-text note on a Session (how the Trainee felt, what went wrong, context). Not entered between Sets; typically at End Session or afterward. Not per Set.
_Avoid_: Set note, journal entry, diary

**Set Correction**:
Changing or removing a Set that was logged by mistake. Quick undo covers the last Log Set; any Set in the Active Session can be edited or deleted. Fixes on an Ended Session are allowed but secondary.
_Avoid_: History rewrite, audit log

**Setup**:
The Trainee's preferences screen — Rest Timer auto-start, Light/Dark theme, and other non-logging prefs. Reached from the Dashboard (and optionally from an Active Session header); not part of the Set-logging path.
_Avoid_: Settings, account page, profile, preferences hub (as a second surface)

**Rest Timer**:
An optional countdown that auto-starts after Log Set by default (two minutes), with a Setup toggle to turn auto-start off. Non-blocking — the Trainee can dismiss it, log the next Set, or leave the screen without waiting for it to finish.
_Avoid_: Prescribed rest, mandatory rest, rest between exercises

**Exercise**:
A named movement performed within a Session. Comes from the Catalog or is created as a Personal Exercise; the same Exercise identity is what Last Performance and Recent Average attach to.
_Avoid_: Movement, lift, activity

**Catalog**:
A small starter list of common Exercises (enough to cover the Trainee's usual lifts), plus whatever the seed maps from existing history. Not a large public exercise database. Personal Exercises cover anything missing.
_Avoid_: Exercise database, global library, marketplace, exhaustive catalog

**Personal Exercise**:
An Exercise the trainee adds that is not in the Catalog (or a customized name they prefer). Same rules as any other Exercise for logging and history.
_Avoid_: Custom lift, user exercise, freeform name only

**Set**:
One logged attempt of an Exercise, recorded as a single weight in kilograms and reps. Primary weight adjustment is 2.5 kg steps; finer increments are available when the load is not a 2.5 kg multiple (e.g. cable stacks). Per-side vs total is a Trainee convention, not a separate field.
_Avoid_: Rep, attempt, round, lb (for lifting load), left/right load

**Suggested Set**:
The weight and reps proposed for the next Set of an Exercise, taken from Last Performance for that Set index when it exists; beyond that count, sticky from the previous Set in this Session. Adjusted with buttons, not typing. Last Performance is still shown in full as read-only reference even when today's Set count differs.
_Avoid_: Target, prescription, planned set, goal set

**Drop Mark**:
An optional flag on a Set indicating it was performed as a drop set (lighter follow-up after a heavier Set). Still a normal Set of weight and reps; the mark is only a label. No separate failure flag in v1.
_Avoid_: Dropset chain, linked set, burnout set, failure mark

**Last Performance**:
The Sets logged the most recent prior time this Exercise was performed, shown set-by-set as the baseline to beat.
_Avoid_: Previous workout, last session (when referring to an Exercise)

**Set Comparison**:
A light better / same / worse cue for a logged Set against Last Performance at the same Set index. Higher weight is better; same weight with more reps is better. Drop Mark does not change the comparison.
_Avoid_: Session score, streak, badge, PR celebration

**Recent Average**:
The average weight and average reps of the best Set from each of the last three times this Exercise was trained (shown as e.g. 82.5 kg × 8). Best Set means heaviest weight, then most reps at that weight if tied. Shown only once at least three prior times exist. No warm-up vs working distinction.
_Avoid_: PR, trend, progress chart, warm-up mark, estimated 1RM

**Body Check-in**:
A simple record of body weight in pounds (required) and body fat percentage (optional), separate from lifting Sets, used to track cut and lean-bulk progress. Logged anytime, not tied to ending a Session. Multiple check-ins per day are allowed. Can be edited or deleted if logged wrong. BMI is not stored.
_Avoid_: Weigh-in (alone), physique log, macros, calorie entry, BMI, one-per-day merge

**Training Phase**:
A dated physique goal period for the Trainee: cut, maintain, or bulk. Switching phase closes the previous period and starts a new one, so current and past phase durations are visible. Does not change Set Comparison math.
_Avoid_: Diet mode, macro plan, program block, mesocycle
