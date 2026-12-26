# Friendly Planner: full design

**Date:** 26 December 2026
**Status:** waiting for approval. No app code has been written.
**Screens you can tap:** https://claude.ai/artifact/HV6mH2Q29SDEoGg9G2jE8B (private to the owner)

Parts 1 to 6 are for everyone. Parts 7 to 14 are for whoever builds it. "My call" marks a choice the owner has not made themselves, so it can be changed while reading.

## 1. What it is, and why

Friendly Planner is a personal trip planner for iPhone and iPad. You name a trip, pick a first day, and let it grow: cities, days, places, and how you get from one to the next. It shows the whole trip on one screen, with a map and a rough cost.

It should do three things well:

1. Planning at home is comfortable.
2. Travelling with it is calm. The next step is always obvious.
3. You never lose your plan.

**Goals**

- Start with only a name and a first day. Never ask for an end date.
- Every city, day and place can move, and everything that depends on it follows.
- Places come with a map, and with buttons into Google Maps and Apple Maps.
- Nothing is presented as more certain than it is.
- It works without internet, apart from finding new things.
- AI helps when asked and never changes the plan by itself.

**Not goals**

- Booking or paying for anything.
- Accounts, sharing or editing together.
- Automatic sync between iPhone and iPad.
- Live flight delays, or alerts while the app is closed.
- Travel statistics, country tracker, trip comparison, custom categories, custom map markers, collections, backup routes.

**It has failed if**

- a plan is lost, even once
- a guessed time or price looks like a fact
- changing one thing leaves another screen showing the old plan
- it takes more taps than a notes app to put down a simple day

## 2. How it works, step by step

1. **New trip.** Name, first day, currency. The first day can be left open; the trip is then a list of ideas and cities without dates.
2. **Cities.** Add cities and set the nights. Dates follow. A town you visit without sleeping there is a day trip.
3. **Places.** Explore shows attractions near the city. Add one to a day, or save it to Ideas.
4. **Days.** Each day is a list of times. Arrival times come from how long you stay and how long travel takes. A ticket time can be locked.
5. **Travel.** Between two places, pick one of seven ways to travel, or type your own minutes.
6. **Overview.** Map, every day, total cost against your budget, and what is still to book.
7. **Trip check.** Finds back-and-forth routes, overfull days and booking problems, and offers a fix.
8. **Today.** While travelling, one screen says when to leave, where to go and how.

## 3. What it can and cannot do

| Wanted | Answer |
|---|---|
| Google Maps and Apple Maps | Each place and journey opens in either app. The map inside the app comes from OpenStreetMap |
| Google star ratings | No. They need a paid Google account |
| Train and bus timetables | Not reliably in every country. Times inside a city are estimates. For anything that matters, use the map buttons and type the time |
| Weather | A forecast for about two weeks ahead. Before that, what those dates were like in recent years, labelled "Usual for these dates" |
| Works offline | Yes for your whole plan and tickets. The map shows your stops in their true positions, without streets |
| iPhone to iPad | By a backup file through AirDrop or iCloud Drive. Not automatic |
| Reminders | Through Apple Calendar |
| Local events and closures | Only through AI with web search, always with a link to check |

## 4. Order of building

Your friend's list put the essentials first and AI last. I agree with that order. AI is most useful once the app can already measure routes and times, because it then explains real numbers instead of guessing them.

I changed three things:

- **A rough cost total comes in the first release.** It was in the original wish, and adding prices later would mean typing them twice.
- **Booking status comes in the first release.** It belongs to every hotel and ticket from the first day you use the app.
- **Today comes before AI.** It helps on every trip, with or without an AI key.

### Release 1: Plan a trip

Everything needed to plan a real trip and trust it.

1. Trips: create, rename, duplicate, delete, status label, countdown
2. Cities, nights, dates, day trips, and the list of affected bookings
3. Where you stay
4. Days: timeline, locked times, free time, tight and late warnings, drag and drop
5. Ideas, and recently viewed places
6. Explore: search, attractions near the city, add a place yourself
7. Travel: seven ways, estimates, own minutes, ticket details, map buttons
8. Map with numbered stops, and the offline version
9. Overview, with a rough total and one trip budget
10. Undo, earlier versions, backup and restore, iPad layout, dark mode

This release also includes a small fix in Frameroll (Part 12).

**Done when** a seven-day trip with three cities can be planned on an iPhone, sent to an iPad, opened there with the internet switched off, and shows the same plan.

### Release 2: Check and travel

1. Trip check, using the app's own measurements
2. Opening hours and closing-time warnings
3. Weather and rain plans
4. Today, with I've arrived, Skip and Adjust today
5. Spending: paid against estimated, and a limit for each day
6. Still to book, and your own to-do list
7. Tickets and QR codes, offline
8. Calendar export
9. Emergency numbers, and the hotel address in the local language

**Done when** a day can be travelled using only the Today screen, including one skipped place and one late start.

### Release 3: AI helper

1. Places for a wish, such as "quiet, good in rain"
2. Which way to travel, and why
3. A closer look at the whole trip, with weather and local events
4. A suggested order of cities

**Done when** each of the four works with a key, works by copy and paste without one, and leaves the plan unchanged until you tap Apply.

### Maybe later

Travel journal and packing list. Neither is needed to plan or travel, so neither is designed here.

Each release is tested at iPhone and iPad sizes and handed over before the next one starts.

## 5. What every button does

The number in brackets is the release in which the screen, or that button, arrives.

### Trips (1)

Your list of trips, and the first thing you see.

| Button | What it does | What changes |
|---|---|---|
| New trip (+) | Asks for a name, first day and currency. The day can be left open | The new trip opens on its Plan screen. No end date needed |
| A trip | Opens that trip | You land on Overview, or on Today while you are travelling |
| Planning, Upcoming, Travelling, Completed | A label, not a button. The app sets it from your dates | Upcoming starts 14 days before. Completed trips stay in the list |
| Settings | Opens currency, AI key, map app, appearance, backup and earlier versions | Applies to every trip |

### Overview (1)

The whole trip on one screen.

| Button | What it does | What changes |
|---|---|---|
| Map | Zoom and drag | Tapping a city opens its days |
| Check my trip (2) | Looks for problems in the plan | Opens Trip check. Nothing in your plan changes |
| A day | Opens that day in Plan | The map shows only that day |
| Add cost | Asks for amount, currency, type, and estimated or paid | Total, budget bar and what is left update. Unpriced items are counted separately |
| Still to book (2) | Lists every stay, ticket and journey marked Not booked. Tap one to open it | It leaves the list when you mark it Booked |
| To do (2) | Your own jobs, such as insurance | A tick marks the job done |
| Menu (three dots) | Start trip early, back up or send, calendar, notes, duplicate, rename, change start date, delete | Changing the start date moves every day and lists bookings that no longer fit. Delete asks first |

### Plan: Cities (1)

Where you sleep, and for how long.

| Button | What it does | What changes |
|---|---|---|
| − and + nights | Removes or adds one night | Later dates move. Places on a removed day go to Ideas. Affected bookings are named |
| − at one night | Asks what you want: a day trip, remove the city, or keep the night | A day trip gives the night to the city before it, so no dates move |
| Add city | Search for a city and add it for one night | The trip gets longer |
| Add day trip | Search for a town and choose the day | You keep the same hotel. The journey there and back is added |
| Drag handle on a city | Changes the order | Dates and travel between cities update. Affected bookings are named |
| Stay | Hotel, dates, price and booking number. Has Save and Cancel | Each day starts and ends there. The price joins your costs |
| Travel between cities | Opens the travel choices and ticket details | Shows on the day you travel |
| Suggest route (AI) (3) | Suggests cities, order and nights | You see it first. Only Add changes the trip |

### Plan: Days (1)

One day as a list of times, with the map above.

| Button | What it does | What changes |
|---|---|---|
| Day 1, Day 2… | Switches day | List and map change together |
| A place | Opens its details | See “A place” below |
| The line between places | Opens the travel choices | See “How to travel” below |
| Free time | A label. It shows gaps of 30 minutes or more | The top line adds up travelling and free time |
| Goes back and forth (2) | Appears only when a shorter order would save over 3 km | Opens Trip check |
| Add place | Opens Explore for this city | The place you pick joins this day |
| Drag handle on a place | Changes the order, or drops it on another day | Times, travel and map numbers update |

### Plan: Ideas (1)

Places you like that have no day yet.

| Button | What it does | What changes |
|---|---|---|
| Add to Day | Puts it on the day you have open | It leaves Ideas and gets a time |
| Remove | Deletes the idea | Undo appears |
| Save (Recently viewed) | Keeps a place you looked at in Explore | It joins Ideas |
| Find more places | Opens Explore | No change to your trip |

### A place (1)

Opens when you tap a place.

| Button | What it does | What changes |
|---|---|---|
| − and + Stay for | 15 minutes shorter or longer | Every later time moves, except locked ones |
| Lock this time | Fixes the time, for a ticket or booking | Nothing can move it. You are warned if you would arrive late or with under 15 minutes to spare |
| Not needed, Not booked, Booked | Sets the booking only. It says nothing about whether you have been | Not booked adds it to Still to book on Overview |
| Price, booking number, notes | Opens a form with Save and Cancel | Nothing changes until you tap Save |
| Rain plan (2) | Choose an indoor place to swap to | Ready with one tap on Today |
| Move earlier, Move later | Swaps it with its neighbour | Times and travel update |
| Move to Ideas | Takes it off the day but keeps it | Find it in Plan, Ideas |
| Remove | Deletes it from the trip | Undo appears |

### How to travel (1)

Opens when you tap the line between two places.

| Button | What it does | What changes |
|---|---|---|
| Train, Bus, Car, Motorbike, Bicycle, Walk, Airplane | Chooses that way of travelling | Arrival times after it update |
| Google Maps, Apple Maps | Opens this exact journey in that app | Use it when a time is unknown or matters |
| Type my own minutes | Uses your number instead of the estimate | Labelled “You entered” and never overwritten |
| Ticket details | Company, number, stations or airports, times, terminal, booking number. Has Save and Cancel | The journey gets those fixed times |
| Which is best? (AI) (3) | Recommends one and says why | You still choose |

### Explore (1)

Find places in the city you are planning.

| Button | What it does | What changes |
|---|---|---|
| Search | Finds a place by name | List and map show the matches |
| All, Indoors, Nature, Food | Filters the list | List and map change together |
| Add to Day | Puts the place on the day you have open | Times and route update |
| Save to Ideas | Keeps it for later | No day changes |
| Add it myself | Type a name and drop a pin, when search cannot find it | Works like any other place |
| Ask AI (3) | Finds places for a wish, such as rain, quiet or with children | Each result is checked on the map first |

### Trip check (2)

Problems found, most serious first, each saying what kind it is.

| Button | What it does | What changes |
|---|---|---|
| Apply | Makes the suggested change | Undo appears. Locked times never move |
| Keep mine | Leaves your plan as it is | Not raised again unless you change that part |
| Arrange it myself | Opens that day | You move things by hand |
| Ask AI for a closer look (3) | Judges the whole trip, with weather and local events | Shows the likely cost first, then suggestions only |

### Today (2)

A simpler screen for while you are travelling.

| Button | What it does | What changes |
|---|---|---|
| Google Maps, Apple Maps | Starts directions to your next stop | Opens the map app |
| I’ve arrived | Marks the stop Visited and shows the next one | “Leave at” updates. Undo appears |
| Skip | Asks: skip for today, move to Ideas, or remove | Later times move earlier. A booking is never cancelled for you, and the app says so |
| Running late? Adjust today | Works out the rest of the day from the time now | You see old and new times first. Locked times stay. Anything that no longer fits is marked |
| Tickets | Opens saved tickets and QR codes | Works offline |
| Add spending | Records what you paid | Compared with your limit for the day |
| Rain plan | Swaps an outdoor place for your indoor backup | Undo appears |
| Emergency | Local emergency numbers and your hotel address | Works offline |

### Everywhere (1)

The same on every screen.

| Button | What it does | What changes |
|---|---|---|
| Undo | Takes back the last action and everything it moved | One tap restores all the dates, not only the nights |
| Close (×), or tap outside | Closes the panel | Quick changes are already saved. A form with unsaved typing asks before closing |
| Save, Cancel | Only on forms with several boxes | Cancel puts everything back |

## 6. When something goes wrong

| Problem | What you see | What stays safe |
|---|---|---|
| No internet | “No internet. Your plan still works.” The map shows your stops in their true positions, without streets | Everything can still be edited. Search, weather and AI wait |
| Search or map service is down | “Search isn’t answering.” Try again, or Add it myself | Your plan does not change |
| Travel time is not known | “Unknown” with links to both map apps | Later times are marked as uncertain until you type a number |
| Opening hours or price are missing | “Hours unavailable” or “Not priced” | Never guessed. Counted beside the total |
| AI fails, or its answer makes no sense | A plain reason and Try again | Nothing is applied |
| AI names a place the map cannot find | It is marked “Not found on the map” | You can keep it as an idea, but not on a day until you place it |
| A booking no longer fits new dates | The booking is named, with its dates and yours | Your booking details stay as you typed them |
| Backup file is damaged or too new | “This file can’t be opened”, with the reason | The trips on this device are not touched |
| The same trip exists in two versions | Shows when each was last changed. Replace, or Keep both | Replacing keeps the old one in Earlier versions |
| Storage is nearly full | A warning before it is full, and what takes the most room | Your last saved plan is safe. Tickets can be removed |
| A change will not save | “Not saved” stays on screen until it works | Offers Back up now |

Three rules sit behind this table:

- **Save first.** Every change is stored on the device before the app says it is done.
- **Copies before big changes.** The app keeps a copy of the trip before a restore, a start-date change, removing a city, or applying AI suggestions, plus one copy on each day you edit. It keeps the latest 20 per trip, under Settings, Earlier versions.
- **Backup reminder.** If a trip has changed and there has been no backup for 7 days, Overview shows one line with a Back up button. While travelling it is 2 days. (My call.)

## 7. One copy of the trip

Every screen reads the same trip record and none keeps its own version. A button press becomes one named command, such as "change nights" or "move item". The command changes the record, the app recalculates, saves, and redraws. That is also why one Undo can reverse everything a command moved.

**What follows what**

| You change | The app recalculates |
|---|---|
| Nights, city order, start date | city dates, day dates, booking conflicts, weather, total cost |
| Place order, stay length, locked time | arrival times, travel, free time, warnings, map numbers |
| Way of travelling or own minutes | arrival times after it, warnings |
| Where you stay | first and last journey of its days. The places stay. If the new hotel is over 3 km further from the next day's first stop, the app says so |
| A price or payment | total, budget left, daily spending |

**Identity.** Every trip, city, day, stay, item, journey, cost and ticket has a permanent random ID. List positions and day numbers are only for display, never for finding something.

### The record

Dates and arrival times are calculated and never stored, except where a real booking has its own date.

| Thing | Holds |
|---|---|
| Trip | id, name, first day (or none), home currency, budget, daily limit, notes, to-dos, format version, last changed, which device |
| City | id, place, nights, order, time zone |
| Day | id, city id, start time, notes, day-trip town (optional), adjusted time (Today only: one item and its new time) |
| Item | id, place, day id (or none, which makes it an idea), order, minutes, locked time, booking, visit, rain-plan place, notes |
| Place | id, name, local name, position, category, address, hours, source, date checked |
| Stay | id, city id, place, booking, check-in and check-out times |
| Journey | id, from item, to item, way of travelling, own minutes, ticket details |
| Booking | state (not needed, not booked, booked), number, the date and time printed on it, provider, link |
| Visit | to visit, visited, skipped, and when |
| Cost | id, what it belongs to, type, estimated amount, paid amount, currency, exchange rate and its date |
| Ticket file | id, what it belongs to, name, image or PDF |

**Booking and visit are separate.** Booked never means visited, and skipping never cancels a booking.

**Bookings keep their own dates.** The plan can move away from a ticket, but the ticket does not change. Comparing the two is how the app finds every booking that no longer fits.

**Days belong to cities.** Adding a night adds a day at the end of that city. Removing one removes that city's last day and moves its items to Ideas. Days in other cities keep their items and get new dates. The trip's final day belongs to the last city.

**Journeys belong to a pair of places.** If you reorder places and later put a pair back together, your own minutes return.

**Day trips.** A day trip is a day whose places are in another town while you sleep in the same city. Turning a one-night city into a day trip gives its night to the city before it, so no other date moves. If it was the last city, the city before it also takes over the trip's final day. For the first city this is not offered, only Remove or Keep.

## 8. How times are worked out

For each day, in order:

1. The first place begins at the day's start time, 09:00 unless changed. "Leave the hotel at" is that time minus the first journey. With no stay entered, the day simply begins at the first place.
2. Leaving time is arrival plus how long you stay.
3. The next arrival is leaving time plus travel.
4. At a locked place, arriving early gives free time. Arriving late gives a warning, and later places are worked out from the real arrival. The locked time itself never moves.
5. If a travel time is unknown, it counts as zero, and the later times show "about" until the next locked time.

| Rule | Value (my call) |
|---|---|
| Free time is shown from | 30 minutes |
| "Less than 15 min to spare" before a locked time | under 15 minutes |
| New place stays for | 60 minutes, or a usual length for its category |
| Closing warning | arriving after last admission, or leaving after closing |

**Time zones and midnight.** Locked times and tickets hold a local date, local time and time zone. All sums are done in universal time. A journey may arrive on a later date than it left, and it then shows on both days. An overnight train or flight counts as that night's stay, so no hotel is asked for.

**Labels for travel times**

| Label | Meaning |
|---|---|
| Timetable | From a real timetable, with its date |
| Estimate | Worked out by the app from a route or distance |
| From car route | Motorbike time, based on the car route |
| You entered | Typed by you, and never overwritten |
| Unknown | No honest number. Links to both map apps |

Your friend suggested "Verified". I use "Timetable" because a calculated route is still an estimate, even from a good source.

**Money.** A cost keeps its original currency and the exchange rate of the day it was entered. "About" totals use the paid amount when there is one and the estimate otherwise. Items without a price are counted beside the total and never treated as free.

**Trip status.** Planning, then Upcoming from 14 days before, Travelling during the dates, Completed after. "Start trip early" is in the menu. Location is never needed.

### Today

- I've arrived marks the stop Visited. If you never tap anything, nothing breaks.
- Skip offers: for today, move to Ideas, or remove.
- Adjust today starts from the time now. It keeps locked times, travel times and stay lengths, then lists old and new times. Places that no longer fit are marked, and you decide what to skip.

### Trip check

It runs on the device, free, each time you open it. Most serious first:

| Kind | Raised when (my call) |
|---|---|
| Booking conflict | a booking's date differs from the plan, or a night has no stay |
| Late or closed | you would miss a locked time, last admission or closing |
| Not enough buffer | under 15 minutes before a locked time |
| Too much travel | a shorter order saves over 3 km, or travel is over 4 hours on a day without a city change |
| Too many places | the day ends after 22:00 or lasts over 12 hours |
| Not enough time | a stay is under half the usual length for its category |

A day is never flagged only for having many places. For the shorter order, the first place and every locked place stay where they are. "Keep mine" is remembered together with the exact places, order and ways of travelling. If any of those change, the check may raise it again.

### Calendar

You choose: all days, some days, or only locked items; with or without travel; with or without alerts. The file gives each event a permanent ID.

A web app cannot edit events already in Apple Calendar. Whether Apple Calendar updates or duplicates events when the same file is imported again must be tested on a real iPhone. If it duplicates, the app will suggest a separate calendar for each trip, which you delete before importing again.

## 9. AI

AI is off until you turn it on. There are two ways:

- **With your own key.** The app asks Claude directly. The likely cost is shown before each request. A rough guess is a few cents, to be measured during Release 3. Web search adds $10 per 1,000 searches.
- **Copy and paste, without a key.** The app writes the question, you paste it into the Claude app, and paste the answer back.

**Rules**

- It runs only when you tap.
- It sends cities, dates, places, times and travel. It never sends the trip's name, notes, booking numbers, tickets, hotel address or costs.
- Answers must match a fixed format. Anything else is refused, and nothing changes.
- A suggestion can only name items in your trip by their ID, or new places. New places are looked up on the map near that city. If they are not found, they are marked and cannot be put on a day.
- Local events and closures use web search and always show the source and date.
- You see exactly what will change. Apply is one Undo.
- Opening hours and prices suggested by AI are labelled "Please check".

**The key** stays on the device. It is never in the code, a backup file or this public repository. Other pages on the same web address could read it, so only the owner's own apps should live there. The settings screen recommends a key used only for this app, with a monthly spending limit.

## 10. How it looks

- Calm and Apple-like: one thing in focus per screen, clear type, few lines, no decoration without a purpose.
- iPhone: tabs at the bottom, panels slide up. iPad sideways: plan on the left, map always on the right. iPad upright: map above, like iPhone, with wider cards.
- A city has one colour, on the map, in Overview and in Plan.
- The chosen day is highlighted on the map, and the others fade.
- Loading shows grey shapes in place of content. An empty screen says what to do next.

| Use | Light | Dark (my call) |
|---|---|---|
| Background | #F5F4F1 | #121413 |
| Cards | #FFFFFF | #1E2120 |
| Text | #1C1E1F | #F2F1ED |
| Quieter text | #5F6467 | #A8ADA9 |
| Main green | #24594A | #8CCBB4 |
| Soft green | #E3EDE8 | #23352E |
| Warning text and background | #8A3F0C, #FBEDE0 | #F0B383, #3A2616 |
| City colours, repeating | #24594A, #A34A14, #345F94 | lighter versions |

Letters use the system font. Buttons are at least 44 points tall. Text follows the iPhone's text size. Warnings always use words, never colour alone. Dragging always has a button alternative (Move earlier, Move later) that works with VoiceOver. Reduced motion is respected.

The app is in English. Places also show their local name when it is known.

## 11. Ways to build it

| Way | For | Against |
|---|---|---|
| **A. Home Screen web app with free map data (chosen)** | No App Store, no yearly fee, same method as Frameroll, updates by uploading | No automatic sync, no alerts while closed, Google and Apple maps only as links |
| B. Real iPhone app | Apple's own maps, sync, alerts | Needs a Mac and a paid Apple developer account, and is slower to build and change |
| C. Web app with Google's paid map service | Google ratings, hours and routes | Needs a billing account and a key that must be protected |

A was proposed and the owner asked to continue with it. The code keeps every outside service behind its own small part, so C can be added later without rebuilding.

## 12. For the builder

**Place in the repository.** A new folder `planner/` beside Frameroll, with its own `index.html`, manifest, icon, service worker, version and changelog. Plain HTML, CSS and JavaScript modules with no build step. MapLibre GL JS is copied into the folder so it works offline.

| Module | Job | May use |
|---|---|---|
| `model` | The record, commands, undo | nothing else |
| `schedule` | Dates, times, warnings, conflicts, totals. Pure functions | `model` |
| `check` | Trip check. Pure functions | `schedule` |
| `store` | IndexedDB, versions, backup and restore, format upgrades | `model` |
| `services/*` | One file for each outside service, with caching and limits | the network |
| `ai` | Requests, copy and paste, checking answers | `model`, `services` |
| `ui/*` | One file per screen, plus panels and toast | all of the above |

`model`, `schedule` and `check` never touch the page or the network, so they can be tested alone.

**Saving.** Database `friendly-planner`, separate from Frameroll's `frameroll`. One transaction writes the trip and its version copy together. Show "Not saved" if it fails. Ask the browser for persistent storage. Undo keeps the last 50 commands while the app is open.

**Safari and the Home Screen keep separate data.** A trip made in a Safari tab does not appear in the Home Screen app. So in a normal tab the app first shows how to add it to the Home Screen, with "Continue here anyway" as a smaller choice and a reminder to move trips by backup file.

**Backup file.** JSON holding the app name, format version, date, trips and ticket files. The AI key is never included. On restore: check the name, version and every link between IDs before writing anything. Older formats are upgraded. Newer ones are refused.

**Shared web address with Frameroll.** Frameroll's service worker (`sw.js`) deletes every cache except its own when it updates, which would erase the planner's offline copy. It also answers any page it cannot reach with Frameroll's own. Release 1 changes it to delete only caches named `frameroll-*` and to ignore `/planner/`. The planner's worker does the same in return. This is a Frameroll release: raise its version, add a changelog entry, run its tests.

**Offline.** The app's own files are cached at install. Map pictures are not stored ahead of time. Without a connection the map draws numbered stops and lines from saved positions, with the note "without streets".

**Safety.** Text from outside services and AI is always inserted as text, never as HTML. A content security policy lists the exact outside addresses. Outside services see only search words and positions, never the trip's name.

### Outside services

None has been called yet: the building environment blocks them. The first task of Release 1 is to test each one.

| Need | First choice | If it fails |
|---|---|---|
| Map background | OpenFreeMap (no key) | the offline map |
| Search by name | Photon (free, fair use, about one request a second) | Add it myself |
| Attractions near a city | Wikipedia and OpenStreetMap (Overpass) | search only |
| Walk, bike, car routes | Valhalla run by FOSSGIS (fair use) | distance × 1.3 at a usual speed, still "Estimate" |
| Train and bus | Estimate inside a city, up to 30 km. Longer trips are Unknown | type it yourself |
| Weather | Open-Meteo (free for non-commercial use) | no weather shown |
| Exchange rates | Frankfurter | type the rate |

Wait for a pause in typing before searching, keep results for 30 days, and make at most one request a second to each service. Show the credit each source asks for. Real timetables through Transitous are left out until its coverage and terms have been checked for the countries the owner visits.

## 13. Testing

Tests are written before the code they check.

- **Times and dates:** adding and removing nights, moving cities, one-night city to day trip, locked and late, unknown travel, midnight, two time zones, the week clocks change, 29 February, a trip with no date.
- **Undo:** after every command, one Undo gives back exactly the same record.
- **Single copy:** after every command, all screens show the same dates, times and totals.
- **Backup:** out and back gives the same trip. Damaged, newer and duplicate files behave as in Part 6.
- **Services:** recorded answers, plus slow, empty, wrong and missing ones.
- **AI:** badly formed answers, unknown IDs, places in the wrong country, and text that tries to give the app orders.
- **Screens:** run at iPhone and iPad sizes, light and dark, online and offline, with large text.
- **Frameroll:** its own tests still pass, and both apps keep working offline after either one updates.

Automated tests use Chrome, not a real iPhone. The owner should try each release on their own iPhone and iPad, especially adding to the Home Screen, offline use, the calendar file, the backup file and dragging.

## 14. Open points

None of these stops Release 1 from starting. Each has a fallback above.

1. Do all the free services answer well from the app? First task of Release 1.
2. Does Apple Calendar replace or duplicate events? Tested in Release 2.
3. What does one AI request really cost? Measured in Release 3.

**Left to the builder:** screen transitions, exact icons, usual stay length per category, how results are ranked in Explore, wording of smaller messages.
