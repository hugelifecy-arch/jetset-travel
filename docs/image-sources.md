# Image source record

Where every photo on the site came from. Update it in the same change that
adds or replaces a photo. `tests/blog-cover-images.test.js` fails if a blog
cover is missing from this file.

Rules used here:

- Only photos whose licence allows free commercial use. No paid, watermarked,
  hotlinked or competitor images.
- Do not name a place in alt text unless the photographer states it or the
  landmark is unmistakable. Never present a stock photo as JetSet staff,
  JetSet premises or Cyprus.
- `/images/*` is cached for a year, so a new photo needs a new file name.
- Blog covers are 1600×900 JPEG (`BLOG_COVER_WIDTH` × `BLOG_COVER_HEIGHT`).

## Added 25 December 2026

Source page for each: `https://unsplash.com/photos/` followed by the photo ID.
Licence for all: "Free to use under the Unsplash License"
(https://unsplash.com/license), read on each photo's page on 25 December 2026.
All were cropped, resized and compressed; other edits are noted in the audit.

| File in `public/images/` | Photographer | Source | Location | Used on | Size |
|---|---|---|---|---|---|
| `home/akamas-coast-cyprus-aerial.jpg` | Secret Travel Guide | [6jxWmNmKM8s](https://unsplash.com/photos/6jxWmNmKM8s) | Paphos, Cyprus (Akamas coast) | Homepage hero still and video poster | 2400×1350, 407 KB |
| `about/paphos-lighthouse-castle.jpg` | Savvas Argyrou | [SF_Kl7KxErE](https://unsplash.com/photos/SF_Kl7KxErE) | Kato Paphos, Cyprus | About hero; business structured data | 2400×1350, 394 KB |
| `services/visa-passport-documents.jpg` | Global Residence Index | [LPdaW746WAw](https://unsplash.com/photos/LPdaW746WAw) | not stated | Visa services hero and service card | 2400×1350, 164 KB |
| `services/corporate-airport-terminal-travellers.jpg` | Briana Tozour | [rUXh5USKfUQ](https://unsplash.com/photos/rUXh5USKfUQ) | Tel Aviv airport (not named on the site) | Corporate travel hero and service card | 2400×1350, 386 KB |
| `services/hotel-reception-guest-arrival.jpg` | Andreas Conrad | [taY1fKQw2qo](https://unsplash.com/photos/taY1fKQw2qo) | not stated | Hotels hero and service card | 2400×1350, 241 KB |
| `services/luxury-cliffside-pool-dusk.jpg` | Wojciech Wyszkowski | [i9W7YYotEGw](https://unsplash.com/photos/i9W7YYotEGw) | Santorini, Greece | Luxury travel hero and service card | 2400×1350, 200 KB |
| `services/cruise-ship-open-sea.jpg` | Shai Pal | [sZhqE8vb4C8](https://unsplash.com/photos/sZhqE8vb4C8) | sea near Greece | Cruises hero | 2400×1350, 354 KB |
| `luxury/travel-consultation.jpg` | Vitaly Gariev | [M5k978V3qBc](https://unsplash.com/photos/M5k978V3qBc) | not stated | Luxury travel, "listen" picture | 1600×1067, 111 KB |
| `luxury/lounge-service-guest.jpg` | Andreas Conrad | [uWDMQbcst6U](https://unsplash.com/photos/uWDMQbcst6U) | not stated | Luxury travel, "access" picture | 1600×1067, 166 KB |
| `luxury/zermatt-matterhorn-village.jpg` | The 414 Company | [Cl10giNfsZs](https://unsplash.com/photos/Cl10giNfsZs) | Zermatt, Switzerland | Luxury travel, Swiss Alps card | 1280×800, 208 KB |
| `luxury/seychelles-la-digue-boulders.jpg` | Secret Travel Guide | [tjBiEF534HM](https://unsplash.com/photos/tjBiEF534HM) | La Digue, Seychelles | Luxury travel, Seychelles card | 1280×800, 164 KB |
| `destinations/portofino-harbour.jpg` | Ricardo Gomez Angel | [dBOZ7XL4b_E](https://unsplash.com/photos/dBOZ7XL4b_E) | Portofino, Italy | Cruises, Mediterranean card | 1280×800, 202 KB |
| `destinations/alaska-tracy-arm-fjord.jpg` | John Cobb | [IE_sifhay7o](https://unsplash.com/photos/IE_sifhay7o) | Tracy Arm, Alaska | Cruises, Alaska card | 1280×800, 202 KB |
| `destinations/geiranger-fjord-cruise-ship.jpg` | Bruna Santos | [F0dMZtOZtB4](https://unsplash.com/photos/F0dMZtOZtB4) | Geiranger, Norway | Cruises, Northern Europe card | 1280×800, 159 KB |
| `destinations/hong-kong-island-harbour.jpg` | Lok Yiu Cheung | [I5o79zxl-U0](https://unsplash.com/photos/I5o79zxl-U0) | Hong Kong | Cruises, Asia card | 1280×800, 141 KB |
| `destinations/sydney-harbour-opera-house.jpg` | Caleb | [JmuyB_LibRo](https://unsplash.com/photos/JmuyB_LibRo) | Sydney, Australia | Cruises, Australia card | 1280×800, 154 KB |
| `destinations/muscat-mutrah-bay.jpg` | Rafael Peier | [i2CGiD2fAaw](https://unsplash.com/photos/i2CGiD2fAaw) | Muscat, Oman | Cruises, Middle East card | 1280×800, 165 KB |
| `destinations/ocean-voyage-cruise-ship.jpg` | Hector Elizalde | [tFQ-rwIexsE](https://unsplash.com/photos/tFQ-rwIexsE) | Bahamas | Cruises, World Cruises card | 1280×800, 161 KB |
| `private/zermatt-dusk.jpg` | Franck Ridel | [VXZy1mljRfk](https://unsplash.com/photos/VXZy1mljRfk) | Zermatt, Switzerland | Private travel hero | 2400×1350, 363 KB |
| `private/portofino-coast-villas.jpg` | Gaetano Cessati | [LOZKj-x6gDo](https://unsplash.com/photos/LOZKj-x6gDo) | Liguria, Italy | Private travel strip | 2400×1350, 377 KB |
| `blog/document-review-meeting.jpg` | Gabrielle Henderson | [HJckKnwCXxQ](https://unsplash.com/photos/HJckKnwCXxQ) | not stated | Blog: Schengen visa guide | 1600×900, 159 KB |
| `blog/airport-passport-control-sign.jpg` | Daniel Schludi | [e1RI3wRelqM](https://unsplash.com/photos/e1RI3wRelqM) | not stated | Blog: Cyprus and Schengen 2026 | 1600×900, 98 KB |
| `blog/business-traveller-hotel-charts.jpg` | Vitaly Gariev | [2hn2rhDp5sM](https://unsplash.com/photos/2hn2rhDp5sM) | not stated | Blog: corporate travel cost | 1600×900, 124 KB |
| `blog/airport-window-laptop-dawn.jpg` | Daniel Gomez | [iNK8lpCBlfg](https://unsplash.com/photos/iNK8lpCBlfg) | not stated | Blog: corporate travel tips | 1600×900, 88 KB |
| `blog/limassol-marina-aerial.jpg` | Savvas Argyrou | [bjYez5rqS80](https://unsplash.com/photos/bjYez5rqS80) | Limassol, Cyprus | Blog: business guide to Limassol | 1600×900, 266 KB |
| `blog/team-workshop-conference-room.jpg` | Christina @ wocintechchat.com M | [Q80LYxv_Tbs](https://unsplash.com/photos/Q80LYxv_Tbs) | not stated | Blog: Limassol corporate retreat | 1600×900, 163 KB |
| `blog/limassol-marina-sunset.jpg` | Savvas Argyrou | [ad56LwoRuhU](https://unsplash.com/photos/ad56LwoRuhU) | Limassol, Cyprus | Blog: cruises from Limassol | 1600×900, 220 KB |
| `blog/travellers-luggage-terminal.jpg` | CK Chen | [s7o9S4RtYHc](https://unsplash.com/photos/s7o9S4RtYHc) | not stated | Blog: winter staff flights | 1600×900, 199 KB |
| `blog/airport-terminal-window-travellers.jpg` | Kazuo ota | [Z7zkKi0rbXM](https://unsplash.com/photos/Z7zkKi0rbXM) | Haneda airport, Japan (not named on the site) | Blog: Larnaca v Paphos airport | 1600×900, 171 KB |
| `blog/airport-lounge-armchairs.jpg` | JieSuang Ng | [LhNTOwN8VWc](https://unsplash.com/photos/LhNTOwN8VWc) | not stated | Blog: VIP airport service | 1600×900, 177 KB |
| `blog/group-watching-planes-terminal.jpg` | hongguang xu | [5A1kXSXuJs0](https://unsplash.com/photos/5A1kXSXuJs0) | not stated | Blog: group flights | 1600×900, 125 KB |
| `blog/mykonos-villa-pool.jpg` | Anton Lammert | [JEPpEhHEfbM](https://unsplash.com/photos/JEPpEhHEfbM) | Ornos, Mykonos, Greece | Blog: Greek island villas | 1600×900, 219 KB |
| `blog/positano-evening.jpg` | Sebastian Leonhardt | [c6K0dII6qrA](https://unsplash.com/photos/c6K0dII6qrA) | Positano, Italy | Blog: luxury Mediterranean | 1600×900, 250 KB |
| `blog/paphos-castle-sunset.jpg` | Sergei Gussev | [zu9piSO7T_U](https://unsplash.com/photos/zu9piSO7T_U) | Paphos, Cyprus | Blog: choosing a Paphos agency | 1600×900, 217 KB |
| `blog/suitcases-baggage-belt.jpg` | Alexander Schimmeck | [S0u5ugYRNFo](https://unsplash.com/photos/S0u5ugYRNFo) | not stated | Blog: travel insurance | 1600×900, 120 KB |
| `blog/remote-work-garden-terrace.jpg` | Aleh Tsikhanau | [KfnUVCCTDDI](https://unsplash.com/photos/KfnUVCCTDDI) | Çıralı, Turkey (not named on the site) | Blog: digital nomads | 1600×900, 267 KB |
| `blog/couple-beach-picnic.jpg` | Sabesh Photography LTD | [mjrFIC_z5rQ](https://unsplash.com/photos/mjrFIC_z5rQ) | not stated | Blog: honeymoons | 1600×900, 175 KB |

## Added 28 December 2026

These replaced four older photos whose source could not be found
(`destinations/south-america.jpg`, `luxury/tuscany.jpg`, `hotel/group-event.jpg`,
`paphos-cityscape.jpg`), which were deleted. Licence for all: "Free to use under
the Unsplash License", read on each photo's page on 28 December 2026.

| File in `public/images/` | Photographer | Source | Location | Used on | Size |
|---|---|---|---|---|---|
| `destinations/rio-sugarloaf-botafogo-bay.jpg` | Agustin Diaz Gargiulo | [7F65HDP0-E0](https://unsplash.com/photos/7F65HDP0-E0) | Rio de Janeiro, Brazil | Cruises, South America card | 1280×800, 174 KB |
| `luxury/tuscany-misty-farmhouse.jpg` | Engjell Gjepali | [M0OIyN5u8ZM](https://unsplash.com/photos/M0OIyN5u8ZM) | Tuscany, Italy | Luxury travel, Tuscany card | 1280×800, 74 KB |
| `hotel/event-room-round-tables.jpg` | Filip Rankovic Grobgaard | [EJQnHC6GEe8](https://unsplash.com/photos/EJQnHC6GEe8) | not stated | Hotels, group bookings | 1200×900, 172 KB |
| `about/paphos-tombs-of-the-kings.jpg` | Anastasius | [Jo1SD_0MYmg](https://unsplash.com/photos/Jo1SD_0MYmg) | Paphos, Cyprus ("Kings Tombs") | About page, story | 1200×900, 197 KB |

## Kept photos

Seven of these had no recorded source. They were matched to their originals on
Unsplash by image comparison on 28 December 2026, and each licence was read on
the photo's page.

| File in `public/images/` | What it shows | Used on | Source |
|---|---|---|---|
| `destinations/nassau-cruise-port.jpg` (1200×675, 202 KB) | Cruise ships in Nassau, Bahamas | Cruises, Caribbean card (was `services/cruises.jpg`) | Fernando Jorge, [rMaWin9-9Gk](https://unsplash.com/photos/rMaWin9-9Gk), Unsplash License |
| `luxury/maldives.jpg` (1200×750, 191 KB) | Overwater villas | Luxury travel, Maldives card | Ishan (@seefromthesky), [DtWyp_4YEes](https://unsplash.com/photos/DtWyp_4YEes), Unsplash License |
| `luxury/dubai.jpg` (1200×800, 184 KB) | Dubai skyline | Luxury travel, Dubai card | David Rodrigo, [Fr6zexbmjmc](https://unsplash.com/photos/Fr6zexbmjmc), Unsplash License |
| `luxury/santorini.jpg` (1200×831, 209 KB) | Santorini | Luxury travel, Greek islands card | Pretty Pink, [kYxgm42SQso](https://unsplash.com/photos/kYxgm42SQso), Unsplash License |
| `nontari-kalaitsidis-portrait.jpg` (1280×1280, 188 KB) | JetSet staff portrait | About, blog author | JetSet; small corner mark removed 28 December 2026 |
| `maro-kokkinou-portrait.jpg` (956×1280, 128 KB) | JetSet staff portrait | About | JetSet; small corner mark removed 28 December 2026 |
| `vip/aphrodite-rock-paphos.jpg` (1920×1080, 304 KB) | Aphrodite's Rock, Cyprus | VIP services, homepage VIP band | Unsplash License (commit 42bb89a); photographer not recorded |
| `vip/blue-lagoon-yachts.jpg` (1920×1080, 496 KB) | Blue Lagoon, Cyprus | VIP services, homepage VIP band | Unsplash License (commit 42bb89a); photographer not recorded |
| `blog/corporate-travel-cyprus-2026.jpg` (1600×900, 113 KB) | Aircraft wing above clouds | Flights service card | Ross Parmly, [rf6ywHVkrlY](https://unsplash.com/photos/rf6ywHVkrlY), Unsplash License |
| `blog/corporate-travel-policy-cyprus-2026.jpg` (1600×900, 129 KB) | Signing a document | Blog: travel policy template | Scott Graham, [OQMZwNd3ThU](https://unsplash.com/photos/OQMZwNd3ThU), Unsplash License |
| `blog/luxury-travel-cyprus-2026.jpg` (1600×900, 269 KB) | Motor yacht | Blog: luxury travel 2026 | Marcin Ciszewski, [Zexjl0v3MRU](https://unsplash.com/photos/Zexjl0v3MRU), Unsplash License |
| `blog/uk-eta-cyprus-residents.jpg` (1600×900, 142 KB) | Westminster, London | Blog: UK ETA | pxhere 772846, CC0 (commit 566e534) |
| `blog/switzerland-ski-holidays-from-cyprus.jpg` (1600×900, 209 KB) | Matterhorn | Blog: Swiss ski holidays | pxhere, CC0 (commit 4802eb7) |
| `blog/seychelles-from-cyprus-guide.jpg` (1600×900, 234 KB) | Granite boulders and sea | Blog: Seychelles | pxhere, CC0 (commit 4802eb7) |
| `blog/maldives-from-cyprus-guide.jpg` (1600×900, 178 KB) | Island and lagoon | Blog: Maldives | pxhere, CC0 (commit 4802eb7) |
| `blog/luxury-cruises-2027.jpg` (1600×900, 319 KB) | Cruise ship at sunset | Blog: luxury cruises 2027 | Alonso Reyes, Unsplash License (commit 21e983f) |
| `blog/private-jet-charter-cyprus.jpg` (1600×900, 177 KB) | Gulfstream jet | Blog: private jet and yacht | Niklas Jonasson, Unsplash License (commit 21e983f) |
| `blog/best-time-cyprus-paphos-coast.jpg` (1600×900, 385 KB) | Paphos coast | Blog: best time to visit Cyprus | Secret Travel Guide, Unsplash License (commit 21e983f) |
