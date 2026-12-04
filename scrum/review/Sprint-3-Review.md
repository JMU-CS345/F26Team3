# Sprint Review Report: Sprint 3

*Copy this file into `scrum/review/` using your team's naming format. Fill in every field. Replace the italic guidance with your team's information. Due by 11:59 p.m. on the day of the review.*

---

## 1. Meeting Details

**Date:** 12/4/26

**Scrum Master:** Anna

**Attendees:** Anna, Sam, Nic, Brandon

**Absent:** N/A

**Presenter:** Sam

**Deployed build reviewed:** (https://jmu-cs345.github.io/F26Team3/)

**Release PR into `production`:** 809be1cf00c3f4fa5df0bfe76da577eefa551dfc

---

## 2. Sprint Goal

*Tell the stakeholder whether the sprint delivered what it set out to.*

**The goal we set:** Our player can explore a lively over world and go into new dungeons with a fully animated and colored smiski.

**Did we meet it?** *(Yes / Partly / No, and one sentence explaining why)* Yes because Smiski is able to go through many different parts of the over world, including the caves and shops. The smiski is properly colored and he also is fully animated when he moves around. 

_

---

## 3. Committed Items: Done or Not Done

*Done means the item meets every point of your Definition of Done, including "works in the deployed build." There is no "mostly done."*

*The presenter credits the members who built each story during the demo.*

| Issue # | User story | Estimate | Owner | Done? | Built by |
|---------|------------|----------|-------|-------|----------|
|  66         |  As a user, I want the overworld to be more interactive, so that it feels more alive when I play          |   3       |   Anna     |  Yes     |       Anna    |
|   18      |   As a user, I want smiski to change colors based on his mage type, so that I can know what kind of mage I am playing as          |     1     |  Sam     |    Yes   |   Sam        |
|   68      |      As a developer, I want smiski to have a sprite sheet so that I can make a walking animation      |      3    |     Sam  | Yes      |  Sam         |
|   69       |   As a user, I want my character to have a walking animation, so that my character looks more alive and doesn't just slide around           |    5      |    Nic   |   Yes    |    Nic       |
|     70    |  As a user, I want there to be enemy encounters and chest encounters, so that there is something to do when I enter the dungeon          |      5    |  Brandon     |    Yes   |      Brandon     |

---

## 4. Metrics

| | Points |
|---|---|
| Committed |17 |
| Completed |17 |
| Completion rate | 100% |

**Velocity history:**

| Sprint | Committed | Completed |
|--------|-----------|-----------|
| 1      |     8      |   6        |
| 2      |  14         |   14        |
| 3      |   17        |      17     |
| 4      |           |           |

**What explains the difference between committed and completed?** There is no difference this time, we completed all of our committed points. 


---

## 5. Demo

*For each completed story, list the acceptance criteria and show that each one passed in the deployed build.*

*Presenter: be ready to explain and answer questions about every completed story, including work you didn't build.*

### Issue #66: Make Overworld more interactive 

- [x] A cave shows up that the player comes out of
- [x] A new cave for the next dungeon is in the world
- [x] A shop somewhere on the screen

### Issue #18: Smiskiness

- [X] Smiski changes colors based on mage type
- [X] Each color is distinct
- [X] Change is persistant during gameplay

### Issue #68: Smiski animation sprite sheet
- [X] There is a sprite sheet for smiski in all four directions
- [X] There is a sprite sheet for every color

### Issue # 69: Walking animation
- [X] The character has walking animation in all four directions
- [x] The animation only plays when the character walks

### Issue #70: Enemies and chests
- [X] There were enemies that spawn in the dungeon
- [X] An encounter opens a placeholder screen


*(Repeat for each completed story.)*

---

## 6. Incomplete Work

*What happens to each item that is not done? Return it to the backlog and re-estimate it, even if the estimate stays the same. (Sprint 4: write "n/a")*

N/A

| Issue # | What remains | New estimate | Back in backlog? |
|---------|--------------|--------------|------------------|
|         |              |              | [ ]              |
|         |              |              | [ ]              |

---

## 7. Stakeholder Feedback

*Record what the instructor said: what they liked, what should change, and any new priorities. (Sprint 4: write "n/a")*

New priorities with adding things to the shop and making a combat mechanic. We should also polish things that bug us, like making the dungeon colors less ugly. He likes the shop, but not that there was nothing in it. 

_

---

## 8. Backlog Changes

*How did the backlog change in response to the feedback? (Sprint 4: write "n/a")*

**New stories added:** N/A

**Priorities changed:** We won't have any crazy fight mechanics, just something that makes the game more enjoyable to play but easy to implement. 

**Stories removed:** N/A

**If no change was needed, why not?** _

---

## 9. Quality

*Give the stakeholder an honest picture of the build's quality.*

**CI status on `production`:** Passing!

**Number of specs:** 79

**Known bugs in the deployed build:** You can walk off the screens in the picker screen and the over world. Flower hit boxes are hard to find.

---

## 10. Checklist

- [X] Demo given from the deployed GitHub Pages build
- [x] Demo given by one presenter, crediting the members who built each story
- [X] Release PR merged before the review begins
- [X] Every committed item marked Done or Not Done
- [X] Every item marked Done has all its acceptance criteria checked in section 5
- [X] Metrics filled in, with the committed/completed difference explained
- [X] Stakeholder feedback recorded (Sprint 4: n/a)
- [X] Backlog updated, or the reason no change was needed explained (Sprint 4: n/a)
- [X] Report committed to `scrum/review/` via pull request by 11:59 p.m. on the day of the review
