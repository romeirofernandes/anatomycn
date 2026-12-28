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

## Trophy

Engraves your win on the plate, one letter at a time.

- slug: `trophy`, component: `Trophy`, accent: `#c4232f`
- `title` (string, 24 characters): Plate
- `line` (string, 30 characters): Second line
- `number` (string, 4 characters): On the cup
- `brand` (string, 14 characters): Brand
- good for: An award, a launch ranking or a review badge worth showing off; A milestone: a user count, a funding round, an anniversary; A customer win or a case study, with their name on the plate; The top of a leaderboard, or a congratulations screen

```tsx
<Trophy
  title="Best new product"
  line="Voted by 2,400 teams"
  number="1"
  brand="Acme"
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

## Desk Globe

Spins, settles, and pins the places you work in.

- slug: `desk-globe`, component: `DeskGlobe`, accent: `#d23b2f`
- `places` (string[], up to 4, 14 characters): Flags
- `title` (string, 26 characters): Plate
- `line` (string, 34 characters): Small line
- good for: A global reach section: the countries, regions or cities you serve; An edge network or a list of data centre regions; A remote team, with the places people work from; International shipping, travel or a launch in new markets

```tsx
<DeskGlobe
  places={["São Paulo","New York","London","Nairobi"]}
  title="Shipping worldwide"
  line="64 countries, 3 day delivery"
/>
```

## Shop Front

Rolls out the awning, turns on the lights and opens for the day.

- slug: `shop-front`, component: `ShopFront`, accent: `#2f7457`
- `name` (string, 20 characters): Shop name
- `line` (string, 24 characters): Window
- `open` (string, 9 characters): Open sign
- `closed` (string, 9 characters): Closed sign
- `board` (string, 28 characters): Pavement board
- good for: The top of an online store or marketplace; A launch or opening announcement; A local business page, with the offer on the board; A page that invites sellers to set up shop

```tsx
<ShopFront
  name="Acme Store"
  line="Everyday goods"
  open="Open"
  closed="Closed"
  board="New in this week"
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
- good for: A hero that says two or three things in the space of one headline; A launch or coming soon page; A travel, events or booking product; A changelog or status page with news worth putting up

```tsx
<FlapBoard
  title="Departures"
  messages={["Ship it before lunch","Home in time for dinner"]}
/>
```

## Platform Train

Pulls in on time, opens its doors, and goes again.

- slug: `platform-train`, component: `PlatformTrain`, accent: `#2460d8`
- `destination` (string, 16 characters): Destination
- `heading` (string, 20 characters): Sign heading
- `status` (string, 20 characters): While it is away
- `arrived` (string, 20 characters): When it is in
- `station` (string, 28 characters): Station name
- `brand` (string, 14 characters): On the train
- good for: A deploy or release product, with the environment as the next stop; A changelog or release notes page where every version leaves on schedule; A launch page counting the last stops before the big day; A travel, transit or booking product

```tsx
<PlatformTrain
  destination="Production"
  heading="Next stop"
  status="On time"
  arrived="Now boarding"
  station="Launch day"
  brand="Acme"
/>
```

## Parcel

The tape peels, the flaps swing open and your card comes up.

- slug: `parcel`, component: `Parcel`, accent: `#1f6f54`
- `brand` (string, 14 characters): Brand
- `message` (string, 28 characters): Card
- `status` (string, 18 characters): Status
- `to` (string, 16 characters): To
- `tracking` (string, 20 characters): Tracking number
- good for: An order confirmation or thank-you page; A delivery or tracking section; A shop that wants to show what arrives at the door; A product launch or release that has just shipped

```tsx
<Parcel
  brand="Acme"
  message="Thanks for your order"
  status="Delivered"
  to="Robin Hale"
  tracking="AC 4096 1822 07"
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

## Building Bricks

Clicks your words together, one brick at a time.

- slug: `building-bricks`, component: `BuildingBricks`, accent: `#d63a2c`
- `bricks` (string[], up to 6, 12 characters): Bricks
- `base` (string, 32 characters): Line on the baseplate
- good for: A features section where each part of the product is a brick; The hero of an API, a component library or a design system; A no-code builder, or anything sold as build it your way; A page that shows what a stack or a plan is made of

```tsx
<BuildingBricks
  bricks={["Auth","Payments","Email","Search"]}
  base="Build it your way"
/>
```

## Microphone

The light comes on, somebody speaks, and the words appear.

- slug: `microphone`, component: `Microphone`, accent: `#e5352b`
- `line` (string, 52 characters): What is said
- `show` (string, 24 characters): Show or name
- `sign` (string, 12 characters): Words on the light
- `brand` (string, 12 characters): Name on the microphone
- good for: The hero of a podcast, with the line that sells the show; A voice AI, dictation or transcription product; An interview or customer story, in their own words; A page for a live event, webinar or audio course

```tsx
<Microphone
  line="Good ideas start with a good conversation."
  show="The Morning Talk"
  sign="On air"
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

## Scoreboard

The clock runs out, your number pulls ahead, the horn goes.

- slug: `scoreboard`, component: `Scoreboard`, accent: `#ff4a35`
- `title` (string, 26 characters): Title
- `first` ({ label, value }, 14 / 6 characters): Left side
- `second` ({ label, value }, 14 / 6 characters): Right side
- `result` (string, 30 characters): Result
- good for: A comparison section: you against the alternative, or before against after; One big number that means more with another beside it; Results of a competition, a hackathon or a vote; A live stats or leaderboard page

```tsx
<Scoreboard
  title="Head to head"
  first={{"label":"Acme","value":"98"}}
  second={{"label":"Others","value":"86"}}
  result="Acme wins"
/>
```

## Card Stack

Three metal cards in a stand, each taking its turn at the front.

- slug: `card-stack`, component: `CardStack`, accent: `#d9482f`
- `cards` ({ label, value }[], up to 3, 14 / 14 characters): Cards
- `holder` (string, 22 characters): Name on the cards
- `brand` (string, 14 characters): Brand
- good for: A pricing section with up to three plans; A membership, rewards or loyalty page; A wallet, card or payments product; A gift card or pass for a shop, club or studio

```tsx
<CardStack
  cards={[{"label":"Starter","value":"$9 a month"},{"label":"Team","value":"$29 a month"},{"label":"Studio","value":"$79 a month"}]}
  holder="Alex Morgan"
  brand="Acme"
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

## Headset

A call comes in, the boom swings down, and it is answered.

- slug: `headset`, component: `Headset`, accent: `#22c07a`
- `caller` (string, 32 characters): What the caller says
- `answer` (string, 48 characters): The answer
- `status` (string, 18 characters): Result
- `brand` (string, 10 characters): Name on the ear cup
- good for: The hero of a support or helpdesk product; An AI voice agent, with a real question and a real answer; A sales calling or call centre feature; A contact page that promises somebody picks up

```tsx
<Headset
  caller="Where is my order?"
  answer="It ships today and lands on Friday."
  status="Solved"
  brand="Acme"
/>
```

## Robot Arm

Picks up your words one at a time and sets them in a row.

- slug: `robot-arm`, component: `RobotArm`, accent: `#2f6fde`
- `words` (string[], up to 3, 10 characters): Blocks
- `brand` (string, 12 characters): Name on the arm
- `task` (string, 26 characters): Label on the base
- good for: A how it works section told in three steps; The hero of an automation, workflow or AI agent product; An integrations page that shows the work being done for you; A short promise set down one word at a time

```tsx
<RobotArm
  words={["Plan","Build","Ship"]}
  brand="Acme"
  task="Launch day"
/>
```

## Coin Counter

Coins roll out of the hopper, fill the tubes and add up to your total.

- slug: `coin-counter`, component: `CoinCounter`, accent: `#1f7a55`
- `total` (string, 12 characters): Total
- `line` (string, 24 characters): Line under it
- `tubes` (string[], up to 4, 10 characters): Tubes
- `brand` (string, 14 characters): Brand
- good for: A savings or cashback page showing what customers have kept; A payouts, revenue or yield section with one big number; A budgeting product that splits money into named pots; A rewards or donations page with a running total

```tsx
<CoinCounter
  total="$12,480"
  line="Saved this year"
  tubes={["Home","Travel","Savings"]}
  brand="Acme"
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

## Game Console

Swaps in one cartridge after another, and the console says it is ready.

- slug: `game-console`, component: `GameConsole`, accent: `#d8402f`
- `names` (string[], up to 3, 14 characters): Cartridges
- `line` (string, 12 characters): Display, after the name
- `brand` (string, 14 characters): Brand
- good for: A page for your extensions, plugins or add-ons; A template or app gallery; Showing that people only switch on the features they need; A launch post for a game, or for something modular

```tsx
<GameConsole
  names={["Calendar","Payments","Search"]}
  line="ready"
  brand="Acme"
/>
```

## Vending Machine

Key in a code and your pick drops into the tray.

- slug: `vending-machine`, component: `VendingMachine`, accent: `#d4502a`
- `brand` (string, 22 characters): Sign
- `items` ({ label, value }[], up to 6, 10 / 7 characters): Products
- `chosen` (string, 10 characters): Bought product
- good for: A pricing section where every plan sits on a shelf; A shop or product range, with one item picked out; A feature or template library people help themselves to; Anything self-serve: choose it, get it, no waiting

```tsx
<VendingMachine
  brand="Pick your plan"
  items={[{"label":"Free","value":"$0"},{"label":"Basic","value":"$9"},{"label":"Plus","value":"$19"},{"label":"Pro","value":"$29"},{"label":"Team","value":"$49"},{"label":"Studio","value":"$79"}]}
  chosen="Pro"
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

## Control Panel

Throws your switches one by one until everything is on.

- slug: `control-panel`, component: `ControlPanel`, accent: `#d8402f`
- `switches` (string[], up to 4, 10 characters): Switches
- `after` (string, 20 characters): Readout, all on
- `before` (string, 20 characters): Readout, before
- `title` (string, 18 characters): Readout, top line
- `master` (string, 7 characters): Big button
- `brand` (string, 14 characters): Brand
- good for: Feature flags, rollouts and release controls; A settings, preferences or permissions section; Showing what comes switched on from day one; Any page whose point is that the customer is in control

```tsx
<ControlPanel
  switches={["Search","Alerts","Backups","Sharing"]}
  after="You're in control"
  before="Switching on"
  title="Settings"
  master="Reset"
  brand="Acme"
/>
```

## Whiteboard

Sticky notes peel off, cross the board and get ticked off.

- slug: `whiteboard`, component: `Whiteboard`, accent: `#ff9d8a`
- `title` (string, 24 characters): Title
- `columns` (string[], up to 3, 12 characters): Columns
- `notes` (string[], up to 5, 16 characters): Notes, furthest along first
- good for: A roadmap or what's next section; A project management or planning product; A how we work page for a studio or freelancer; A team or collaboration feature

```tsx
<Whiteboard
  title="Roadmap"
  columns={["To do","Doing","Done"]}
  notes={["Plan","Design","Build","Launch"]}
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

## Satellite Dish

Finds its signal, then prints what arrived.

- slug: `satellite-dish`, component: `SatelliteDish`, accent: `#e8582c`
- `messages` (string[], up to 4, 24 characters): Messages
- `status` (string, 20 characters): When they are in
- `name` (string, 18 characters): Name on the cabin
- good for: A webhooks or events page that shows what your product sends; The hero of a realtime, notifications or messaging product; An API or integrations section with your own event names; A status or uptime page that says everything got through

```tsx
<SatelliteDish
  messages={["payment.received","order.shipped","invoice.paid"]}
  status="All delivered"
  name="Acme"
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

## Lanyard Badge

A badge drops onto its hook, swings, and turns to a new role.

- slug: `lanyard-badge`, component: `LanyardBadge`, accent: `#2f5fd0`
- `brand` (string, 18 characters): Brand
- `name` (string, 20 characters): Name
- `role` (string, 18 characters): First role
- `nextRole` (string, 18 characters): New role
- `code` (string, 14 characters): Badge number
- `tag` (string, 12 characters): Key tag
- good for: A sign in, single sign-on or user accounts section; Roles and permissions, showing somebody move from one to the next; API keys and access tokens on a developer page; An event, conference or team onboarding page

```tsx
<LanyardBadge
  brand="Acme"
  name="Robin Hale"
  role="Member"
  nextRole="Admin"
  code="AC 4096 18"
  tag="API key"
/>
```

## Thermostat

The ring turns, and the number climbs to yours.

- slug: `thermostat`, component: `Thermostat`, accent: `#ff7a2f`
- `value` (string, 7 characters): Value
- `unit` (string, 4 characters): Unit
- `max` (string, 7 characters): Top of the scale
- `label` (string, 18 characters): Label
- `status` (string, 24 characters): Status line
- `brand` (string, 18 characters): Brand
- good for: A usage limit, a quota or a spending cap people set themselves; A settings or controls section, where one dial does the job; A performance or efficiency number worth turning up; A goal, and how far along you are

```tsx
<Thermostat
  value="72"
  unit="%"
  max="100"
  label="Performance"
  status="Running smoothly"
  brand="Acme"
/>
```

## Container Crane

Lifts the last container across and sets it on the stack.

- slug: `container-crane`, component: `ContainerCrane`, accent: `#d9582b`
- `words` (string[], up to 4, 12 characters): Containers
- `busy` (string, 24 characters): Board, working
- `done` (string, 24 characters): Board, done
- `brand` (string, 14 characters): Name on the beam
- `dock` (string, 26 characters): Name on the quay
- good for: The hero of a hosting, cloud or deployment product; A migration page that shows everything moved across safely; A shipping, freight or import and export service; The parts of a stack or a plan, with the newest one landing last

```tsx
<ContainerCrane
  words={["Web","API","Workers","Database"]}
  busy="Deploying"
  done="Live in 12 regions"
  brand="Acme"
  dock="Production"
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

## Passport

Stamps your word across a member's page.

- slug: `passport`, component: `Passport`, accent: `#2f56c9`
- `name` (string, 26 characters): Name
- `role` (string, 28 characters): Role
- `stamp` (string, 14 characters): Stamp
- `date` (string, 16 characters): Date
- `brand` (string, 18 characters): Brand
- `fields` (string[], up to 3, 18 characters): Captions
- good for: The moment an account, an application or a payment is approved; An identity check or verification step; Sign up and onboarding, with the new member's name on the page; A membership, a club or an early access list; Any product with reviews and approvals

```tsx
<Passport
  name="Robin Hale"
  role="Founding member"
  stamp="Approved"
  date="12 Oct 2026"
  brand="Acme"
  fields={["Name","Role","Issued"]}
/>
```

## Database Drums

Opens up, takes in a new disc and counts it as saved.

- slug: `database-drums`, component: `DatabaseDrums`, accent: `#22b573`
- `drums` (string[], up to 3, 18 characters): Drums
- `count` (string, 16 characters): Screen
- `status` (string, 16 characters): Status
- `brand` (string, 14 characters): Lid
- good for: A database, storage or data warehouse product, with your own table names; Backups and sync: show that everything is saved; The memory or knowledge behind an app or an assistant; An import, migration or integrations section

```tsx
<DatabaseDrums
  drums={["Customers","Orders","Products"]}
  count="1.2M rows"
  status="Backed up"
  brand="Acme"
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

## Desk Phone

Rings, lifts its handset, and types your code in key by key.

- slug: `desk-phone`, component: `DeskPhone`, accent: `#ffb020`
- `line` (string, 18 characters): Display line
- `code` (string, 14 characters): Code or number
- `result` (string, 18 characters): Result line
- `brand` (string, 14 characters): Name on the phone
- `label` (string, 18 characters): Paper label
- `note` (string, 24 characters): Under the label
- good for: Phone verification, one-time codes and sign-in by text; A contact or talk-to-sales section with your real number on it; Bookings and appointments taken by phone; A calling, messaging or front desk product

```tsx
<DeskPhone
  line="Your code"
  code="482 913"
  result="Verified"
  brand="Acme"
  label="Front desk"
  note="Extension 204"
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

## Filing Cabinet

A drawer rolls out and the right folder comes up.

- slug: `filing-cabinet`, component: `FilingCabinet`, accent: `#2f74c0`
- `title` (string, 28 characters): Found document
- `line` (string, 28 characters): Small line
- `tabs` (string[], up to 4, 14 characters): Folder tabs, the last is found
- `drawers` (string[], up to 3, 16 characters): Drawers
- good for: A product that stores or searches files; A knowledge base or help centre; A records, contracts or paperwork section; An archive or resources page

```tsx
<FilingCabinet
  title="Annual report"
  line="Found in seconds"
  tabs={["Contracts","Invoices","Projects","Reports"]}
  drawers={["Documents","Archive"]}
/>
```

## Oscilloscope

Finds the signal in the noise, and puts a number on it.

- slug: `oscilloscope`, component: `Oscilloscope`, accent: `#5ee6a0`
- `title` (string, 28 characters): Screen title
- `reading` ({ label, value }, 18 / 9 characters): Reading
- `channels` (string[], up to 2, 8 characters): Inputs
- `brand` (string, 12 characters): Name on the case
- good for: A monitoring, logging or observability product; An analytics page, with the one number that matters; A performance section, before and after the noise is gone; Any claim about live data, signals or insight

```tsx
<Oscilloscope
  title="Live traffic"
  reading={{"label":"Peak today","value":"2,480"}}
  channels={["Web","App"]}
  brand="Acme"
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

## Mail Sorter

Letters glide in one by one, each to the hole it belongs in.

- slug: `mail-sorter`, component: `MailSorter`, accent: `#2b63c6`
- `labels` (string[], up to 6, 12 characters): Labels
- `title` (string, 18 characters): Card
- `line` (string, 32 characters): Small line
- `name` (string, 14 characters): Name on the side
- good for: A shared inbox or support product; Routing rules, filters and automations; Email delivery, segments and lists; A how it works section where things end up in the right place

```tsx
<MailSorter
  labels={["Inbox","Support","News","Billing","Orders","Later"]}
  title="Delivered"
  line="Straight to the right place"
  name="Acme"
/>
```

## Bookshelf

Pulls one book off the shelf and shows its cover.

- slug: `bookshelf`, component: `Bookshelf`, accent: `#c4552f`
- `title` (string, 24 characters): Book that comes out
- `line` (string, 40 characters): Line on its cover
- `brand` (string, 18 characters): Author or brand
- `books` (string[], up to 6, 18 characters): Other spines
- good for: Documentation, a handbook or a help center; A course, an academy or a set of lessons; A free guide or ebook people can download; A blog, a library or a resources page; An author's or a publisher's list

```tsx
<Bookshelf
  title="Getting started"
  line="A short guide to your first week"
  brand="Acme"
  books={["Basics","How it works","Guides","Templates","Stories","Answers"]}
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

## Turnstile

Lets the right card through and stops the wrong one.

- slug: `turnstile`, component: `Turnstile`, accent: `#2f6fde`
- `allow` (string, 18 characters): Let in
- `refuse` (string, 18 characters): Turned away
- `waiting` (string, 18 characters): Waiting
- `card` (string, 12 characters): Card that gets in
- `otherCard` (string, 12 characters): Card that does not
- `brand` (string, 14 characters): Brand
- good for: Bot protection, fraud checks or rate limits, shown as something everybody knows; A membership, club or subscribers-only page; Sign in, roles and permissions in a product tour; Visitor passes and access control for a building or an event

```tsx
<Turnstile
  allow="Welcome"
  refuse="Members only"
  waiting="Tap your card"
  card="Member"
  otherCard="Guest"
  brand="Acme"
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

## Desk Bell

Somebody rings, and your answer comes up.

- slug: `desk-bell`, component: `DeskBell`, accent: `#1f6b52`
- `sign` (string, 20 characters): Sign
- `reply` (string, 22 characters): Reply
- `note` (string, 26 characters): Small line
- `brand` (string, 16 characters): Name on the plate
- good for: A support section that promises how fast you answer; A contact or front desk page; A booking or appointment product; An alerts or notifications feature

```tsx
<DeskBell
  sign="Ring for help"
  reply="Here in 2 minutes"
  note="Front desk"
  brand="Acme"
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

## Ticket Machine

Press the button and it prints your ticket.

- slug: `ticket-machine`, component: `TicketMachine`, accent: `#f2b01e`
- `event` (string, 28 characters): Event
- `date` (string, 20 characters): Date
- `place` (string, 20 characters): Place
- `number` (string, 7 characters): Number
- `brand` (string, 14 characters): Brand
- good for: An event, conference or webinar page, with the date and the place; A waitlist or early access sign up that hands out a place in line; A booking or appointment confirmation; A raffle, giveaway or prize draw

```tsx
<TicketMachine
  event="Opening night"
  date="Fri 14 Nov, 7 pm"
  place="Main hall"
  number="A042"
  brand="Acme"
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
