# Photography audit and image upgrade

**Date:** 25 December 2026. Sources and licences: [`docs/image-sources.md`](../../image-sources.md).

## What was found

- 66 image files checked (61 photos and share images, 5 app icons) with exact
  hashes, perceptual hashes, mirrored and cropped comparison, then by eye.
- 5 pairs of byte-identical files, and 6 more groups showing the same photo
  resized, cropped or mirrored.
- The homepage and About heroes were a colour gradient, not a photo.
- Most service and cruise photos were about 800 px wide but shown larger.
- Alt text on several pages described things not in the photo. The About hero,
  for example, was described as the JetSet office.

## What changed

37 new photos, plus two files already in the repository put to better use:
`blog/corporate-travel-policy-cyprus-2026.jpg` replaces the conference room on
the travel policy article, and `blog/corporate-travel-cyprus-2026.jpg` (a wing
above clouds) replaces the Air Canada aircraft on the flights service card.
The Nassau port photo moved from the cruises hero to the Caribbean card.

| Used on | Previous photo | Problem | New photo | Why it fits | Photographer | Size |
|---|---|---|---|---|---|---|
| Homepage hero still and video poster | `hero-bg.jpg` (1920×1080, 39 KB) | a navy-to-green colour gradient, not a photo; byte-identical to the About hero | `home/akamas-coast-cyprus-aerial.jpg` | real Cyprus coastline; no longer shared with About | Secret Travel Guide, [Unsplash](https://unsplash.com/photos/6jxWmNmKM8s) | 2400×1350, 407 KB |
| About hero; business structured data | `cyprus-hero.jpg` (1920×1080, 39 KB) | a colour gradient, byte-identical to the homepage hero; alt text claimed it was the JetSet office | `about/paphos-lighthouse-castle.jpg` | the town the agency works from | Savvas Argyrou, [Unsplash](https://unsplash.com/photos/SF_Kl7KxErE) | 2400×1350, 394 KB |
| Visa services hero and service card | `services/visa.jpg` (800×459, 52 KB) | a US tax form, a calculator and a pen | `services/visa-passport-documents.jpg` | an open passport with entry and exit stamps. Edited: part of the passport number was legible at the edge, so it is blurred | Global Residence Index, [Unsplash](https://unsplash.com/photos/LPdaW746WAw) | 2400×1350, 164 KB |
| Corporate travel hero and service card | `services/corporate.jpg` (800×525, 68 KB) | a casual office meeting, identical to a blog cover; 800 px wide | `services/corporate-airport-terminal-travellers.jpg` | business-style travellers moving through a terminal | Briana Tozour, [Unsplash](https://unsplash.com/photos/rUXh5USKfUQ) | 2400×1350, 386 KB |
| Hotels hero and service card | `services/hotels.jpg` (800×533, 108 KB) | a pool terrace also used on the luxury page and a blog cover; 800 px wide | `services/hotel-reception-guest-arrival.jpg` | a hotel reception. Edited: slightly darkened so the heading stays readable | Andreas Conrad, [Unsplash](https://unsplash.com/photos/taY1fKQw2qo) | 2400×1350, 241 KB |
| Luxury travel hero and service card | `services/luxury.jpg` (800×534, 110 KB) | same photo as the "access" picture on the same page; 800 px wide | `services/luxury-cliffside-pool-dusk.jpg` | high-end resort at dusk. Edited: colour saturation reduced | Wojciech Wyszkowski, [Unsplash](https://unsplash.com/photos/i9W7YYotEGw) | 2400×1350, 200 KB |
| Cruises hero | `services/cruises.jpg` (1200×675, 202 KB) | a port view also used on the Caribbean card and a Limassol article | `services/cruise-ship-open-sea.jpg` | a ship at sea, beside the heading. Edited: slightly darkened | Shai Pal, [Unsplash](https://unsplash.com/photos/sZhqE8vb4C8) | 2400×1350, 354 KB |
| Luxury travel, "listen" picture | `luxury/listen.jpg` (1200×800, 224 KB) | same pool as the hotels hero | `luxury/travel-consultation.jpg` | two people planning over a notebook. Stock photo: not JetSet staff | Vitaly Gariev, [Unsplash](https://unsplash.com/photos/M5k978V3qBc) | 1600×1067, 111 KB |
| Luxury travel, "access" picture | `luxury/access.jpg` (1200×800, 224 KB) | same photo as the page hero | `luxury/lounge-service-guest.jpg` | personal service in a hotel lounge | Andreas Conrad, [Unsplash](https://unsplash.com/photos/uWDMQbcst6U) | 1600×1067, 166 KB |
| Luxury travel, Swiss Alps card | `luxury/swiss-alps.jpg` (1200×800, 121 KB) | northern lights over a snowfield, not the Alps | `luxury/zermatt-matterhorn-village.jpg` | chalets below the Matterhorn | The 414 Company, [Unsplash](https://unsplash.com/photos/Cl10giNfsZs) | 1280×800, 208 KB |
| Luxury travel, Seychelles card | `luxury/seychelles.jpg` (1200×800, 108 KB) | a parasol and blue sky; no place visible | `luxury/seychelles-la-digue-boulders.jpg` | granite boulders on La Digue | Secret Travel Guide, [Unsplash](https://unsplash.com/photos/tjBiEF534HM) | 1280×800, 164 KB |
| Cruises, Mediterranean card | `destinations/med.jpg` (800×554, 106 KB) | same Santorini view as the luxury page and a blog cover | `destinations/portofino-harbour.jpg` | a Mediterranean cruise harbour | Ricardo Gomez Angel, [Unsplash](https://unsplash.com/photos/dBOZ7XL4b_E) | 1280×800, 202 KB |
| Cruises, Alaska card | `destinations/alaska.jpg` (800×552, 134 KB) | a forest lake that does not look like Alaska | `destinations/alaska-tracy-arm-fjord.jpg` | a glacier fjord on Alaska cruise routes | John Cobb, [Unsplash](https://unsplash.com/photos/IE_sifhay7o) | 1280×800, 202 KB |
| Cruises, Northern Europe card | `destinations/northern.jpg` (800×533, 43 KB) | a Norwegian flag at sunset; no fjord, port or ship; 800 px wide | `destinations/geiranger-fjord-cruise-ship.jpg` | a cruise ship in the fjord | Bruna Santos, [Unsplash](https://unsplash.com/photos/F0dMZtOZtB4) | 1280×800, 159 KB |
| Cruises, Asia card | `destinations/asia.jpg` (800×534, 123 KB) | a shopfront in Japan, nothing about cruising; 800 px wide | `destinations/hong-kong-island-harbour.jpg` | a major Asian cruise port | Lok Yiu Cheung, [Unsplash](https://unsplash.com/photos/I5o79zxl-U0) | 1280×800, 141 KB |
| Cruises, Australia card | `destinations/australia.jpg` (800×377, 47 KB) | dark, and only 800×377, so it was enlarged on screen | `destinations/sydney-harbour-opera-house.jpg` | sharp view of the harbour | Caleb, [Unsplash](https://unsplash.com/photos/JmuyB_LibRo) | 1280×800, 154 KB |
| Cruises, Middle East card | `destinations/middle-east.jpg` (800×533, 90 KB) | same Dubai photo as the luxury page | `destinations/muscat-mutrah-bay.jpg` | a Gulf cruise port | Rafael Peier, [Unsplash](https://unsplash.com/photos/i2CGiD2fAaw) | 1280×800, 165 KB |
| Cruises, World Cruises card | `destinations/world-cruises.jpg` (800×532, 125 KB) | a wall painted with the words "Dream big" | `destinations/ocean-voyage-cruise-ship.jpg` | a ship heading into open ocean | Hector Elizalde, [Unsplash](https://unsplash.com/photos/tFQ-rwIexsE) | 1280×800, 161 KB |
| Private travel hero | `luxury/dubai.jpg` (1200×800, 184 KB) | repeated the Dubai card from the luxury page | `private/zermatt-dusk.jpg` | alpine luxury, a service the page sells | Franck Ridel, [Unsplash](https://unsplash.com/photos/VXZy1mljRfk) | 2400×1350, 363 KB |
| Private travel strip | `destinations/med.jpg` (800×554, 106 KB) | repeated the cruises and luxury photo | `private/portofino-coast-villas.jpg` | villas on the Portofino coast | Gaetano Cessati, [Unsplash](https://unsplash.com/photos/LOZKj-x6gDo) | 2400×1350, 377 KB |
| Blog: Schengen visa guide | `blog/schengen-visa-guide.jpg` (1200×675, 101 KB) | two people at a whiteboard, unrelated to a visa application | `blog/document-review-meeting.jpg` | two people checking paperwork | Gabrielle Henderson, [Unsplash](https://unsplash.com/photos/HJckKnwCXxQ) | 1600×900, 159 KB |
| Blog: Cyprus and Schengen 2026 | `blog/cyprus-schengen-2026.jpg` (1200×675, 69 KB) | a portrait of a smiling woman, unrelated to border control | `blog/airport-passport-control-sign.jpg` | EU/EEA passport control sign | Daniel Schludi, [Unsplash](https://unsplash.com/photos/e1RI3wRelqM) | 1600×900, 98 KB |
| Blog: corporate travel cost | `blog/corporate-travel-cost-2026.jpg` (800×525, 68 KB) | a casual office meeting, identical to the corporate hero | `blog/business-traveller-hotel-charts.jpg` | a business traveller checking figures | Vitaly Gariev, [Unsplash](https://unsplash.com/photos/2hn2rhDp5sM) | 1600×900, 124 KB |
| Blog: corporate travel tips | `blog/corporate-travel-tips.jpg` (1200×675, 226 KB) | an office talk with another company's slides; no travel | `blog/airport-window-laptop-dawn.jpg` | working while waiting for a flight | Daniel Gomez, [Unsplash](https://unsplash.com/photos/iNK8lpCBlfg) | 1600×900, 88 KB |
| Blog: business guide to Limassol | `blog/business-guide-limassol.jpg` (1200×675, 174 KB) | office towers in another city, not Limassol | `blog/limassol-marina-aerial.jpg` | the city itself | Savvas Argyrou, [Unsplash](https://unsplash.com/photos/bjYez5rqS80) | 1600×900, 266 KB |
| Blog: Limassol corporate retreat | `blog/limassol-corporate-retreat.jpg` (1200×675, 114 KB) | a crowd at a party, unrelated to a company retreat | `blog/team-workshop-conference-room.jpg` | a team working session; alt text names no place | Christina @ wocintechchat.com M, [Unsplash](https://unsplash.com/photos/Q80LYxv_Tbs) | 1600×900, 163 KB |
| Blog: cruises from Limassol | `blog/cruises-limassol-2026.jpg` (1200×675, 202 KB) | byte-identical to the cruises hero, which is Nassau, not Limassol | `blog/limassol-marina-sunset.jpg` | the real departure city | Savvas Argyrou, [Unsplash](https://unsplash.com/photos/ad56LwoRuhU) | 1600×900, 220 KB |
| Blog: winter staff flights | `blog/winter-flights-home-cyprus-2026-27.jpg` (1600×900, 182 KB) | a mirrored crop of the Larnaca v Paphos cover | `blog/travellers-luggage-terminal.jpg` | people travelling with suitcases. Edited: slightly brightened | CK Chen, [Unsplash](https://unsplash.com/photos/s7o9S4RtYHc) | 1600×900, 199 KB |
| Blog: Larnaca v Paphos airport | `blog/larnaca-vs-paphos-airport-2026.jpg` (1600×900, 216 KB) | same photo as the winter flights cover | `blog/airport-terminal-window-travellers.jpg` | an airport scene; alt text does not claim it is Cyprus | Kazuo ota, [Unsplash](https://unsplash.com/photos/Z7zkKi0rbXM) | 1600×900, 171 KB |
| Blog: VIP airport service | `blog/vip-airport-lounge.jpg` (1600×900, 168 KB) | rows of ordinary seats, not a lounge | `blog/airport-lounge-armchairs.jpg` | a real airport lounge | JieSuang Ng, [Unsplash](https://unsplash.com/photos/LhNTOwN8VWc) | 1600×900, 177 KB |
| Blog: group flights | `blog/group-flights-from-cyprus-guide.jpg` (1600×900, 90 KB) | two aircraft at sunset; no group | `blog/group-watching-planes-terminal.jpg` | a group travelling together. Edited: green colour cast reduced | hongguang xu, [Unsplash](https://unsplash.com/photos/5A1kXSXuJs0) | 1600×900, 125 KB |
| Blog: Greek island villas | `blog/villa-greek-islands-2026.jpg` (1600×900, 266 KB) | a sea view through a lane; no villa | `blog/mykonos-villa-pool.jpg` | a Mykonos property with a pool | Anton Lammert, [Unsplash](https://unsplash.com/photos/JEPpEhHEfbM) | 1600×900, 219 KB |
| Blog: luxury Mediterranean | `blog/luxury-mediterranean-2026.jpg` (1200×675, 197 KB) | same pool as the hotels hero | `blog/positano-evening.jpg` | a destination in the article's region | Sebastian Leonhardt, [Unsplash](https://unsplash.com/photos/c6K0dII6qrA) | 1600×900, 250 KB |
| Blog: choosing a Paphos agency | `blog/travel-agency-paphos-guide.jpg` (1200×675, 114 KB) | an unnamed tropical beach | `blog/paphos-castle-sunset.jpg` | the town's landmark | Sergei Gussev, [Unsplash](https://unsplash.com/photos/zu9piSO7T_U) | 1600×900, 217 KB |
| Blog: travel insurance | `blog/travel-insurance-cyprus-2026.jpg` (1600×900, 358 KB) | a camera and passport, not linked to insurance | `blog/suitcases-baggage-belt.jpg` | luggage, a common reason to claim | Alexander Schimmeck, [Unsplash](https://unsplash.com/photos/S0u5ugYRNFo) | 1600×900, 120 KB |
| Blog: digital nomads | `blog/digital-nomads-cyprus.jpg` (1200×675, 124 KB) | a dim room of people coding; nothing outdoors or Mediterranean | `blog/remote-work-garden-terrace.jpg` | remote work outdoors | Aleh Tsikhanau, [Unsplash](https://unsplash.com/photos/KfnUVCCTDDI) | 1600×900, 267 KB |
| Blog: honeymoons | `blog/honeymoon-destinations-from-cyprus.jpg` (1600×900, 109 KB) | a bride and groom in silhouette: a wedding, not a honeymoon trip | `blog/couple-beach-picnic.jpg` | a couple on a beach | Sabesh Photography LTD, [Unsplash](https://unsplash.com/photos/mjrFIC_z5rQ) | 1600×900, 175 KB |

Licence for every new photo: Unsplash License, free for commercial use.

Code changes: optional `imageAlt` in blog front matter; social image tags and
article structured data now state the real 1600×900 size (they said 1200×630);
blog card images have empty alt text because the card link already carries the
title; luxury cards share one 16:10 shape.

## Performance

- Photo and logo files in `public/images`: 98 files, 11.9 MB before;
  127 files, 18.6 MB after. The folder grew because old files with public
  addresses were kept. Visitors never download the folder, only resized AVIF/WebP.
- Image data downloaded for a whole page, in a local production build:

| Page | Phone before | Phone after | Desktop before | Desktop after |
|---|---|---|---|---|
| Home | 132 KB | 140 KB | 104 KB | 239 KB |
| Luxury travel | 209 KB | 209 KB | 233 KB | 250 KB |
| Cruises | 324 KB | 316 KB | 363 KB | 378 KB |
| Blog | 164 KB | 171 KB | 164 KB | 171 KB |
| Visa services | 62 KB | 73 KB | 66 KB | 99 KB |
| Hotels | 80 KB | 78 KB | 95 KB | 122 KB |

The homepage grew on desktop because a real photo replaces a flat gradient.
Layout shift is unchanged on all twelve measurements.

## Old files

Eight redundant copies that no page or public address used were deleted:
`cyprus-hero`, `services/corporate`, `services/hotels`, `services/luxury`,
`luxury/listen`, `luxury/access`, `destinations/caribbean` and
`destinations/middle-east` (each showed the same picture as another file).

Other replaced files were kept, because blog covers and `hero-bg.jpg` have been
shared publicly as social or business images. They can be removed later.

## Open points

1. **Homepage video.** The clip behind the homepage heading shows a green
   headland that does not look like Cyprus. It was left alone.
2. **Staff portraits.** Both carry a small sparkle mark in the lower right
   corner, typical of an AI image tool.
3. **Unknown sources.** Eleven kept stock photos have no recorded source; see
   `docs/image-sources.md`.
4. **Photos worth taking.** JetSet's own photos would beat stock for: the
   office at 26A Agapinoros (About page), the team with a client (luxury
   "listen" picture), and Larnaca and Paphos airports (the airport comparison
   and VIP airport articles, which use airports elsewhere and do not say so in
   the picture description beyond "an airport").
5. **Visa page on phones** has a large layout shift (0.75) in local testing. It
   was the same before this work.

## Before and after

![Heroes](screenshots/before-after-heroes.jpg)
![Cards](screenshots/before-after-cards.jpg)
![Blog](screenshots/before-after-blog.jpg)
![Homepage on a phone](screenshots/before-after-homepage-mobile.jpg)

## All photos now in use

![Active photos, part 1](screenshots/active-photos-1.jpg)
![Active photos, part 2](screenshots/active-photos-2.jpg)
