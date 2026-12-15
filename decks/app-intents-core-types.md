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

# App Intents Core Types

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

- Your functionality goes in `perform()`, which the system calls
- Run by Siri, Shortcuts, Spotlight, widgets and the Action button

---

# @Parameter

```swift
@Parameter(title: "Due Date") var dueDate: Date?
@Parameter(title: "Priority", default: .normal) var priority: Priority
```

- Basic types, `AppEnum` or `AppEntity`
- `title` labels the parameter in Shortcuts
- Values come from:
  - Siri, from what the user says
  - The Shortcuts editor
  - The previous step in a shortcut
  - Your code, e.g. a widget button that creates the intent
  - The `default:` value
  - The system asking the user

---

# IntentResult

```swift
func perform() async throws -> some ReturnsValue<ItemEntity> & ProvidesDialog {
    try await list.add(item)
    return .result(value: item, dialog: "Added \(item.name)")
}
```

- Built with `.result(…)`
- A result can carry a value, a spoken dialog and a snippet view

---

# Errors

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

- Siri and Shortcuts show the error's `localizedStringResource`
- A plain `Error` shows a generic failure
- For missing permissions or sign-in, throw a prebuilt `AppIntentError`
- With `needsValueError` you can stop and ask the user for a missing value

---

# Missing Values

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

- The system asks, then calls `perform()` again from the top
- Code before the throw runs again: ask first, act last
- `requestValue` asks and returns the value, without a restart

---

# requestValue

```swift
func perform() async throws -> some IntentResult {
    let item = try await $item.requestValue("Which item?")
    try await list.add(item)
    return .result()
}
```

- The system asks, `perform()` waits for the answer
- Returns the value and carries on, nothing runs twice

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

```swift
struct ItemQuery: EntityQuery {
    func entities(for identifiers: [UUID]) async throws -> [ItemEntity] { … }

    func suggestedEntities() async throws -> [ItemEntity] { … }
}
```

- The system looks up entities by ID, or asks for suggestions
- For more ways to search:
  - `EntityStringQuery`: text search
  - `EntityPropertyQuery`: "find X where…"
  - `EnumerableEntityQuery`: small, fixed sets

---

# AppEnum

```swift
enum Priority: String, AppEnum {
    case low, normal, high

    static let typeDisplayRepresentation: TypeDisplayRepresentation = "Priority"
    static let caseDisplayRepresentations: [Priority: DisplayRepresentation] = [
        .low: "Low", .normal: "Normal", .high: "High",
    ]
}
```

Saved shortcuts store raw values: never rename or remove cases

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

- Applied to your intents, entities and enums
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
- Primary domains work with Siri AI
- Shortcuts-specific domains are not discoverable by Siri AI

---

# AppShortcutsProvider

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

Available in Siri, Spotlight and Shortcuts as soon as the app is installed

---

# Sources

- [App Intents](https://developer.apple.com/documentation/appintents)
- [App schema domains](https://developer.apple.com/documentation/appintents/app-schema-domains)
- [AppIntentError](https://developer.apple.com/documentation/appintents/appintenterror)
