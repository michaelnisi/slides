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

- `AppSchema`: Apple's fixed shapes Siri understands
- `AppIntent`: an action
- `@Parameter`: an input
- `AppEntity`: your content
- `EntityQuery`: finding entities
- `AppEnum`: fixed choices
- `IntentResult`: the outcome
- `AppShortcutsProvider`: zero setup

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

```swift
@AppIntent(schema: .journal.createEntry)
struct CreateEntryIntent { … }

@AppIntent(schema: .mail.sendDraft)
struct SendDraftIntent { … }

@AppIntent(schema: .photos.openAsset)
struct OpenAssetIntent { … }

@AppEntity(schema: .files.file)
struct FileEntity { … }
```

- One domain per app area: journal, mail, photos, files
- Each schema prescribes the names and types it requires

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

Run by Siri, Shortcuts, Spotlight, widgets and the Action button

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
