# Sprint Planning Report: Sprint 4

*Copy this file into `scrum/planning/` using your team's naming format. Fill in every field. Replace the italic guidance with your team's information.*

---

## 1. Meeting Details

**Date:** 12/7/26

**Scrum Master:** Anna 

**Attendees:** Anna, Sam, Brandon, Nic

**Absent:** N/A

---

## 2. Sprint Goal

*One or two sentences describing a playable outcome, not a list of tickets. e.g., "A player can create a character and enter the first dungeon."*

A player can get money from the chests to pay for potions in the shop. They can use these potions to gain abilities to fight enemies in a prettier dungeon. 

---

## 3. Capacity and Velocity

**Sprint dates:** 12/7 to 12/14

**Velocity last sprint (points completed):** 17 *(Sprint 1: write "n/a")*

**Average velocity so far:** 12.33

**Known absences or reduced availability this sprint:** N/A

**Points committed this sprint:** 23

**Why this commitment is realistic:** *(Compare it to your velocity and capacity. If you are committing more than last sprint's velocity, explain why.)*

We have been able to complete the other sprint velocities. Last sprint we completed 17 points and established the core game. We have the base classes we need to implement these features already which is why we can take on the full 23 points.

---

## 4. Committed Backlog Items

*Every item listed here must meet the Definition of Ready in your constitution. Items should be taken from the top of the product backlog in priority order. If you skipped a higher-priority item, explain why under "Notes".*

| Issue # | User story | Estimate | Owner | Ready? |
|---------|------------|----------|-------|--------|
|   84      |  As a user, i want to be able to purchase potions so that I can use their spells against enemies          |     5     |   Anna    | [X]    |
|    85     |    As a user, I want the dungeon to have cool walls and floors as well as enemy drawings and coins and an enemy encounter screen, so that my eyes are not assaulted        |     5    |    Sam   | [X]    |
|    86     |    As a user, I want to pick up coins from chests, so that I can buy potions        |    2      |   Sam    | [X]    |
|  87       |   As a developer, I want a list of spells, so that everyone knows what the spells are called and what they do         |    1      |    Anna   | [X]    |
|   88      |     As a user, I want to have an inventory, so that I can store my spells and my coins        |     2     |   Nic    | [x]    |
|   89   | As a user, I want there to be a fight mechanic, so that I can defeat my enemies | 5 | Brandon | [X] |
| 90 | As a developer I want there to be an enemy class so that there is something to fight  | 3| Nic| [X] |

**Total points:** 23

**Notes:** #84–#90 were pulled in priority order from the top of the backlog.

---

## 5. Task Breakdown

*Break each story into tasks. Include tasks for writing tests and reviewing PRs, not only coding.*

### Issue #84: Potions

- [ ] Draw potion icons to put in the shop
- [ ] Allow player to buy the potion once
- [ ] Add the spells to inventory
- [ ] Create tests
- [ ] Create pull request
- [ ] Review pull request

### Issue #85: Dungeon Drawings

- [ ] Draw Dungeon wall and floor tiles
- [ ] Replace placeholders with new drawings
- [ ] Draw enemy icon 
- [ ] Replace placeholder with new enemy drawing
- [ ] Draw encounter screen with enemy and smiski
- [ ] Replace placeholder encounter screen
- [ ] Draw smiski coin
- [ ] Replace placeholder in the encounter screen (Chest -> coin)
- [ ] Create tests
- [ ] Create pull request
- [ ] Review pull request


### Issue #86: Coin Mechanic
- [ ] Add text to say how many coins they got
- [ ] Add coins to inventory
- [ ] Create tests
- [ ] Create pull request
- [ ] Review pull request

 ### Issue #87: List of spells 
 - [ ] Create a list of spells in a text file
 - [ ] Add discriptions for the spells
 - [ ] Create tests
 - [ ] Create pull request
 - [ ] Review pull request

### Issue #88: Inventory
- [ ] Create a data sturcture to hold the items
- [ ] Create ways to access it and add / remove things
- [ ] Create an attribute for the coin count (wallet)
- [ ] Create tests
- [ ] Create pull request
- [ ] Review pull request

### Issue #89: Fight Mechanic 
- [ ] When the user touches enemy, it will go to fight screen
- [ ] place holder spells 
- [ ] When the user clicks the key corresponding to the spell, the enemy will lose health
- [ ] When the enemy's health hits zero, the enemy encounter is over and the icon is gone
- [ ] Create tests
- [ ] Create pull request
- [ ] Review pull request

### Issue #90: Enemy class
- [ ] Create the class file with a constructor
- [ ] Give the enemy an inventory (spells)
- [ ] Give the enemy a health bar
- [ ] Create tests
- [ ] Create pull request
- [ ] Review pull request


---

## 6. Work Distribution

| Member | Stories owned | Points |
|--------|---------------|--------|
|  Anna      |      2         |     6   |
|   Nic      |      2         |     5  |
|  Sam      |   2            |    7    |
|    Brandon    |      1         |    5    |

*If the work is not balanced, explain why:*

The work is pretty balanced overall, some stories are smaller and are easily added to other stories. 

---

## 7. Stories Split or Deferred

*Did you split any stories that were too large for one sprint, or move stories back to the backlog? List them and say why.*

N/A

---

## 8. Retrospective Follow-Through

*Which action items from last sprint's retrospective are part of this sprint's plan, and how? (Sprint 1: write "n/a")*

| Action item | How it shows up in this sprint |
|-------------|--------------------------------|
|   Implementing the shop so there are items          |      Adding potions to the shop                           |
|  Make the dungeon less ugly           |       New tiles being drawn                         |

---

## 9. Risks and Dependencies

*What might stop the team from meeting the sprint goal? Which stories depend on others being finished first?*

Nic's enemy class needs to be created before brandon can use it for his enemy screen. Sam's coin mechanic is dependant on Nic's inventory system. Adding potions to the inventory is dependant on Nic's inventory system. 

---

## 10. Checklist

- [X] Sprint goal written
- [X] Every committed story meets the Definition of Ready
- [X] Every story has an owner
- [X] Board updated: committed stories in the sprint, tasks created
- [X] Commitment compared to velocity
- [X] Report committed to `scrum/planning/` via pull request
