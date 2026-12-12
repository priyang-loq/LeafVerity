# Impulse Sprint 2 — Round 1 Evaluation Preparation

## Confirmed slot

- **Date:** Monday, 21 December 2026
- **Time:** 14:00–14:30 IST
- **Format:** one-on-one reviewer session
- **Purpose:** present progress, discuss doubts/challenges, receive mentoring feedback
- **Selection:** performance in this session determines selection for the next round
- **Slot policy:** booking cannot be changed through the portal. If the team cannot attend, contact the eYIC team as instructed by the portal.

## What reviewers are likely to assess

Prepare to explain:
1. Is the problem real and clearly scoped?
2. Who experiences it, and how frequently?
3. What evidence supports the problem?
4. What exactly is the team's solution?
5. What is genuinely different from existing FLC graders?
6. Is the measurement method technically sound?
7. How will the team obtain reliable ground-truth labels?
8. What has actually been built?
9. What remains incomplete and why?
10. What will be built next, by whom and using what resources?
11. How will the team test accuracy, repeatability, speed and cost?
12. Can the team execute the plan?

## Suggested 30-minute structure

| Time | Activity |
|---|---|
| 0–3 min | Team and problem |
| 3–7 min | Evidence, users and current workflow |
| 7–12 min | Solution architecture and Challenge Receipt |
| 12–17 min | Live software prototype demonstration |
| 17–22 min | Hardware architecture, calibration and validation plan |
| 22–27 min | Risks, limitations, timeline and team responsibilities |
| 27–30 min | Reviewer questions and feedback |

Follow the reviewers' lead if they want to interrupt or go deeper.

## Opening statement

“We are Team JECYantraRaiders from Jorhat Engineering College, working on LeafVerity. Small tea growers may not have an independent way to verify the Fine Leaf Count grade assigned to their green leaf at Bought-Leaf Factories. We propose a portable, grower-operated gravimetric-vision system that estimates class-wise leaf mass using calibrated imaging and sample weight, then creates a QR-coded Challenge Receipt that the grower can retain and compare with the factory-stated grade. We have built a software prototype demonstrating the workflow. Our next challenge is to establish the reference FLC protocol, build the controlled imaging and weighing rig, and validate the estimator using real samples.”

## Be transparent about the examination overlap

Suggested wording:

“Our end-semester examination schedule overlapped with Impulse Sprint 01, so we prioritised completing the software workflow and could not progress the physical hardware as much as planned. We do not want to overstate our progress. We have used the prototype to clarify the workflow and identify the technical requirements. Our next phase is to focus on the capture chamber, load-cell integration, reference protocol and real-sample validation. We have prepared a staged plan so that we can demonstrate measurable milestones rather than promise an unvalidated complete device.”

Do not imply the physical hardware is already built if it is not. The evaluation is on 21 December; check the team's actual examination schedule before promising a delivery date.

## Questions the team should ask reviewers

Prioritise these:
1. Which FLC reference method and category definitions should we use for ground truth in Assam?
2. Can you connect us with a Tocklai expert or a BLF grader to validate our sampling and sorting protocol?
3. For a first prototype, would you recommend starting with RGB + load cell and treating NIR as a later experiment?
4. What minimum number and diversity of pure-class and mixed samples would make an initial validation credible?
5. Which performance metrics and acceptance thresholds would you expect us to report?
6. What is the most important risk in our proposed gravimetric-vision approach that we should test first?

## Likely reviewer questions and answer direction

### Why not just use a normal camera?
A camera alone gives image features or pixel area, not reliable class-wise mass. Leaf classes can differ in thickness, shape and overlap. We propose combining controlled imaging with sample weight and calibration against independently weighed reference classes.

### Why is a load cell necessary?
It provides a physical mass measurement for the sample and anchors the class-wise mass estimation. It does not, by itself, identify which class each gram belongs to.

### How will you get ground truth?
First confirm the accepted FLC procedure with Tocklai/domain experts. Then prepare pure-class reference samples, weigh them independently, define annotation rules and validate on mixed samples with independently established class masses.

### Is your AI model trained?
No. The current web prototype uses HSV/image-feature heuristics and manual adjustment. A trained model requires a properly labelled, representative dataset and independent validation.

### Have you tested real tea leaves?
The current demonstration is based on synthetic/sample interface inputs, not a validated real-tea-leaf dataset. Real sample collection and testing are next steps.

### What is your novelty if other FLC machines exist?
We do not claim to be the first FLC grader or first grower-facing tool. Our focus is a low-cost, grower-controlled counter-assessment record that the grower retains and can compare with the factory's stated grade.

### How will you make it affordable?
We will prepare a bill of materials, compare low-cost camera, lighting, load-cell and compute options, and measure the cost of the minimum viable rig. Do not quote a final device price until components and build costs are known.

### What if leaves overlap?
The first prototype will use a controlled monolayer sample arrangement and quality checks. The team will quantify how overlap affects error rather than claim the algorithm can already unmix overlapping leaves.

### Why NIR?
NIR is an experimental channel. We will test whether it improves classification beyond RGB. It is not a prerequisite for the first working prototype and we will not claim direct lignin or moisture measurement from 850/940 nm.

### How will the receipt help if factories do not accept it?
The receipt does not force a factory to change its grade. It gives the grower a traceable independent record and a basis for discussion, association-level support or future evidence collection.

## Demo checklist

- Laptop charged and charger packed.
- Website runs locally and all nine pages open.
- Synthetic demo ready; label it clearly as synthetic.
- Sample Scanner workflow tested.
- Receipt generated in advance.
- Screenshots and short screen recording available as backup.
- Project architecture diagram available.
- Draft bill of materials and hardware block diagram available.
- Research dossier and exact citations accessible offline.
- Team roles and next milestones agreed.
- One spokesperson controls the flow; teammates answer their technical areas.
