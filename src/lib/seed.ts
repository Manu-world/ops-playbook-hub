import type { CreateRunbookInput } from "./types";

/**
 * Sample runbooks so a fresh install looks alive instead of empty.
 * Used to seed whichever backend is active the first time it's empty.
 */
export const seedRunbooks: CreateRunbookInput[] = [
  {
    title: "Restart the Web Server",
    description: "Steps to safely restart the app when it becomes unresponsive.",
    author: "system",
    changeNote: "Initial version",
    content: [
      "## When to use this",
      "Use this when the website is up but slow or returning errors.",
      "",
      "## Steps",
      "1. Check the health endpoint: `curl http://localhost:3000/api/health`",
      "2. SSH into the instance.",
      "3. Restart the service: `sudo systemctl restart ops-playbook`.",
      "4. Watch the logs: `journalctl -u ops-playbook -f`.",
      "5. Confirm the health endpoint returns `ok: true`.",
      "",
      "## If it still fails",
      "Escalate to the on-call engineer and capture the last 200 log lines.",
    ].join("\n"),
  },
  {
    title: "Website Is Down - First Response",
    description: "The first 10 minutes when the site is fully down.",
    author: "system",
    changeNote: "Initial version",
    content: [
      "## Stay calm, work the checklist",
      "",
      "1. Confirm it's really down (try from a phone / different network).",
      "2. Check the load balancer target health in the AWS console.",
      "3. Are any instances healthy? If none, check Auto Scaling activity.",
      "4. Post in the #incidents channel with what you know so far.",
      "5. If a recent deploy caused it, roll back to the previous version.",
      "",
      "## Communication",
      "Update the team every 15 minutes, even if there's no change.",
    ].join("\n"),
  },
  {
    title: "Deploy a New Version",
    description: "Checklist for shipping a new release to production.",
    author: "system",
    changeNote: "Initial version",
    content: [
      "## Before you deploy",
      "- [ ] Tests pass locally and in CI",
      "- [ ] Changelog updated",
      "- [ ] Teammate reviewed the changes",
      "",
      "## Deploy",
      "1. Merge to the `main` branch.",
      "2. Tag the release: `git tag v1.x.y && git push --tags`.",
      "3. Let the pipeline build and roll out to instances.",
      "4. Watch health checks during the rollout.",
      "",
      "## After",
      "Confirm the new version is live and announce it to the team.",
    ].join("\n"),
  },
];
