# ox_lib with a HeroUI interface

An unofficial, modified version of [ox_lib](https://github.com/overextended/ox_lib) 3.43.2 by Overextended. It has a new interface and some new components. Existing scripts keep the same functions, options and answers.

This version is not made, reviewed or supported by Overextended. Please report its problems [here](https://github.com/avilchiis/ox_lib/issues), not to them.

![Several components on screen at once](docs/images/overview.png)

## Install

1. Download `ox_lib.zip` from the [releases](https://github.com/avilchiis/ox_lib/releases/latest).
2. Stop the server and keep a copy of your current `ox_lib` folder.
3. Replace it with the one in the zip. The folder must be named `ox_lib`.
4. Install [cfxlua-require](https://github.com/overextended/cfxlua-require) if you don't have it. ox_lib 3.43 needs it.
5. Start the server.

The new interface was tested in a browser against the original one. It has had little testing in game, and none in RedM.

## Documentation

- [Components, options and examples](docs/README.md)
- [Changes from the original](CHANGES.md)
- [Original ox_lib documentation](https://overextended.dev/ox_lib) for everything else

## Build the interface

The source is in [`web`](web). You need Node.js 22 or newer.

```sh
cd web
npm ci
npm run dev
npm run build
```

`npm run dev` opens a preview with sample data. `npm run build` writes `web/dist/web`, which replaces `dist/web` in the resource. The rest builds as in the original project.

## Credits

- **ox_lib:** [Linden](https://github.com/thelindat), [Luke](https://github.com/LukeWasTakenn) and the [ox_lib contributors](https://github.com/overextended/ox_lib/graphs/contributors). Copyright © 2021-2026. Their commits are kept in the history of this repository. You can support them on [Ko-fi](https://ko-fi.com/thelindat).
- **HeroUI interface and new components:** [avilchiis](https://github.com/avilchiis), 2026.
- **Libraries, icons and fonts:** [HeroUI](https://heroui.com), [React](https://react.dev), [Font Awesome Free](https://fontawesome.com), [Geist](https://github.com/vercel/geist-font) and others, listed with their licenses in [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md).

## License

[LGPL-3.0-or-later](LICENSE), the same as ox_lib. If you share this version or a modified one, keep the license and [NOTICE.md](NOTICE.md), say what you changed and include the source.

---

The original README follows. Its download links lead to the official version.

<div align="center">

# Ox Framework

A development framework for FiveM, providing Lua and TypeScript developers with a modular runtime, reusable APIs, and UI components.

Unlike traditional FiveM frameworks, Ox is designed to work alongside your existing resources and frameworks, including ESX and QBCore, rather than replace or conflict with them. Build secure, maintainable resources with less boilerplate, without locking your code into a particular framework.

[![](https://img.shields.io/github/downloads/overextended/ox_lib/total?style=for-the-badge&logo=github)](https://github.com/overextended/ox_lib/releases/latest/download/ox_lib.zip)
[![](https://img.shields.io/github/downloads/overextended/ox_lib/latest/total?style=for-the-badge&logo=github)](https://github.com/overextended/ox_lib/releases/latest/download/ox_lib.zip)
[![](https://img.shields.io/github/v/release/overextended/ox_lib?style=for-the-badge&logo=github)](https://github.com/overextended/ox_lib/releases/latest/)\
[![](https://badges.5metrics.dev/ox_lib/serverRank.svg?style=for-the-badge)](https://5metrics.dev/resource/ox_lib)
[![](https://badges.5metrics.dev/ox_lib/servers.svg?style=for-the-badge)](https://5metrics.dev/resource/ox_lib)
[![](https://badges.5metrics.dev/ox_lib/players.svg?style=for-the-badge)](https://5metrics.dev/resource/ox_lib)

</div>

For guidelines to contributing to the project, and to see our Contributor License Agreement, see [CONTRIBUTING.md](./CONTRIBUTING.md).
For additional legal notices, refer to [NOTICE.md](./NOTICE.md).

## Dependencies

- [cfxlua-require](https://github.com/overextended/cfxlua-require) (included in release)

## 📚 Documentation

https://overextended.dev/ox_lib

## 💾 Download

https://github.com/overextended/ox_lib/releases/latest/download/ox_lib.zip

## 📦 npm package

https://www.npmjs.com/package/@overextended/ox_lib

## 🖥️ Lua Language Server

- Install [Lua Language Server](https://luals.github.io/#install) to ease development with annotations, type checking, diagnostics, and more.
- Download [fivem-lls-addon](https://github.com/overextended/fivem-lls-addon) to add support for native declarations and other platform-specific functionality.
