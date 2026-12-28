# Help shape Madverse

Remember a shortcut to class or a favorite seat by Lake Mendota? Help us get that spot right.

## Share a campus detail

[Open the campus form](https://github.com/odysa/madverse/issues/new?template=campus-detail.yaml) or add to an [existing report](https://github.com/odysa/madverse/issues). A memory is enough. No coding experience needed.

Describe what you’d change. Give directions such as “On [Bascom Hill](https://odysa.github.io/madverse/?start=bascom&mode=walk), facing Bascom Hall, just left of the Lincoln statue.” If the spot has changed, an approximate year or season helps.

GitHub issues are public. Leave out personal details, identifiable faces, room codes and invite links. Links to public photos or maps are welcome. Only upload material you have permission to share.

## Keep it real

Madverse shows the real UW–Madison. Ask three questions before you add something.

- **Could you see it or do it here?** On campus or in the city around it, now or in the past. The [pink flamingos on Bascom Hill](https://www.uwalumni.com/news/flamingos-1979/) count.
- **Does it belong there?** Put boats on the lake, cars on the streets and staff areas behind closed doors.
- **Can others check it?** Link a public photo, map, UW page or news story. A memory is enough to open an issue. If you build something without a source, say which parts are your estimate.

These questions are about what the game puts on campus. A visitor can still make a mistake there, such as riding through a red light.

The game can stretch speed, time and money to make a visit fun. The recumbent reaches 60 mph, **Travel** jumps across campus and lunch costs play money. Everyday details such as a parked bike or a passing student are fine too. Things campus never had, such as a spaceship, are not.

People in the game are made up. Leave out real names, faces, license plates and badge numbers.

Campus changes over the years. Aim for how it looks now, follow the newest public source and note its date. An older version can be an option or a labeled item, like **Settings → Summer piers** and the **Archive** label on the menus.

Not sure? Open an issue and ask.

## Open an issue first

1. Look through the [open issues](https://github.com/odysa/madverse/issues) and the work in progress in [#6](https://github.com/odysa/madverse/issues/6). Someone may have started already.
2. If your idea is new, [open an issue](https://github.com/odysa/madverse/issues/new/choose). Say where it goes and what will change. If you plan to build it, list the files you expect to touch.
3. To take an open issue, comment that you are working on it. If you have to stop, say so. After a week without news, anyone can ask to take over.
4. Send one pull request for one issue. Split bigger work into smaller issues first.

Does your change touch `architecture.js`, `geo.js`, `atlas.js`, `player.js` or `runtime.js`? Link your issue in #6 before you start, because many features share those files. Typos, broken links and follow-ups already listed in #6 can go straight to a pull request.

## Send a code change

Clone your fork of [the repository](https://github.com/odysa/madverse). Run these commands from its root with Node.js 22.12 or later.

```sh
npm ci
npm run dev
```

Open the URL Vite prints. Check your change, then run `npm run build` and a [relevant test](README.md#package-and-test). For example, `node tests/waterfront.mjs` checks the Terrace steps and docks.

Start your pull request with the issue it solves, for example `Closes #123`. For one item on a shared list such as #6 or #7, write `Part of #7` so the list stays open. The title says what changes for a visitor, such as “Close roof gaps at Kellner and the Red Gym.”

Describe how to see the change and what you tested. Before-and-after screenshots from the same angle help. Include sources and licenses for new art or data.

On your first pull request, the automatic checks wait until a maintainer starts them. Leave **Allow edits from maintainers** on so small fixes are easy.

## Help look after Madverse

We need more maintainers, and you don’t have to write code to help. Check a source, try someone’s pull request or answer a question. Be kind and assume good intent. [Help maintain Madverse](docs/maintaining.md) explains the work and how to volunteer.
