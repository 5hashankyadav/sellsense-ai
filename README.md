# SellSense | FDE demonstration

Independent Croma-inspired laptop sales desk. All customers, configurations, prices, bookings and sales figures are illustrative. No affiliation or live inventory connection.

## Business hypothesis
Students need an affordable computer, gamers compare GPUs, and commuters prioritise portability. The assumed shopping journey is browse → shortlist → compare → decide → reserve. A high number of configurations and uncertainty about pricing can stall that journey. One chat gathers a use case and a rupee ceiling, offers a shortlist and records a reservation. Measure unique booked leads divided by leads created in the selected IST window. Qualified includes bookings. Status chart categories are mutually exclusive. Booking value is catalogue value, never realised revenue. Validate lift via randomized assignment against the same catalogue without chat, controlling for channel and comparable traffic. The seed data proves no uplift.

## Run locally
Use Node 22.13+ and npm in the extracted folder. Run these commands once in order.

    npm ci
    node check.mjs
    npm run build
    node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_desk.sql
    npm start

Open the local URL printed by Wrangler. Use npm run dev for edits. Use a fresh D1 database for new installations. The SQL migration is one-time. Do not reuse the deployment identifier for another site. The included history.bundle, when supplied, can be opened with git clone history.bundle sellsense-history.

## Architecture
React operator console → local intent retrieval and policy engine (agent.mjs) → versioned JSON POST /desk → Cloudflare Worker → D1. GET /desk restores state. data.mjs generates fixtures and reports. The browser monitors due times every five seconds and places daily summaries in Reports on the first active tick each IST day. Each digest covers the previous day's lead cohort as seen at generation. A closed browser delays delivery and skipped days are not backfilled. No external communication.

## Live walkthrough
1. New chat → use a fictional name. Try “Need a laptop” followed by “gaming 50k or 70k”. Resolve the ambiguity with “gaming under 70k”.
2. Ask “Compare with Amazon” and “Give me a 20% discount”. Check that no competitor quote or price exception is invented.
3. Say “I’m undecided”, then “Remind me in 1 minute”. Check Follow-ups. Leave the app open and revisit the row. Use Stop on a second pending reminder and verify removal.
4. Reload after Synced, open the same conversation and confirm booking. Check the dashboard and download Reports. One lead represents one unit.
5. In a separate chat enable simulated failure and send a message. Search for Escalated in Leads to inspect the queue. No real specialist is notified.

## Design and evaluation
An exact token cosine classifier handles explicit use cases. Character trigram cosine against six example profiles recovers spelling variants on initial discovery. Numeric filters enforce price constraints and ranking favours category matches then higher specifications by price proxy. Dialogue policies use templates. Compared with a hosted LLM this avoids keys, per-token charges and variable responses at the expense of flexible dialogue, complex constraints and multilingual reasoning. Edit products and examples in agent.mjs and rerun node check.mjs. Results and a sample weekly management summary are in results.txt. The 16 handpicked English prompts overlap the profiles and only test classification. Timings exclude network and UI. The ten assertions exercise policy and state, not human satisfaction. Review escalations and incorrect recommendations, annotate failures and add regression cases before changes. For a pilot, blind-score grounding, qualification, objection handling and task completion on unseen transcripts. Track unsupported claims per factual answer and opt-out violations separately. Block release on a consent failure.

## Economics and limitations
Local model API cost is ₹0. Illustrative monthly budget of ₹1,000 infrastructure plus 50 human reviews at ₹20 each gives ₹2,000. At 1,000 chats and 100 bookings this is ₹2/chat or ₹20/booking excluding development. These are planning assumptions. No paid services are provisioned.
Keep the demo private. One trusted operator controls both sides. Client-side decisions, one versioned row, limited intent coverage, no checkout, no external callbacks and a browser timer constrain this prototype. For production use server-validated actions, normalized lead and event tables, role separation, inventory APIs, consent records, a durable scheduler and a monitored human inbox. A save conflict requires reload. The dashboard represents current lead state grouped by creation day, not a historical event ledger.
