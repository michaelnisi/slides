---
title: App Skills
theme: gaia
_class: lead
backgroundColor: #f0f0f0
paginate: true
style: |
  section { font-size: 28px; }
  section.lead { font-size: 32px; }
  pre { font-size: 24px; }
  footer { font-size: 16px; }
---

# **App Skills**

Teaching Siri AI how your intents fit together

---

# What We'll Cover

- Tools and skills
- Skills bundle
- SKILL.md
- Writing the body
- How Siri uses skills
- Testing
- Requirements and limits

---

# Tools and Skills

- A tool intent performs one action in your app
- "Add milk and eggs to my shopping list" can need several tool intents
- Mark an intent with `@AppIntent(.tool)` to let Siri call it
- A skill tells Siri how your tool intents fit together
- Skills are Markdown, not code: only your intents run

---

# Skills Bundle

Where an app's skills live in Xcode

```
Skills.skillsbundle/
└── Skills/
    └── add-to-list/
        └── SKILL.md
```

- File › New › File from Template › **Skills Bundle**
- One bundle per app target, in Copy Bundle Resources
- One folder per skill, containing only `SKILL.md`

---

# SKILL.md

One file per skill: front matter, then instructions for Siri

```markdown
---
name: add-to-list
description: Adds one or more items to a shopping list in ListExample.
---

Use the find list tool to look up the list by name. If no list matches,
ask whether to create one with the create list tool. Then call the add
to list tool once per item. Don't add an item that's already on the list.
```

- `name`: up to 64 lowercase letters, digits and hyphens, same as the folder
- `description`: one line, up to 1024 characters
- Body (the instructions): up to 10,000 characters

---

# Writing a Skill's Body

What goes in `SKILL.md` below the front matter

- Which tool intent for which step, and in what order
- What to ask the user, and what to avoid
- Name tool intents by purpose: "the add to list tool"
- Siri matches the purpose to each intent's `title` and `description`
- Don't repeat what your intents' metadata already says

---

# How Siri Uses Skills

- Siri reads every skill's `description` to find a match for a request
- It reads a skill's body only for skills that match
- Guidance, not a script: Siri doesn't run the tool intents in order
- A skill can't add actions: without an intent, there's nothing to call

---

# Testing Skills

- On a device or with internal TestFlight testers, not in the Simulator
- App in the foreground: try requests that match each skill's `description`
- App in the background: include the app's name in the request
- Vary the wording: is the description specific enough, and broad enough?
- Siri Evaluations run requests in automated tests

---

# Skills: Requirements and Limits

- Siri AI Developer Preview: OS 27.3 or later, on Apple Intelligence devices
- Not available in App Store or external TestFlight builds
- Any tool intent makes your App Shortcuts unavailable to Siri, but not to Spotlight
- Xcode validates skills at build time
- A skills bundle with errors, or missing from the target: Siri gets no skills
- Skill names must be unique across the app, its extensions and frameworks

---

# Sources

- [Orchestrating complex actions with app skills](https://developer.apple.com/documentation/appintents/orchestrating-complex-actions-with-app-skills)
- [Bringing custom actions and content to Siri](https://developer.apple.com/documentation/appintents/bringing-custom-actions-and-content-to-siri)
- [Siri AI Developer Preview](https://developer.apple.com/documentation/appintents/siri-ai-developer-preview)
- [Siri Evaluations](https://developer.apple.com/documentation/sirievaluations)
- [Agent Skills specification](https://agentskills.io/specification)

Developer Preview APIs may change
