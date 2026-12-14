# Sprint Retrospective Report: Sprint 3

*Copy this file into `scrum/retrospective/` using your team's naming format. Fill in every field. Replace the italic guidance with your team's information. Due by 11:59 p.m. on the day of the retrospective.*

---

## 1. Meeting Details

**Date:** 12/4/26

**Facilitator:** Anna

**Attendees:** Sam, Nic, Brandon

**Absent:** N/a

---

## 2. Last Sprint's Action Items

*Did we do what we said we would? Did it help? (Sprint 1: write "n/a")*

| Action item | Owner | Done? | Did it help? |
|-------------|-------|-------|--------------|
|      Implement a walk animation       |   Nic and Sam    |  Yes     |        Yes      |
|   Create caves and buildings for the over world          |  Anna     |  Yes     |       Yes       |

---

## 3. The Sprint in Numbers

*Use these to ground the discussion in evidence.*

**Points committed / completed:** 17 / 17

**PRs merged:** 9

**CI runs failed / total:** 1 / 17 *(In your repo's **Actions** tab, count the runs from this sprint's dates. Use the **Status** filter to find the failed ones.)*

**Stories carried over:** N/A

---

## 4. Observations

*Every member contributes at least one item. Be specific: "three PRs waited more than two days for review" is more useful than "communication could be better."*

*A concrete observation says what happened and backs it up with a specific PR, story, date, or number. Filling in section 3 isn't enough on its own: use its numbers in your observations where they help explain what happened.*

### What went well

- Nic: The sprite sheets were very easy to work with and went into the game very easily
- Brandon: Implementing the randomly spawning part for the chests went out well, not spawning in the walls
- Sam: The sprite sheet was faster to make than I expected
- Anna: The cave spawning into the dungeon was easy to do and the shop was fun to draw

### What did not go well

- Nic: Smiski is a bit wide because he is being drawn in a square, but he is a rectangle shape
- Brandon: I kept having to fix conflicts because people wouldn't merge my PR's before working on main
- Sam: Smiski is a little more pixelated than I would have liked
- Anna: I made a branch based off of a non-main branch and had to do a lot of merge conflicts

### What puzzled us or what we want to try

- We want to try to fix the smiski dimensions 
-

---

## 5. Root Cause

*Pick the most important problem from above and ask "why?" until you reach something the team can change.*

**Problem:** Smiski is too wide

**Why?** Because he is being drawn in a square

**Why?** Because thats how Nic made the hit box

**Why?** Because he didn't take the time to figure out the width of smiski

**Root cause:** Smiski is a rectangle and the hitbox is a square

---

## 6. Action Items for Next Sprint

*Two or three items. Each one has an owner and a way to tell whether it worked. (Sprint 4: write "n/a")*

| Action item | Owner | How we will know it worked |
|-------------|-------|----------------------------|
|   Implementing the shop so there are items          |   Anna    |      There will be items in the shop                       |
|  Fix smiski's proportions           |   Nic    |       Smiski will be less fat                      |
|     Make the dungeon less ugly        |   Sam    |      The duneon will not be orange and blue                       |

---

## 7. Constitution Changes

*Did this retrospective show that a rule in CONSTITUTION.md isn't working? If so, propose the change here and make it through a pull request. If not, explain why no change is needed. (Sprint 4: write "n/a")*

**Proposed change:** none

**Pull request:** none

**If no change is needed, why not?** Our team is working very well together at this point, we have found a nice rhythm 

---

## 8. Checklist

- [X] Every member contributed observations
- [X] Last sprint's action items reviewed
- [X] A root cause identified
- [X] Action items have owners and success measures (Sprint 4: n/a)
- [X] Action items added to the board or next planning report (Sprint 4: n/a)
- [X] Constitution change proposed through a pull request, or the reason none is needed explained (Sprint 4: n/a)
- [X] Report committed to `scrum/retrospective/` via pull request by 11:59 p.m. on the day of the retrospective
