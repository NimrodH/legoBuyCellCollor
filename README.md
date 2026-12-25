**Run the app:** [Production version](https://nimrodh.github.io/legoBuyCellCollor/) (`master` branch)

# legoBuyCellCollor

A VR (WebXR) experiment built with Babylon.js, in which pairs of participants assemble LEGO-like models and can buy or sell the automatic color selection ability between the two parts.

## Language

Add `lang` to the address to choose the language: `/?lang=English`, `/?lang=Hebrew` or `/?lang=German`. The default is Hebrew.
All the texts and their translations are in `phrases.js`.

## Connection between the two users

The two headsets never talk to each other directly. Each one keeps a WebSocket connection to AWS, and the server matches the two users through their records in the database.

```
Headset A (even ID, seller) ──WebSocket──┐
                                         ├─ API Gateway "lego_Couples" ─ Lambdas ─ DynamoDB "lego_couples"
Headset B (odd ID, buyer) ───WebSocket───┘
```

### Who is paired with whom

The client works this out from the participant ID alone (`Session` in `students.js`):

| ID | Role | Starts with automatic color | Partner |
|---|---|---|---|
| Even (e.g. 830) | Seller | Yes (`startAutoColor` = `YES`) | ID + 1 |
| Odd (e.g. 831) | Buyer | No (`startAutoColor` = `NO`) | ID - 1 |

With an experiment ID, both IDs get it as a prefix: `11_830` is paired with `11_831`.

### Registering

1. The page opens the WebSocket when it loads (`connectSocket()` in `index.html`). AWS gives each connection a `connectionId`, the address for sending messages to that headset.
2. After the training, the client sends `initUser`. The server saves a record with the `connectionId`, `myPairId` and `pairName`. The key of the table is `ID` + `startAutoColor`.

The users don't have to start together, and neither is told whether the other is connected. They build part 1 independently.

### The deal

After part 1, each user enters a number of minutes and the client sends `offerSeconds` (the value is in minutes, despite the name). The Lambda `lego_send_message` then:

1. Saves the offer in the user's own record.
2. Reads the partner's record.
3. If the partner has no offer yet, stops. The first user keeps seeing the waiting message.
4. If the partner has an offer, makes a deal when the seller's minutes are not more than the buyer's. It saves `dealDone` in both records and sends `continue` to both headsets.

So the second offer releases both users. On `continue`, `showStartPart2()` in `messages.js` shows the result. If there is a deal, automatic color moves from the seller to the buyer, and the minutes are the lower of the two offers.

### Keeping the connection alive

- **Ping:** the client sends one every 5 minutes, because AWS closes a connection after 10 idle minutes. AWS also closes every connection after 2 hours, even with pings.
- **Reconnect:** if the connection drops, a red button appears. Press it twice: the first press opens a new connection, and the second saves the new `connectionId` in the user's record. Without the second press, the server keeps sending to the old address.

### Known limitations

- **A user is disconnected when the result is sent.** If it is the second user to answer, neither gets the result; if it is the first, only the second user gets it. To recover, the disconnected user presses Reconnect twice and then Continue again, which sends the offer again and the result to both.
- **The partner never answers.** There is no time limit: the user waits until the experimenter steps in.

## Recording a model

The steps for recording or changing a model (for researchers) are in [record_model.MD](record_model.MD). All the LEGO programs share the recorded models.
