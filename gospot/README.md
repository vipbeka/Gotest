# GoSpot prototype

A clickable demo of the GoSpot app: customers and employees in one Expo app, in Arabic, with local
sample data only. There is no backend and it makes no network calls.

## Run it

```sh
npm install
npx expo start
```

Scan the code with Expo Go. The project is on Expo SDK 59, and the Expo Go in the stores opens one SDK at
a time, so it has to be the one for SDK 59.

## Show both sides on one phone

A small button at the top of every screen, بدّل للموظف or بدّل للعميل, plays the other side of the same order
without signing out. It is there while developing only. Hold it down to put the demo back to its first minute.

1. Sign in as a customer with any number, then اطلب الاستلام, say what is wrong and تعالوا خذوها.
2. Switch. The order waits in the queue: خذ الطلب, تحركت للعميل, وصلت للعميل, and photograph the six sides.
3. Switch, open the order and رمز الاستلام shows the code. Switch back and type it.
4. وصلت الورشة, ابدأ الفحص, add what was found and أرسل السعر للعميل.
5. Switch. شف السعر is the one decision: أصلحوها or لا، رجعوها.
6. Switch, finish the job, and return the car with photos and رمز التسليم as before. Then اقفل الطلب.

## Check it

```sh
npm run typecheck
npm run lint
npm test
```

## Where things are

| Path | What it holds |
| --- | --- |
| `app/_layout.tsx` | Fonts, splash and the role gate. It is the only place that decides who can open what. |
| `app/index.tsx` | The opening animation and the customer or employee choice. |
| `app/auth/` | The two sign-in screens. They accept anything. |
| `app/customer/`, `app/employee/` | One folder per role. A screen added here is closed to the other role automatically. |
| `src/theme.ts` | Colours, type and spacing from the brand book, with page numbers. |
| `src/components/brand/` | The logo, icons and car, copied unchanged from the brand kit. |
| `src/store/session.ts` | Who is signed in. Saved on the phone. |
| `src/store/orders.ts` | Every order, and the one table that decides how an order may move. Saved on the phone. |
| `src/data/seed.ts` | The sample customers, employees, cars and orders. |
| `src/status.ts` | What each role reads at every status, and which employee screen an order belongs on. |
| `src/components/DemoSwitch.tsx` | The button that switches roles during a demo. |
| `src/trip.ts` | The clock behind the moving car and its ETA. A shown minute takes ten real seconds. |

## Things to know

- Nothing is sent anywhere. The short wait on a button, where it turns into a road, stands in for a server.
- The camera is drawn too. It stands in for the phone's own, so the demo needs no permission and no car in
  the room. The rules behind it are real: the store refuses a pickup or a delivery without a photo of all
  six sides and the customer's code.
- The maps are drawn, not real. Real map tiles come over the network, and this demo makes no network calls.
  Tracking runs on the logo itself, as page 20 of the brand book shows: the workshop is at the tip of the
  G and the customer is its dot.
- Right to left comes from `forcesRTL` in `app.json`. Expo Go applies that setting each time it opens the
  project, over anything `I18nManager` saved, so removing it turns the whole layout around.
- Colours follow the ground they sit on. Put content inside `<Ground name="…">` and text, icons and the
  logo pick the pairs the brand book allows.
