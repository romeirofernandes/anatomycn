# components

written by `npm run build` from `frontend/src/catalog`. don't edit it by hand.

## Laptop

Your website builds itself on screen, then somebody presses the button.

- slug: `laptop`, component: `Laptop`, accent: `#2f6bff`
- `url` (string, 26 characters): Address
- `headline` (string, 36 characters): Headline
- `line` (string, 48 characters): Line under it
- `button` (string, 18 characters): Button
- good for: The hero of a website or web app, with your real headline on the screen; A launch or coming soon page; A portfolio, studio or agency that makes websites; A demo or sign up section that leads to one button

```tsx
<Laptop
  url="acme.com"
  headline="Ship your best work yet"
  line="Plan, build and launch from one place."
  button="Get started"
/>
```

## Receipt Printer

Prints your line items one at a time, then the total.

- slug: `receipt-printer`, component: `ReceiptPrinter`, accent: `#1f8f5f`
- `title` (string, 18 characters): Shop name
- `items` ({ label, value }[], up to 4, 20 / 8 characters): Lines
- `total` ({ label, value }, 12 / 9 characters): Total
- good for: A pricing section that shows exactly what the bill looks like; A checkout or order confirmation page; A savings comparison, with the discount as its own line; An invoicing, billing or expenses product

```tsx
<ReceiptPrinter
  title="Acme"
  items={[{"label":"Pro plan","value":"$29"},{"label":"Extra seat","value":"$12"},{"label":"Launch offer","value":"-$10"}]}
  total={{"label":"Total","value":"$31"}}
/>
```

## Phone

Your app's notifications landing on a phone, one by one.

- slug: `phone`, component: `Phone`, accent: `#f0642f`
- `app` (string, 14 characters): App name
- `notifications` ({ label, value }[], up to 3, 14 / 22 characters): Notifications, newest first
- `time` (string, 5 characters): Clock
- `date` (string, 22 characters): Date
- good for: The hero of a mobile app, with its own notifications on the lock screen; A shop or payments product, one sale after another; An alerts or monitoring feature: what you hear about, and when; A reminders, booking or messaging section

```tsx
<Phone
  app="Acme"
  notifications={[{"label":"New order","value":"$48.00 from Maya"},{"label":"New review","value":"5 stars from Sam"},{"label":"Paid out","value":"$1,240 on Friday"}]}
  time="9:41"
  date="Tuesday, June 9"
/>
```

## Flap Board

Flips your headline from one line to the next, letter by letter.

- slug: `flap-board`, component: `FlapBoard`, accent: `#ffb01f`
- `title` (string, 18 characters): Header
- `messages` (string[], up to 4, 28 characters): Messages
- good for: A hero that says two or three things in the space of one headline; A launch or coming soon page; A travel, events or booking product; A changelog or status page with news worth a sign

```tsx
<FlapBoard
  title="Departures"
  messages={["Ship it before lunch","Home in time for dinner"]}
/>
```

## Chat Machine

Types your prompt, thinks for a second, then answers it.

- slug: `chat-machine`, component: `ChatMachine`, accent: `#d8572a`
- `prompt` (string, 24 characters): Prompt
- `answer` (string, 64 characters): Answer
- `brand` (string, 14 characters): Name on the case
- good for: The hero of an AI product, with a real prompt and the answer it gives; A feature section for a chat assistant, copilot or agent; A support or help centre page that answers questions instantly; An example gallery, one machine for each thing people ask

```tsx
<ChatMachine
  prompt="Plan my launch week"
  answer="Done. Five posts, two emails and one demo, ready by Monday."
  brand="Acme"
/>
```

## Card Terminal

A card taps the reader, and your price is approved.

- slug: `card-terminal`, component: `CardTerminal`, accent: `#2350c9`
- `amount` (string, 10 characters): Amount
- `shop` (string, 20 characters): Shop
- `before` (string, 14 characters): Before the tap
- `after` (string, 14 characters): After the tap
- `brand` (string, 16 characters): Name of the card
- `number` (string, 19 characters): Card number
- `holder` (string, 22 characters): Name on the card
- good for: A pricing or checkout section, with your own price on the screen; An order confirmation or thank you page; A payments, point of sale or card product; A launch page for tap to pay

```tsx
<CardTerminal
  amount="$29.00"
  shop="Harbor Coffee"
  before="Tap to pay"
  after="Approved"
  brand="Acme"
  number="5412 7500 1234 5678"
  holder="Alex Morgan"
/>
```

## Desk Calendar

Flips through its pages and stops on your date.

- slug: `desk-calendar`, component: `DeskCalendar`, accent: `#d6362b`
- `month` (string, 12 characters): Month
- `day` (string, 3 characters): Day
- `weekday` (string, 14 characters): Weekday
- `event` (string, 22 characters): Event
- good for: A launch or release date, on a coming soon page; Booking a call, a demo or an appointment; An event, webinar or conference announcement; A deadline for an offer, an application or an early price; Any product that schedules things

```tsx
<DeskCalendar
  month="October"
  day="14"
  weekday="Thursday"
  event="Launch day"
/>
```

## Instant Camera

Prints what a customer said, with their name on the border.

- slug: `instant-camera`, component: `InstantCamera`, accent: `#d93a2b`
- `quote` (string, 64 characters): Quote
- `name` (string, 24 characters): Name
- `role` (string, 32 characters): Role
- `brand` (string, 14 characters): Camera brand
- good for: A testimonial, one short quote at a time; A review or a line of feedback beside a sign-up form; A team page, with a line from each person; A community or event page: what people said on the day

```tsx
<InstantCamera
  quote="Set up in a day. Loved ever since."
  name="Robin Hale"
  role="Studio owner"
  brand="Acme"
/>
```

## The Scanner

Your work goes in one end, gets X-rayed, and comes out cleared.

- slug: `the-scanner`, component: `TheScanner`, accent: `#d94f22`
- `item` (string, 16 characters): On the case
- `scanning` (string, 14 characters): While scanning
- `verdict` (string, 14 characters): Verdict
- `brand` (string, 12 characters): Maker
- good for: A security or threat-detection section; A code review, CI or release check; An approval step, with what was approved on the case; A compliance, moderation or fraud-screening product

```tsx
<TheScanner
  item="Release 2.4"
  scanning="Scanning"
  verdict="All clear"
  brand="Acme"
/>
```

## Switchboard

Plugs your customers' apps into your product, one by one.

- slug: `switchboard`, component: `Switchboard`, accent: `#2fc777`
- `hub` (string, 9 characters): Your product
- `apps` (string[], up to 6, 10 characters): Apps
- good for: An integrations section, with the apps you support by name; The top of an app marketplace or a partners page; Showing that one product brings a scattered set of tools together; An API, automation or data sync product

```tsx
<Switchboard
  hub="Acme"
  apps={["Slack","Notion","Stripe","GitHub","Linear","Figma"]}
/>
```

## Mailbox

The flag goes up, the door drops and your letter slides out.

- slug: `mailbox`, component: `Mailbox`, accent: `#d1332a`
- `name` (string, 18 characters): Name on the box
- `message` (string, 28 characters): Envelope
- `note` (string, 22 characters): Small line
- good for: A newsletter signup; An invite or waiting list page; A contact section; An email or messaging product

```tsx
<Mailbox
  name="Acme"
  message="You have mail"
  note="Open when ready"
/>
```

## Keypad

Presses your features one key at a time and ends on the one that matters.

- slug: `keypad`, component: `Keypad`, accent: `#f2602b`
- `keys` (string[], up to 6, 9 characters): Keys
- `resting` (string, 18 characters): Display at rest
- `brand` (string, 18 characters): Brand
- good for: A features section, with one key for each thing the product does; A shortcuts, macros or automation page; The steps of a product tour, in order; A closing section where the last key is the call to action

```tsx
<Keypad
  keys={["Plan","Write","Design","Review","Share","Ship"]}
  resting="What's next?"
  brand="Acme"
/>
```

## The Lighthouse

A steady beam, with your promise on the brass plate.

- slug: `the-lighthouse`, component: `TheLighthouse`, accent: `#b8321f`
- `title` (string, 18 characters): Front plate
- `note` (string, 18 characters): Side plate
- good for: An uptime or status page, with the number on the plate; A support or help section that should feel like somebody is there; A monitoring, on-call or hosting product; A guide, an onboarding page or anything that shows the way

```tsx
<TheLighthouse
  title="Always on"
  note="99.99% uptime"
/>
```

## Odometer

A mechanical counter rolls up to your latest milestone.

- slug: `odometer`, component: `Odometer`, accent: `#c93a28`
- `value` (string, 9 characters): Final count
- `from` (string, 9 characters): Starting count
- `label` (string, 22 characters): Label
- good for: A social proof section showing how many teams use your product; A fundraising page tracking donations toward a goal; A launch page celebrating a download milestone; An annual report showing the number of orders shipped

```tsx
<Odometer
  value="12,480"
  from="11,962"
  label="Teams on board"
/>
```

## The Claw Machine

Picks the right one out of the pile and hands it over.

- slug: `the-claw-machine`, component: `TheClawMachine`, accent: `#c8372d`
- `sign` (string, 22 characters): Sign
- `prize` (string, 9 characters): Winning box
- good for: Helping visitors pick the right plan; A hiring or matching product, where one candidate stands out; A rewards, referral or giveaway section; A search or recommendation feature that finds the one

```tsx
<TheClawMachine
  sign="Find your plan"
  prize="Pro"
/>
```

## The Turntable

The arm swings over, the needle drops, your record plays.

- slug: `the-turntable`, component: `TheTurntable`, accent: `#d9582b`
- `title` (string, 22 characters): Record title
- `artist` (string, 26 characters): Artist
- `brand` (string, 18 characters): Name on the deck
- good for: A now playing panel in an audio product; A record label, artist or podcast landing page; An album or single announcement; A waiting state with something worth watching

```tsx
<TheTurntable
  title="Slow Mornings"
  artist="Juno Hale"
  brand="Alder Audio"
/>
```

## Conveyor

A conveyor stamps your steps onto boxes, one at a time.

- slug: `conveyor`, component: `Conveyor`, accent: `#1f8f5f`
- `steps` (string[], up to 4, 10 characters): Steps
- `startLabel` (string, 7 characters): Start button
- good for: A how-it-works section with up to four steps; An onboarding guide from account setup to first launch; An order tracker that shows the journey from checkout to delivery; A developer tool that explains its build and deployment process

```tsx
<Conveyor
  steps={["Connect","Build","Ship"]}
  startLabel="Start"
/>
```

## The Safe

The dial finds its mark, the bolts draw back, and the door opens on what you keep.

- slug: `the-safe`, component: `TheSafe`, accent: `#a83a2c`
- `brand` (string, 14 characters): Maker's plate
- `contents` (string[], up to 4, 16 characters): Boxes
- good for: A security or encryption section, with what you protect on the labels; A vault, backup or data-residency feature; A bank, wallet or custody product; A pricing page, where the plan is what the safe holds

```tsx
<TheSafe
  brand="Acme"
  contents={["Customer data","Signing keys","Backups"]}
/>
```

## The Zip

A canvas pouch unzips and your words come up out of it.

- slug: `the-zip`, component: `TheZip`, accent: `#a9672f`
- `title` (string, 18 characters): Card title
- `note` (string, 32 characters): Card note
- `brand` (string, 14 characters): Label
- good for: An early access or invite page, with the invite in the pouch; A launch teaser that opens on the name of the thing; A welcome screen after somebody signs up; A fashion, travel or packaging brand's landing page

```tsx
<TheZip
  title="You're in"
  note="Early access opens today"
  brand="Fieldwork"
/>
```

## The Escalator

An escalator carries your milestones up, a step at a time.

- slug: `the-escalator`, component: `TheEscalator`, accent: `#cf3a2e`
- `steps` (string[], up to 3, 10 characters): Cartons, lowest first
- `sign` (string, 14 characters): Sign
- good for: A roadmap or milestones section with up to three stages; A how-it-works section where each step leads up to the next; An onboarding page that shows where the climb ends; An upgrade page, with the next plan on the sign at the top

```tsx
<TheEscalator
  steps={["Idea","Beta","Launch"]}
  sign="Level 2"
/>
```

## Server Rack

A server slides out for a drive repair and comes back online.

- slug: `server-rack`, component: `ServerRack`, accent: `#2f7bff`
- `status` (string, 22 characters): Status
- `fixing` (string, 10 characters): During a repair
- `services` (string[], up to 4, 12 characters): Services
- good for: An uptime or reliability section with your real services on it; The top of a status page; A hosting, database or infrastructure product; A runbook that explains how a team handles an incident

```tsx
<ServerRack
  status="All systems normal"
  fixing="Fixing"
  services={["Website","Payments","Database","Storage"]}
/>
```

## The Loom

Weaves your words into linen, one after another.

- slug: `the-loom`, component: `TheLoom`, accent: `#2f4c86`
- `words` (string[], up to 6, 12 characters): Words, one after another
- `maker` (string, 14 characters): Brass plate
- good for: An integrations or data section, many threads into one cloth; A builder or workflow product, where something is made a row at a time; A team or collaboration page that wants to feel warm; A shop, studio or brand that makes things by hand

```tsx
<TheLoom
  words={["Together","we ship","faster"]}
  maker="Acme"
/>
```

## The Safe Dial

Turns right, left, right to your numbers, then the bolt draws back.

- slug: `the-safe-dial`, component: `TheSafeDial`, accent: `#1f8a5b`
- `combination` (string, 8 characters): Combination
- `brand` (string, 14 characters): Brand
- `locked` (string, 12 characters): While locked
- `unlocked` (string, 12 characters): Once open
- good for: A sign-in, passcode or passkey section; A security page, where the lock is the point; An early access or invite-only launch; An encryption, vault or secrets product

```tsx
<TheSafeDial
  combination="32-68-14"
  brand="Acme"
  locked="Locked"
  unlocked="Unlocked"
/>
```

## The Padlock

The key turns, the shackle springs up and swings open, then it clicks shut.

- slug: `the-padlock`, component: `ThePadlock`, accent: `#2459b8`
- `brand` (string, 14 characters): Name
- `grade` (string, 24 characters): Small line
- good for: A security or encryption section; A login, sign-up or single sign-on page; A privacy promise, with your own name on the lock; A feature that opens up on a paid plan

```tsx
<ThePadlock
  brand="Acme"
  grade="Solid brass 50"
/>
```
