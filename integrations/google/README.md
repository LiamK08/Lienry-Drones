# Where enquiries and demo bookings arrive

The website sends every enquiry and booking to one address. This folder holds a small Google script that receives
them. It uses your own Google account, costs nothing more, and does five things:

- saves each one as a row in a Google Sheet
- emails you, and anyone else you list
- puts each demo in your Google Calendar, with a Meet link for a video call
- emails the visitor a confirmation
- tells the website when you are busy, so those times are not offered

## Set it up once (about ten minutes)

Sign in to Google as founders@lienrydrones.com first. If that address has no sign-in of its own, use the business
account you read every day: founders@lienrydrones.com still gets a copy of every alert, and replies go there.

1. Go to sheets.new. Name the sheet Lienry enquiries.
2. Choose Extensions, then Apps Script. Delete what is there, paste in the whole of `Code.gs`, and save.
3. Every alert also goes to founders@lienrydrones.com. To tell someone else too, add their email address to
   `alsoTell` near the top, and save.
4. On the left, beside Services, press the plus. Choose Google Calendar API and press Add.
5. At the top, choose `setup` and press Run. Google asks for permission. Allow it.
6. Press Deploy, then New deployment. Choose the type Web app. Set Execute as to Me, and Who has access to Anyone.
   Press Deploy and copy the web app address. It ends in `/exec`.
7. In Vercel, open the project, then Settings, then Environment Variables. Add `ENQUIRY_WEBHOOK_URL` with that
   address as its value, and save it as sensitive. Then redeploy.

The address is private. Anyone who has it can add rows to your sheet, so keep it in Vercel and nowhere else.

## Check that it works

1. In Apps Script, run `sendTest`. A row appears in the sheet and an email arrives.
2. On the website, book a demo with your own email address. It should appear in your calendar.

## Good to know

- Going away? Add an event marked Busy, or an Out of office event, and the website stops offering those times.
  An all-day event counts only if it is set to Busy.
- The times the website offers are in `src/content/home.ts` (`booking.times`).
- After you change the script, choose Deploy, Manage deployments, the pencil, New version, Deploy. The address
  stays the same.
