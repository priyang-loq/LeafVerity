# Official eYIC Portal Submission — LeafVerity

This document preserves the team's submitted portal text. Treat it as the authoritative record of what was submitted for the ideation/zeroth proposal. Do not silently change the claims when preparing for the evaluation; if the team has updated its technical understanding, explain the update clearly.

## Project

**LeafVerity— Affordable AI-Based Fine Leaf Count Scanner for Small Tea Growers**

## Theme

Agriculture

## Zeroth proposal

Continuing with it

## Problem statement

**Type:** Custom problem

**Submitted text:**

Green-leaf pricing for Assam’s small tea growers depends on Fine Leaf Count (FLC), which Bought-Leaf Factories still assess through subjective, manual inspection. A peer-reviewed survey of 379 Dibrugarh growers found 51.72% considered pricing unfair, and a 2023 consultation (AASTGA-ABSTGA/Solidaridad) recorded growers demanding an objective “proper calculation machine” to stop discriminatory rejection of standard-quality leaf. This happens at every delivery, leaving growers with no independent way to verify or contest the grade assigned to their leaf.

## Proposed Solution / Idea

**Submitted text:**

LeafVerity is a portable, grower-operated gravimetric-vision device. A weighed leaf sample is captured under multi-frame imaging — cross-polarized, standard, and NIR-backlit light — and an AI model estimates per-class leaf mass from optical features, trained on separately weighed pure-class reference trays and validated against mixed-sample fractions. Results generate a “Challenge Receipt” — a QR-coded, timestamped record pairing the grower’s reading with the factory’s stated grade, displaying both values and their difference, alongside any published Tea Board benchmark price for context. Grading rules are stored as swappable regional profiles, designed to adapt beyond Assam. Available in Assamese. Moisture detection is phased/experimental. Built for individual or cooperative ownership, at a cost well below existing enterprise-oriented graders.

## Novelty / USP

**Submitted text:**

LeafVerity’s distinction is the workflow, not an unproven claim to new imaging science: a low-cost, grower-controlled “Challenge Receipt” that the grower retains, pairing their independent reading with the factory’s stated grade, images, and method version—built for individual and small-grower access rather than factory-side procurement systems. We will test this against existing graders’ actual reach to small growers directly.

## Target Users & Impact

**Submitted text:**

Primary users: small tea growers near Jorhat, deployed through SHG or collection-point shared ownership as our initial model. Secondary beneficiaries: grower associations (AASTGA) and Tea Board monitoring committees, who could use aggregated Challenge Receipts as supporting evidence. Prototype-stage goal: deliver a scan-and-inference step under 60 seconds within the full assessment workflow, and generate a pilot dataset of timestamped Challenge Receipts — not claim income gains or forced factory compliance.

## Feasibility Outline

**Submitted text:**

Hardware: camera, load cell, multi-LED chamber (cross-polarized + 850/940nm NIR), microcontroller/edge-compute unit. Sequential monolayer sub-sample scanning reduces leaf-overlap error; load-cell mass calibrates a per-class mass-estimation model, trained on separately weighed pure-class trays, then validated on mixed samples. NIR serves as an experimental classification channel for leaf structure and tenderness. We will confirm the exact FLC reference procedure with Tocklai before dataset labeling, and report agreement and repeatability against expert reference sampling.

---

## How to use this during the Round 1 evaluation

The submitted proposal describes the **intended complete system**, not the current completed prototype. The team must distinguish:

- **Submitted concept:** portable gravimetric-vision device, multi-frame imaging, load cell, calibrated per-class mass estimation, Challenge Receipt, regional profiles, Assamese interface and experimental NIR.
- **Current demonstrated software:** browser interface, synthetic/sample image workflow, HSV/feature-based analysis, provisional class/mass estimates and FLC calculation, receipt/QR interface, factory comparison, data tools and regional profile interface.
- **Still to build or validate:** physical imaging chamber, camera/lighting hardware, load-cell integration, NIR capture, real tea-leaf dataset, trained model, confirmed FLC reference protocol, mixed-sample validation and field testing.

If reviewers ask about a difference between the submitted proposal and current implementation, answer directly: the portal entry states the target architecture; the Sprint 01 video demonstrated the software stage; the next phase is to build and validate the physical measurement system.
