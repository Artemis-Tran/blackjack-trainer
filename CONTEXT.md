# Blackjack Training

The language used to describe blackjack rules, decisions, and training activities in the application.

## Language

**Basic Strategy**:
The mathematically preferred player action for a decision scenario under the active table rules, based on expected value.
_Avoid_: The book, perfect play

**Strategy Rule**:
The complete ordered policy used by the authoritative strategy data for a Player Hand and dealer upcard: take the first legal action in its fallback sequence. The trainer resolves this policy against the current situation and Table Rules; learners choose only the resulting Player Action, not the fallback sequence.
_Avoid_: Chart value, answer

**Equivalent Actions**:
Two or more currently legal Player Actions explicitly established by the authoritative strategy data as equally preferred for the same Strategy Situation and Table Rules. Each receives full grading credit; internal rules that resolve to the same action do not create learner-visible equivalence, and a merely small expected-value difference does not make actions equivalent.
_Avoid_: Close enough, alternate answer

**Player Action**:
One of Hit, Stand, Double, Split, or Surrender. Practice presents only actions legal for the current situation and grades the selected action against the resolved Strategy Rule; Insurance and Even Money are wager decisions outside the trainer's hand-play vocabulary.
_Avoid_: Move

**Player Hand**:
The concrete cards presented to the player, preserving each card's rank. Only equal ranks form a pair; mixed ten-valued ranks form a hard total.
_Avoid_: Strategy row

**Strategy Situation**:
The normalized Basic Strategy lookup key formed from a hard total, soft total, or pair rank together with the dealer upcard. Classify pairs first, then soft totals, then hard totals. It covers actionable fresh two-card hands: hard 5–20, soft 13–20, and pairs 2–Ace against dealer 2–Ace; dealer ten-valued ranks share value 10. Equal-rank ten-valued pairs share the pair-of-10s Strategy Rule after pair eligibility is established. Natural blackjack and other automatic terminal states are not Strategy Situations.
_Avoid_: Hand

**Decision Scenario**:
An isolated Basic Strategy prompt containing a fresh two-card Player Hand and a dealer upcard, with no prior split or other hidden hand history.
_Avoid_: Round, simulated hand

**Table Rules**:
The rule configuration under which Basic Strategy is evaluated. The MVP fixes a six-deck, 3:2, dealer-peek game with double on any first two cards, up to four split hands, and one card on split aces; dealer S17/H17, double after split, and late surrender are configurable.
_Avoid_: Options, game settings

**Training Progress**:
The learner's single lifetime history of practice performance across visits, persisted locally until explicitly cleared. The MVP has no separate resettable practice period.
_Avoid_: Account stats, profile

**Attempt**:
The first graded Player Action submitted for one presentation of a Decision Scenario or selected chart cell. Only a currently legal action can become an Attempt; duplicate submissions on that presentation do not count, while a later presentation of the same Strategy Situation is a new Attempt.
_Avoid_: Click, answer

**Chart Progress**:
The latest graded state of each Chart Practice cell for one Table Rules configuration, persisted across visits as a reusable worksheet. It is separate from lifetime performance history and may be cleared without erasing Attempts.
_Avoid_: Chart accuracy, completed chart

**Recent Mistake**:
An incorrect Attempt retained in chronological history with the situation, submitted action, accepted action or Equivalent Actions, practice mode, and Table Rules needed to understand it. A later correct Attempt does not erase it.
_Avoid_: Weak spot, unresolved error

**Scenario Run**:
One uninterrupted period in Scenario Practice under unchanged Table Rules. Leaving the mode, reloading the application, or changing Table Rules ends the run.
_Avoid_: Session, game

**Streak**:
The number of consecutive correct Attempts in the current Scenario Run, reset by an incorrect Attempt. It is not part of persisted Training Progress.
_Avoid_: Winning streak, win streak
