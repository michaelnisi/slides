---
title: "Beyond the Basics: App Intents for Siri"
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

# **Beyond the Basics: App Intents for Siri**

Based on WWDC26 session 343

---

# What We'll Cover

1. Responses
2. Donations
3. Finding content
4. Confirmations
5. Onscreen awareness
6. System integrations

---

<!-- _class: lead -->

# Responses

What Siri says and shows

---

# Full and supporting dialog

Two versions of what Siri says when an intent finishes

```swift
func perform() async throws -> some IntentResult & ProvidesDialog {
    return .result(
        dialog: IntentDialog(
            full: "Added \(song.title) to the \(playlist.title) mix tape.",
            supporting: "Added"
        )
    )
}
```

- `full`: read aloud without a screen, e.g. on AirPods, must stand alone
- `supporting`: the short text next to the visuals

---

# Asking back

Siri asks a follow-up question mid-action

```swift
label = try await $label.requestValue(
    """
    You already have a timer running. \
    What should we call this one?
    """
)
```

- `requestValue` asks for a missing value in the middle of `perform()`
- Use it sparingly, every question adds friction

---

# Visuals

An entity's `displayRepresentation`: how it looks in Siri

```swift
var displayRepresentation: DisplayRepresentation {
    DisplayRepresentation(
        title: "\(title)",
        subtitle: "\(artistName)",
        image: artworkImage
    )
}
```

- Used in answers, disambiguation, Spotlight and Shortcuts
- Siri shows it by default when an intent returns no custom view

---

# Custom snippet views

Add `ShowsSnippetView` to an intent's result type to return a SwiftUI view

```swift
func perform() async throws
    -> some IntentResult & ProvidesDialog & ShowsSnippetView {
    let view = PlaylistSnippetView(playlist: playlist)
    return .result(dialog: dialog, view: view)
}
```

- Siri AI may not show the view, so the dialog must work alone
- For interactive snippets, use `SnippetIntent` instead

---

<!-- _class: lead -->

# Donations

Teaching Siri what people do in your app

---

# Donate UI interactions

- Siri already learns from intents run through Siri and Shortcuts
- It can't see what people do in your app's UI, so donate those actions
- Each donation is a hint that someone took that action
- Donations should reflect real behavior
- An app that donates too much may be ignored

---

# Donating an intent

```swift
let intent = SendMessageIntent()
intent.destination = .recipients(conversation.recipients.map(\.entity))

let result = messages.map(\.entity)
try await IntentDonationManager.shared.donate(
    intent: intent,
    result: .result(value: result)
)
```

Donate the intent with its parameters **and** its result, when the action happens in your UI

---

<!-- _class: lead -->

# Finding content

Helping Siri find your app's entities

---

# Index or query your entities?

- **`IndexedEntity`**: stable content stored on the device
- **`IntentValueQuery`**: large, on a server, or changing often

```swift
try await CSSearchableIndex(name: indexName).indexAppEntities([entity])
```

Keep the Spotlight index current as items are added, changed and deleted

---

# IntentValueQuery

Siri asks your app to search when it needs results

```swift
struct AudioIntentValueQuery: IntentValueQuery {
    func values(for input: AudioSearch) async throws -> [AudioEntity] {
        switch input.criteria {
        case .searchQuery(let query):
            return try await searchResults(for: query)
        case .unspecified:
            return try await likedSongResults()
        // ... also a .url case
        }
    }
}
```

`AudioEntity`: a union of songs and playlists

---

# In-app search

The `searchInApp` schema opens Siri's search in your app

```swift
@AppIntent(schema: .system.searchInApp)
struct SearchAudioLibraryIntent {
    var criteria: StringSearchCriteria

    func perform() async throws -> some IntentResult {
        navigation.searchText = criteria.term
        navigation.selectedTab = .library
        return .result()
    }
}
```

Siri hands its query to your app's own search screen

---

<!-- _class: lead -->

# Confirmations

When Siri asks before acting

---

# Entity ownership

Tell Siri whether changing an entity affects other people

```swift
@AppEntity(schema: .calendar.event)
struct EventEntity: OwnershipProvidingEntity {
    var ownership: EntityOwnership {
        attendees.isEmpty ? .unknown : .shared
    }
}
```

- By default Siri treats entities as private and may not ask before changing them
- `.shared` or `.public`: Siri asks for confirmation first

---

<!-- _class: lead -->

# Onscreen awareness

Telling Siri what's on screen

---

# Onscreen: one item fills the screen

```swift
VStack {
    // Player UI
}
.userActivity("cosmotunes.nowPlaying", isActive: playback.currentTrack) { activity in
    activity.title = playback.currentTrack?.title
    activity.appEntityIdentifier = EntityIdentifier(
        for: SongEntity.self,
        identifier: playback.currentTrack.id
    )
}
```

An `NSUserActivity` on the view that shows the primary content tells Siri what's on screen

---

# Onscreen: one item among many

```swift
header
    .appEntityIdentifier(
        EntityIdentifier(for: AlbumEntity.self, identifier: session.id.uuidString)
    )
```

- Annotate each view that represents an entity with `.appEntityIdentifier`
- The album header and its tracks can all be on screen at once

---

# Onscreen: lists and collections

```swift
List {
    ForEach(playlist.tracks) { track in
        PlaylistTrackRow(track: track)
    }
}
.appEntityIdentifier(forSelectionType: GeneratedTrack.ID.self) { trackID in
    EntityIdentifier(for: SongEntity.self, identifier: trackID)
}
```

- One annotation for the whole list, resolved lazily per row
- Still works for selected rows scrolled off screen

---

# Onscreen: cheap display representations

```swift
extension PlaylistQuery {
    func displayRepresentations(
        for identifiers: [PlaylistEntity.ID],
        requestedComponents: DisplayRepresentation.Components = .text
    ) async throws -> [PlaylistEntity.ID: DisplayRepresentation] {
        // Fetch only what's requested, usually just text
    }
}
```

- Siri often needs only text to understand what's on screen
- Onscreen annotations also work in custom canvas views, UIKit and AppKit

---

<!-- _class: lead -->

# System integrations

Attach entities to what you already create

---

# Entities in notifications

```swift
let content = UNMutableNotificationContent()
content.title = author.name
content.body = message.body

content.appEntityIdentifiers = [
    EntityIdentifier(for: MessageEntity.self, identifier: message.id)
]
```

Siri can act on the message when it reads it out, e.g. reply on AirPods

---

# Entities in Now Playing

```swift
var content = MusicContent(id: track.id.uuidString, songTitle: track.title)
content.appEntityIdentifiers = [
    EntityIdentifier(for: SongEntity.self, identifier: track.id),
    EntityIdentifier(for: ArtistEntity.self, identifier: track.session.artistName),
    EntityIdentifier(for: PlaylistEntity.self, identifier: currentPlaylist.id),
]
```

List entity identifiers most specific first: song, artist, playlist

---

# Entities in alarms

```swift
AlarmManager.AlarmConfiguration<CosmoTunesAlarmMetadata>.alarm(
    schedule: schedule,
    attributes: attributes,
    appEntityIdentifier: EntityIdentifier(for: AlarmEntity.self, identifier: alarm.id),
    stopIntent: DismissAlarmIntent(),
    secondaryIntent: SnoozeAlarmIntent(),
    sound: sound
)
```

Notifications, Now Playing and alarms need persistent entities, not `TransientAppEntity`

---

# Sources

- [Explore advanced App Intents features for Siri and Apple Intelligence](https://developer.apple.com/videos/play/wwdc2026/343/)
- [Providing contextual cues to Apple Intelligence and Siri](https://developer.apple.com/documentation/AppIntents/providing-contextual-cues-to-apple-intelligence-and-siri)
- [Donating your app's data and actions to the system](https://developer.apple.com/documentation/AppIntents/donating-your-apps-data-and-actions-to-the-system)
- [Making app entities available in Spotlight](https://developer.apple.com/documentation/AppIntents/making-app-entities-available-in-spotlight)
