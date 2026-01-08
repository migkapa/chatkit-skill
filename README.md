# ChatKit Skill

A comprehensive skill for building AI-powered chat experiences using [OpenAI's ChatKit](https://openai.github.io/chatkit-js/) framework.

## What is This?

This is a **skill** that provides knowledge and templates for working with OpenAI's ChatKit - a framework-agnostic, drop-in chat solution for building agentic chat experiences.

## Installation

```bash
git clone https://github.com/migkapa/chatkit-skill.git ~/.claude/skills/chatkit
```

## What's Included

```
chatkit/
├── skill.md                    # Main skill with complete ChatKit reference
├── templates/
│   ├── react/                  # React setup templates
│   │   ├── basic-setup.tsx
│   │   ├── with-theme.tsx
│   │   └── with-attachments.tsx
│   ├── vanilla/                # Vanilla JS templates
│   │   ├── basic-setup.html
│   │   └── with-options.js
│   └── server/                 # Backend templates
│       ├── fastapi-session.py
│       ├── express-session.ts
│       └── chatkit-server.py   # Full self-hosted server
├── widgets/                    # Widget pattern library
│   ├── card-patterns.json
│   ├── list-patterns.json
│   └── form-patterns.json
└── themes/
    └── theme-presets.json      # 10 ready-to-use theme presets
```

## Features

| Feature | Coverage |
|---------|----------|
| **Frontend** | React (`@openai/chatkit-react`) + Vanilla JS (web component) |
| **Backend** | OpenAI-hosted (Agent Builder) + Self-hosted (Python SDK) |
| **Theming** | Complete reference + 10 presets |
| **Widgets** | All 20+ components with examples |
| **Actions** | Server + client handlers, forms, loading states |
| **Advanced** | File attachments, @mentions, client tools, streaming |

## Usage

Once installed, the skill will be available when you ask about ChatKit. Try prompts like:

- "Set up ChatKit in my React project"
- "Create a ChatKit card widget with a form"
- "Help me customize the ChatKit theme"
- "Implement a self-hosted ChatKit server"
- "Add file attachments to my ChatKit implementation"

## Theme Presets

The skill includes 10 ready-to-use theme presets:

- `corporateLight` / `corporateDark` - Professional enterprise themes
- `minimal` / `minimalDark` - Clean, compact themes
- `playful` - Fun, colorful theme for consumer apps
- `modern` / `modernDark` - Contemporary purple accent
- `nature` - Calming green-based theme
- `sunset` - Warm orange-based theme
- `midnight` - Deep dark theme with blue accent

## Widget Patterns

Pre-built widget patterns for common use cases:

**Cards:** Basic, Confirmation, Status, Profile, Notification, Stats, Action, Collapsible

**Lists:** Basic, Clickable, Status, Contact, Menu, Limited/Paginated

**Forms:** Basic, With Select, With DatePicker, Edit Form, Card as Form

## ChatKit Resources

- [ChatKit JS SDK](https://github.com/openai/chatkit-js)
- [ChatKit Python SDK](https://github.com/openai/chatkit-python)
- [Widget Builder](https://widgets.chatkit.studio)
- [ChatKit Playground](https://chatkit.studio/playground)
- [Interactive Demo](https://chatkit.world)
- [Official Documentation](https://platform.openai.com/docs/guides/chatkit)

## Contributing

Contributions are welcome! Feel free to:

- Add new widget patterns
- Create additional theme presets
- Improve documentation
- Add more template examples

## License

MIT License - see [LICENSE](LICENSE) file.

## Acknowledgments

- [OpenAI](https://openai.com) for creating ChatKit
