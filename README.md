# VAYA demo

A static demo of VAYA, a job and visa-route explorer for students and recent graduates looking for their first job abroad. It includes 12 sourced country guides, 30 fictional job listings, a rule-based matcher, a scripted assistant, and a browser-local application tracker.

## Run locally

From this folder, run:

```sh
python3 -m http.server 8765
```

Open [localhost:8765](http://localhost:8765). The same files can be served from a GitHub Pages subpath. No build step or package installation is needed.

Try **Check my options**, browse a sample job, save it to **Tracker**, then move it to another stage. **Ask VAYA** includes sample questions. The intro plays once per browser session. Add `?intro=1` before the route hash to replay it for a demo. The tracker uses localStorage.

The home page describes the live product in its How it works and FAQ sections. The demo uses fictional employers, scripted responses, and the supplied country data snapshot. Visa information is general info, not legal advice. Each guide links to official government sources and shows its review date.

## Investor demo

Open **Investor demo** from the header. The flow takes a fictional candidate from profile and ranked opportunities through sourced pathway checks, application preparation, an eight-stage tracker, a consented employer introduction, and aggregated mobility intelligence.

Features marked **Simulated in demo, roadmap in production** use fictional data and simulated outcomes. The demo uses sessionStorage for fictional selections and progress. Choose **Reset demo** to clear the run. Production metrics come from a separate verification file and exclude demo activity.

Run locally with `python3 -m http.server 8765`. Run the engine tests with `node --test tests/` (Node 22 or later).

The click path starts with **Reset demo** and **Pick Alex Sample**, then follows **Ranked feed → Pathways → Save a role → Preparation → Tracker → Employer → Mobility intelligence**. Use the [full click script](./DEMO_SCRIPT.md) or the in-app **Demo script** link for expected results, talking points, and recovery.
