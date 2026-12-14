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

- `AppSchema`: system-defined schemas, grouped by domain
- `AppIntent`: an action
- `@Parameter`: an input
- `AppEntity`: your content
- `EntityQuery`: finding entities
- `AppEnum`: fixed choices
- `IntentResult`: the outcome
- `AppShortcutsProvider`: turns intents into App Shortcuts

---

# AppSchema

Apple's fixed shapes, applied through macros

```swift
@AppIntent(schema: .calendar.createEvent)
struct CreateEventIntent { … }

@AppEntity(schema: .calendar.event)
struct EventEntity { … }

@AppEnum(schema: .calendar.eventStatus)
enum EventStatus: String { … }
```

- A layer on top of intents, entities and enums
- Checked at build time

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
- Primary domains reach Siri AI
- Shortcuts-specific domains are not discoverable by Siri AI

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

- Your message is shown; a plain `Error` becomes a generic failure
- Common failures: throw a prebuilt `AppIntentError`
- With `needsValueError` you can stop and ask the user for a missing value

---

# Missing Values

```swift
func perform() async throws -> some IntentResult {
    guard let item else {
        throw $item.needsValueError("Which item?")
    }
    try await list.add(item)
    return .result()
}
```

- The system asks, then calls `perform()` again from the top
- Nothing is undone: ask first, do irreversible work last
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

# @Parameter

```swift
@Parameter(title: "Due Date")
var dueDate: Date?

@Parameter(title: "Priority", default: .normal)
var priority: Priority
```

- Basic types, `AppEnum` or `AppEntity`
- Missing values: the system asks or suggests
- `title` labels the parameter in Shortcuts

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

---

# EntityQuery

```swift
struct ItemQuery: EntityQuery {
    func entities(for identifiers: [UUID]) async throws -> [ItemEntity] { … }

    func suggestedEntities() async throws -> [ItemEntity] { … }
}
```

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

Raw values are stored, never rename or remove cases

---

# IntentResult

```swift
func perform() async throws -> some ReturnsValue<ItemEntity> & ProvidesDialog {
    let item = try await store.add(name)
    return .result(value: item, dialog: "Added \(name)")
}
```

- Built with `.result(…)`
- A value, a spoken dialog, a snippet view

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

Works as soon as the app is installed

---

# Sources

- [App Intents](https://developer.apple.com/documentation/appintents)
- [App schema domains](https://developer.apple.com/documentation/appintents/app-schema-domains)
- [AppIntentError](https://developer.apple.com/documentation/appintents/appintenterror)
