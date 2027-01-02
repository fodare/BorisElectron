# Boris

Boris is an offline desktop app for keeping passwords, tracking money and writing notes. Your data stays on your computer, encrypted with a master password.

It is built with Electron for macOS, Linux and Windows. This is version 2 of my earlier [Tkinter app](https://github.com/fodare/Boris).

## Before you use it

Boris is a personal project and has not had a security audit. **Try it with made-up data and read the code before you trust it with anything sensitive.**

- If you forget your master password, your data cannot be recovered. There is no reset.
- The master password cannot be changed yet.
- Keep an exported backup on another device.
- Please note encryption cannot protect you from malware on your own computer.

## What it does

- **Overview:** balance, monthly income and spending, and search by category or amount.
- **Transactions:** add, edit and delete income and expenses, in euros.
- **Wallets:** set money aside for goals, spend from them and follow progress.
- **Passwords:** save, search and generate passwords. A copied password is cleared from the clipboard after 30 seconds, though clipboard history tools may keep it.
- **Notes:** write and search private notes.
- **Settings:** export and restore backups, and import data from the previous version(s).

Boris locks after 5 minutes without keyboard or mouse use, and when the computer sleeps or the screen locks.

## Your data

Records are stored in a local SQLite database and encrypted with AES-256-GCM. The key is protected by your master password using scrypt.

## Install

Download the build for your system from the [Releases page](https://github.com/fodare/BorisElectron/releases).

The [Snap Store package](https://snapcraft.io/openops-boris) is an older version.

## Run from source

You need Node.js 24.

```bash
git clone https://github.com/fodare/BorisElectron.git
cd BorisElectron
npm install
npm start
```

`npm start` uses a separate development database, so you dev data does not corrupt live data.

Other commands:

```bash
npm test        # runs the tests
npm run lint    # checks the code
npm run make    # builds installers for your system
```

## License

MIT
