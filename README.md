# Aplicación de comunidades

An Expo and React Native demo for managing a residential community on iOS and Android. The app interface and sample content are in Spanish.

## Run locally

Use Node.js 24 LTS from the project directory.

```sh
npm ci
npm start
```

Open the QR code in Expo Go on a device that supports Expo SDK 58. Press `i` or `a` with an iOS simulator or Android emulator configured.

## Demo walkthrough

1. Start as Lucía Martín, the owner. In the general community, acknowledge a circular, look up plate `1834 MBD`, book a court or report an incident.
2. Switch to Block A. Lucía owns two units and can cast one vote per unit, read meeting minutes, review receipts and invite a tenant.
3. Switch to Diego Ruiz in the profile screen. As administrator, create communities and units, publish notices and polls, call meetings and record attendance. Use `lucia@example.com` to assign a unit to the owner profile.
4. In the block's finances screen, run the sample reconciliation. Switch back to Lucía to review the resulting receipt status.
5. Send the unit a private message or notification from the administrator profile. The owner sees messages and receipts for her own units.

Demo changes exist in memory while the current view is open and are discarded when leaving it. Local notifications and meeting reminders can be tried from the app. The demo assistant answers from local data and links to the relevant screens.

## Finance demo

The opening balance and settled movements determine the displayed balance. The sample import matches receipts by reference and amount and tracks bank transaction IDs to avoid duplicates. A real integration could start with read-only statement imports and send unmatched transactions to the administrator for review.

## Project structure

- `src/app/(main)` contains one Expo Router file per screen and the shared navigation layout.
- `src/components` contains reusable React Native controls and layouts.
- `src/data` contains the domain model, Spanish display labels, sample data and in-memory state.

The demo uses sample accounts and in-memory data. A production integration would add authentication, server-side authorization, device sync, email invitations, bank reconciliation and remote push.

```sh
npm run typecheck
npm run export:native
```
