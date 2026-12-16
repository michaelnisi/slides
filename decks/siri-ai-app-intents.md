---
title: Getting Ready for Siri AI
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

# **Getting Ready for Siri AI**

[App Intents](https://developer.apple.com/documentation/appintents) 
as the way into the new Siri

December 2026

---

# What we'll cover

1. Where we are
2. Two ways in: schemas and tool intents
3. Content: making it findable
4. Context: onscreen and habits
5. Skills
6. Metadata, testing and a checklist

---

# Siri AI: where we are

- **June 8, WWDC26**: Siri AI announced: personal context, onscreen awareness, actions across apps
- **November 3**: Developer Preview with the iOS 27.3 betas: *any* App Intent, *any* indexed entity
- **Spring**: App Store submission opens, terms and usage policies to follow
- Your App Intents code *is* the integration

---

# Siri AI requirements

- iOS, iPadOS, macOS or visionOS **27.3** or later
- Apple Intelligence device, set to a supported language
- English, French, Japanese, Korean, Portuguese, Spanish, more to come
- **Not available in the EU** on iOS, iPadOS and watchOS

---

<!-- _class: lead -->

# Two ways into Siri AI

**App schemas**: shipping today 
**Tool intents**: Developer Preview

---

# App schemas

Fixed templates Siri knows how to drive

```swift
@AppIntent(schema: .calendar.createEvent)
struct CreateEventIntent {
    var title: String
    var startDate: Date
    // … the rest of the schema's shape

    func perform() async throws -> some ReturnsValue<EventEntity> {
        // …
    }
}
```

`@AssistantIntent` and friends are deprecated, use `@App*`

---

# App schema domains

- **Reach Siri AI**: audio, calendar *(new in 27)*, camera, clock, mail, maps, messages, notes, phone, photos, reminders, system, video
- **Shortcuts only**: books, browser, files, journal, presentation, reader, spreadsheet, whiteboard, word processor
- audio, clock, mail, maps and messages have **all-or-nothing** schema groups
- No finance schema

---

# Tool intents

Any custom intent becomes a tool for Siri

```swift
@AppIntent(.tool)
struct TrackDeliveryIntent {
    // …
}

@AppIntent(.tool, schema: .journal.createEntry)
struct CreateEntryIntent {
    // …
}
```

`.tool` works on its own or alongside a schema

---

# The catch with tool intents

- `.tool` works only in **Xcode development builds** and **internal TestFlight**
- App Store and external TestFlight builds ignore `.tool`, only schemas reach Siri
- Any tool intent makes your **App Shortcuts unavailable to Siri**
- Spotlight and the Action button still use App Shortcuts

---

<!-- _class: lead -->

# Content

Siri can only use the entities it can find

---

# Indexing entities in Spotlight

- Conform entities to `IndexedEntity`
- Map properties with `indexingKey:` on `@Property`, `@ComputedProperty`, `@DeferredProperty`
- Index into a **named** index, the default index is for prototyping

```swift
try await CSSearchableIndex(name: "events").indexAppEntities(events)
```

- `IndexedEntityQuery` (iOS 27): the system can ask your app to reindex

---

# Entities Siri can use

- An `OpenIntent` for every entity type
- `id` must be stable across launches and devices
- `@AppEntity(.generable)` + `TransientAppEntity`: Siri fills it in from the request
- `Transferable` for entities passed between apps

---

<!-- _class: lead -->

# Context

What's on screen and what people do, so "add **this** to my list" works

---

# Onscreen entities

Tell Siri which entity is on screen

```swift
.userActivity("com.example.cometcal.viewEvent") { activity in
    activity.appEntityIdentifier = EntityIdentifier(
        for: EventEntity.self,
        identifier: event.id
    )
}
```

- `NSUserActivity` (iOS 18.2), SwiftUI `.appEntityIdentifier` (iOS 18.4)
- In lists, annotate each row, so "the second one" works

---

# Habits and media context

Context from what people do, not what's on screen

- **Donate** an intent whenever the person does the action in your app
- `RelevantEntities` (iOS 27) is **media only**: now playing, workouts

---

<!-- _class: lead -->

# Skills

Teaching Siri flows that take several tool intents

---

# Skills bundle

Where an app's skills live: Markdown, no code

```
Skills.skillsbundle/
└── Skills/
    └── reorder-last-meal/
        └── SKILL.md
```

- File › New › File from Template › **Skills Bundle**
- One skills bundle per target
- Based on the [agentskills.io](https://agentskills.io/specification) format, a subset

---

# SKILL.md

One file per skill

```markdown
---
name: reorder-last-meal
description: Reorder a previous meal, adjusting items and delivery time.
---

Find the order first, then ask about changes before placing it.
```

- `description`: one line, ≤ 1024 characters, decides if the skill applies
- Body: ≤ 10,000 characters, read only after a match
- Guidance, **not** a script: Siri doesn't run the tool intents in order

---

# Metadata is a prompt

A language model reads your titles and descriptions

```swift
@Parameter(
    title: "Quantity",
    description: LocalizedStringResource("How many to add"),
    default: 1
)
var quantity: Int
```

- `visibility: .internal` hides what Siri shouldn't see
- `authenticationPolicy` protects sensitive entities and results

---

# Testing for Siri AI

- **AppIntentsTesting** (iOS 27): runs intents against the installed app
- **Siri Evaluations** (27.3): scripted multi-turn conversations
  - Expect `Calls`, `Finds`, `Loads`, `OnScreen`, `SiriResponse`
  - Xcode reports what Siri said and did per turn
  - Answers vary, so run each set more than once
- **Siri Integration Advisor** in Xcode
- Skills: test on a device, not in the Simulator

---

# Also new in App Intents 26 and 27

- `supportedModes` replaces `openAppWhenRun`
- `requestChoice`: pick from a few options mid-action
- `SnippetIntent`: interactive result cards
- `UndoableIntent`
- `EntityCollection` for large entity sets

---

# Siri AI checklist

1. Map 3–5 core actions onto schema domains
2. `IndexedEntity` with stable IDs, `OpenIntent`, good descriptions
3. Annotate onscreen entities, donate repeated actions
4. `.tool` for actions no schema covers, weigh losing App Shortcuts in Siri
5. A skill or two for flows with several steps
6. Siri Evaluations on a 27.3 device before spring

---

# Sources

- [Apple Newsroom, WWDC26](https://www.apple.com/newsroom/2026/06/apple-unveils-next-generation-of-apple-intelligence-siri-ai-and-more/)
- [Apple Intelligence Group Lab](https://developer.apple.com/videos/play/wwdc2026/8011/)
- [Siri AI is now open to all developers](https://developer.apple.com/news/?id=gdk2umrf)
- [Siri AI Developer Preview](https://developer.apple.com/documentation/appintents/siri-ai-developer-preview)

Developer Preview APIs may change
