# Nukkad Passport (clickable prototype)

Team KROiD, Build 2036. Design prototype for a shop assistant: a shopkeeper sends a shelf photo and a Hindi voice note, the shop goes live in nearby search, and shared sales records become a one-page record a lender could review.

The four screens are a browser-only prototype with sample data and local interactions. There is no backend, AI model, or lender connection.

- `index.html` onboard by chat
- `shop.html` shop page
- `search.html` shopper search
- `passport.html` shop passport (sample readiness card, not a loan or an offer)

## Try the interactive demo

Open `index.html` and follow the flow:

1. Choose a shelf photo, run the clearly labeled sample scan, then edit the suggested names, prices, or stock.
2. Confirm the listing. The edited catalog carries through to the shop page and shopper search.
3. Search in Hindi or English. Filter to in-stock offers, sort by price or distance, and open a shop.
4. Open Shop Passport and switch sample sharing consent on or off.
5. Use **Reset demo** to restore the original sample data before another walkthrough.

The sample voice update changes the dupatta stock. Voice search uses a rotating set of sample queries; the play button uses browser speech synthesis. The photo scan is simulated and does not analyze the uploaded image. All state stays in this browser. There is no server, AI extraction, real microphone recording, live lender connection, or loan offer.

## 60-second walkthrough

“A shopkeeper can start with the shelf they already have. They choose a photo, review the suggested catalog, correct a price or quantity, and confirm. That same catalog appears on a public shop page and in nearby search, where shoppers can compare price and distance in either language. The shopkeeper can choose whether to share a separate sales record through Shop Passport. This prototype demonstrates the flow with sample data; a pilot would validate extraction accuracy, shopkeeper trust, and search usefulness before connecting real services.”
