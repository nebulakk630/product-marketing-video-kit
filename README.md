# Product Marketing Video Kit

Make short product demos and explainers locally from JSON. The renderer animates captions, numeric callouts, screenshot crops and tap indicators. It generates a stereo score and mixes optional recordings. A separate writing guide covers live-action brand films.

| Workflow | Start here | Example |
| --- | --- | --- |
| Feature | [Show a task from first click to result](skills/feature/SKILL.md) | [Workshop planner](examples/feature.json) |
| Evergreen | [Answer a recurring question](skills/evergreen/SKILL.md) | [Plan portions](examples/evergreen.json) |
| Trending | [Explain a timely change](skills/trending/SKILL.md) | [Fictional festival update](examples/trending.json) |
| Brand voice | [Voice playbook](skills/brand-voice/PLAYBOOK.md) | [Film prompt skill](skills/brand-voice/SKILL.md) |

## How the strategy took shape

[Read my research and methodology](METHODOLOGY.md). I compared AI commercials, studied how the verbs in a script shift control between the viewer and the product, and mapped what happens after someone sees an ad. The guide uses a fictional workshop to show how the same task leads to different scripts for an attendee and an organizer.

## Render a sample

Use Node.js 20+, Python 3.9+, FFmpeg with libx264 and AAC on PATH, and an installed sans-serif font. Run these commands at the repository root on macOS or Linux.

```sh
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install numpy
npm ci
node scripts/render.cjs examples/feature.json renders
node scripts/render.cjs examples/evergreen.json renders
node scripts/render.cjs examples/trending.json renders
```

Each job produces an MP4 with 1080p landscape or portrait video and stereo audio. The renderer checks that both streams decode and prints scene timings. Existing outputs are skipped. Change the output directory to render a revision.

## Make your own cut

Copy a sample and its assets into the ignored private/ directory. Run the same command with your new JSON path. Each file holds an array of jobs. Give each job a unique id using letters, digits, underscores or hyphens, a format of 16:9 or 9:16, and an ordered scenes array.

- Set text and seconds for every scene. Use a vertical bar for a title line break. Allow at least 1.5 seconds per scene and 3.3 seconds overall. The edit plays at about 1.09× speed.
- For a numeric callout, supply number, unit, note and a key matching the words to highlight.
- For a screenshot, set file and key. Use at in seconds to extract one frame from a video. Optional from and to rectangles use [x, y, width, height] in source pixels. A tap uses [x, y]. Use app only for a tall phone screenshot with a detail crop.
- Set audio to a local narration file per scene. The scene expands to fit. All media paths are relative to the JSON file. Use trusted inputs only.

The examples are deliberately short and fictional. No account, voice model or external generation service is required. Brand voice produces a written brief for a separate film production process.

## Before sharing

Keep recordings, customer data, unpublished scripts and real project files out of version control. Inspect screenshots, narration and file metadata. Check the staged file list before committing. Use only material cleared for publication.
