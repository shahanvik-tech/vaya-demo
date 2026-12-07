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
