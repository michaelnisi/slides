---
title: Preview Driven Development
theme: gaia
_class: lead
backgroundColor: #f0f0f0
---

![bg left:40% 80%](https://docs-assets.developer.apple.com/published/5efb20dd844dbf1610ee3a4c833f809b/previews-in-xcode-hero%402x.png)

# **Preview Driven Development**

[SwiftUI Previews in Xcode](https://developer.apple.com/documentation/swiftui/previews-in-xcode) 
as architectual guidance 
for building UI

---

# Preview Driven Development

1. SwiftUI View
2. PreviewProvider
3. Previews
4. The #Preview macro

---

# SwiftUI View

```swift
struct GreetingView: View {
    let name: String
    var body: some View {
        Text("Hello, \(name)!")
    }
}
```
---

# PreviewProvider Protocol

```swift
public protocol PreviewProvider {
    associatedtype Previews: View
    @ViewBuilder static var previews: Self.Previews { get }
}
```

---

# Previews

```swift
struct GreetingView_Previews: PreviewProvider {
    static var previews: some View {
        GreetingView(name: "Taylor")
    }
}
```

---

# The #Preview macro

The Swift preview macro is a snippet of code that makes and configures your view. 

```swift
#Preview {
    GreetingView(name: "Taylor")
}
```

---

# Sources

- [Previews in Xcode](https://developer.apple.com/documentation/swiftui/previews-in-xcode)
- [PreviewProvider](https://developer.apple.com/documentation/swiftui/previewprovider)
