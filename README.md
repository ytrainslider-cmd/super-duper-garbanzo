# Mijn Virtuele Stad

Een kleine, speelbare 3D-stad met realtime multiplayer. Werkt op iPad (touch) en computer.

## Lokaal starten
1. Installeer Node.js 20 of hoger.
2. Open een terminal in deze map.
3. Voer uit: `npm install`
4. Voer uit: `npm start`
5. Open `http://localhost:3000`

Voor multiplayer moeten spelers dezelfde openbare server gebruiken. Alleen de websitebestanden uploaden naar een statische host is niet genoeg: de Node.js-server moet ook draaien.

## Online publiceren (voorbeeld: Render)
1. Maak een account op https://render.com en zet dit project in een GitHub-repository.
2. Kies in Render: **New → Web Service** en verbind de repository.
3. Render herkent de Dockerfile. Kies een geschikte instance en maak de service aan.
4. Wacht tot de status **Live** is. Open de toegekende `https://...onrender.com`-link.
5. Deel die link. Iedereen die dezelfde link opent, komt op dezelfde multiplayer-server.

## Belangrijk
- Dit is een eerste speelbare basisversie, geen AAA-game.
- De stad gebruikt Three.js vanaf een CDN, dus spelers hebben internet nodig.
- Multiplayer-posities worden door de server doorgestuurd. Er is nog geen accountregistratie, chat, moderatie of opslag van voortgang.
- Gebruik voor een grotere openbare community later accounts, rapporteren/blokkeren, rate limiting en server-side validatie.
