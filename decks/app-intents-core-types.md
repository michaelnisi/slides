---
title: App Intents Core Types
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

# **App Intents Core Types**

The building blocks behind every intent

---

# What We'll Cover

- `AppIntent`: an action
- `@Parameter`: an input
- `IntentResult`: the outcome
- Errors: when `perform()` fails
- Missing values: asking the user
- `AppEntity`: your content
- `EntityQuery`: finding entities
- `AppEnum`: fixed choices
- `AppSchema`: tells the system what your intents do
- `AppShortcutsProvider`: turns intents into App Shortcuts

---

# AppIntent

An action your app offers to the system

```swift
struct AddToListIntent: AppIntent {
    static let title: LocalizedStringResource = "Add to List"

    @Parameter(title: "Item")
    var item: ItemEntity

    func perform() async throws -> some IntentResult {
        // add the item
        return .result()
    }
}
```

- The action's code goes in `perform()`, which the system calls
- Run by Siri, Shortcuts, Spotlight, widgets and the Action button

---

# @Parameter

An input to an intent, declared as a property

```swift
@Parameter(title: "Due Date") var dueDate: Date?
@Parameter(title: "Priority", default: .normal) var priority: Priority
```

- Types: basic Swift types, `AppEnum` or `AppEntity`
- `title` labels the parameter in Shortcuts
- A parameter's value comes from:
  - Siri, the Shortcuts editor or a previous shortcut step
  - Your code, e.g. a widget button that creates the intent
  - The `default:` value, or the system asking the user

---

# IntentResult

What an intent's `perform()` returns when it's done

```swift
func perform() async throws -> some ReturnsValue<ItemEntity> & ProvidesDialog {
    try await list.add(item)
    return .result(value: item, dialog: "Added \(item.name)")
}
```

- Built with `.result(…)`, which can carry a value, a spoken dialog and a snippet view

---

# Errors

Telling the user why an intent failed

```swift
enum ListError: Error, CustomLocalizedStringResourceConvertible {
    case full
    var localizedStringResource: LocalizedStringResource { "List is full" }
}

func perform() async throws -> some IntentResult {
    guard list.hasRoom else { throw ListError.full }
    …
}
```

- Siri and Shortcuts show a thrown error's `localizedStringResource`
- A plain `Error` shows a generic failure
- For missing permissions or sign-in, throw a prebuilt `AppIntentError`

---

# Missing Values

Asking the user for a parameter the intent needs

```swift
@Parameter(title: "Item")
var item: ItemEntity?

func perform() async throws -> some IntentResult {
    guard let item else {
        throw $item.needsValueError("Which item?")
    }
    try await list.add(item)
    return .result()
}
```

- After `needsValueError`, the system asks, then reruns `perform()` from the top
- Code before the throw runs again: ask first, act last
- `requestValue` asks and returns the value, without a rerun

---

# requestValue

Asking for a missing parameter value without restarting `perform()`

```swift
func perform() async throws -> some IntentResult {
    let item = try await $item.requestValue("Which item?")
    try await list.add(item)
    return .result()
}
```

- The system asks the user, `perform()` waits for the answer
- Unlike `needsValueError`, nothing runs twice

---

# AppEntity

```swift
struct ItemEntity: AppEntity {
    static let typeDisplayRepresentation: TypeDisplayRepresentation = "Item"
    static let defaultQuery = ItemQuery()

    let id: UUID

    @Property(title: "Name")
    var name: String

    var displayRepresentation: DisplayRepresentation {
        DisplayRepresentation(title: "\(name)")
    }
}
```

- Your app's content, as the system sees it
- `id` must stay the same across launches

---

# EntityQuery

How the system finds your app's entities

```swift
struct ItemQuery: EntityQuery {
    func entities(for identifiers: [UUID]) async throws -> [ItemEntity] { … }

    func suggestedEntities() async throws -> [ItemEntity] { … }
}
```

- The system looks up entities by ID, or asks for suggestions
- Other query protocols add ways to search:
  - `EntityStringQuery`: text search
  - `EntityPropertyQuery`: "find X where…"
  - `EnumerableEntityQuery`: small, fixed sets

---

# AppEnum

A fixed set of choices, usable as a parameter type

```swift
enum Priority: String, AppEnum {
    case low, normal, high

    static let typeDisplayRepresentation: TypeDisplayRepresentation = "Priority"
    static let caseDisplayRepresentations: [Priority: DisplayRepresentation] = [
        .low: "Low", .normal: "Normal", .high: "High",
    ]
}
```

Saved shortcuts store raw values: never rename or remove an `AppEnum`'s cases

---

# AppSchema

Apple-defined templates for common actions and content

```swift
@AppIntent(schema: .calendar.createEvent)
struct CreateEventIntent { … }

@AppEntity(schema: .calendar.event)
struct EventEntity { … }

@AppEnum(schema: .calendar.eventStatus)
enum EventStatus: String { … }
```

- The macros apply a schema to your intents, entities and enums
- Xcode checks that your type has what the schema requires

---

# AppSchema Examples

Declare well-known actions and content with system-defined schemas

```swift
@AppIntent(schema: .photos.openAsset)
struct OpenPhotoIntent { … }

@AppEntity(schema: .photos.asset)
struct PhotoEntity { … }
```

- Domains group schemas by kind of app: `.mail`, `.photos`, `.reminders`, …
- Primary schema domains work with Siri AI
- Shortcuts-specific schema domains are not discoverable by Siri AI

---

# AppShortcutsProvider

Turns intents into App Shortcuts that need no setup

```swift
struct ShortcutsProvider: AppShortcutsProvider {
    static var appShortcuts: [AppShortcut] {
        AppShortcut(
            intent: AddToListIntent(),
            phrases: ["Add to \(.applicationName)"],
            shortTitle: "Add to List",
            systemImageName: "plus"
        )
    }
}
```

App Shortcuts appear in Siri, Spotlight and Shortcuts as soon as the app is installed

---

# Sources

- [App Intents](https://developer.apple.com/documentation/appintents)
- [App schema domains](https://developer.apple.com/documentation/appintents/app-schema-domains)
- [AppIntentError](https://developer.apple.com/documentation/appintents/appintenterror)
