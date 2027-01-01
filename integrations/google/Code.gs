/**
 * Lienry Drones: where the website's enquiries and demo bookings arrive.
 *
 * The website sends each one here. This script saves it in this spreadsheet, emails you, and for a demo puts the
 * call in your Google Calendar (with a Meet link for a video call) and invites the visitor. It also tells the
 * website which times your calendar is busy, so nobody can book over something else.
 *
 * Setting it up takes about ten minutes: see README.md beside this file.
 */

const SETTINGS = {
  // The company's address. Visitors who reply to our emails reach it.
  company: 'founders@lienrydrones.com',
  // Everyone here gets each alert as well as you, and is added to each demo. List as many as you like.
  alsoTell: ['founders@lienrydrones.com'],
  // How long a demo is, in minutes. The website says 20.
  minutes: 20,
  // Minutes kept free before and after each demo.
  gap: 10,
  // How far ahead the website offers times, in days, with a week to spare.
  daysAhead: 35,
  // The most emails sent to visitors in one day. Enquiries past it are still saved.
  mostReplies: 100,
  // The most demos one email address may have waiting.
  mostEach: 2,
  zone: 'Australia/Sydney',
  sheet: 'Enquiries',
};

const COLUMNS = ['Received', 'Status', 'Kind', 'Name', 'Email', 'Phone', 'Who', 'Property', 'How many', 'Suburb', 'Demo time (Sydney)', 'Call by', 'Message', 'Wants updates', 'Organisation', 'Sent from', 'Notes'];
const STATUSES = ['New', 'Demo booked', 'Replied', 'Clean booked', 'Done', 'Not a fit'];
const WHO = { homeowner: 'Homeowner', landlord: 'Landlord', commercial: 'Apartment block or strata', investor: 'Investor' };

/** Run this once, by hand. It makes the sheet and asks Google for the permissions the script needs. */
function setup() {
  const book = SpreadsheetApp.getActive();
  book.setSpreadsheetTimeZone(SETTINGS.zone);
  PropertiesService.getScriptProperties().setProperty('book', book.getId());
  const sheet = sheet_();
  busy_(new Date(), new Date(Date.now() + 86400000));
  MailApp.getRemainingDailyQuota();
  book.toast(typeof Calendar === 'undefined' ? 'Nearly there. Add the Google Calendar API under Services, then run setup again.' : 'Ready. Now deploy it as a web app.', 'Lienry', 20);
  return sheet.getName();
}

/** Run this by hand to see a test enquiry arrive: a row in the sheet and an email to you. */
function sendTest() {
  const me = Session.getEffectiveUser().getEmail();
  const answer = take_({ type: 'homeowner', name: 'Test Visitor', email: me, propertyType: 'House', location: 'Sydney', message: 'This is a test. You can delete this row.', source: 'test' });
  if (!answer.ok) throw new Error('The test did not arrive.');
}

/** The website asks which times are taken. It hears only when you are busy, never what with. */
function doGet() {
  try {
    const from = new Date();
    return json_({ ok: true, busy: busy_(from, new Date(from.getTime() + SETTINGS.daysAhead * 86400000)) });
  } catch (err) {
    console.error(err);
    return json_({ ok: false });
  }
}

/** The website sends an enquiry or a booking. */
function doPost(e) {
  try {
    return json_(take_(JSON.parse(e.postData.contents)));
  } catch (err) {
    console.error(err);
    return json_({ ok: false });
  }
}

function take_(d) {
  // One at a time, so two people can never take the same time.
  const lock = LockService.getScriptLock();
  lock.waitLock(8000);
  let row, call = null;
  const notes = [];
  try {
    const start = d.preferredStart ? new Date(d.preferredStart) : null;
    if (start) {
      if (isNaN(start) || start < new Date()) return { ok: false, taken: true };
      const end = new Date(start.getTime() + SETTINGS.minutes * 60000);
      call = { start: start, end: end, when: Utilities.formatDate(start, SETTINGS.zone, 'EEEE d MMMM, h:mm a').replace('AM', 'am').replace('PM', 'pm') + ' Sydney time' };
      let busy = [], waiting = 0;
      try {
        busy = busy_(new Date(start.getTime() - SETTINGS.gap * 60000), new Date(end.getTime() + SETTINGS.gap * 60000));
        waiting = waiting_(d.email);
      } catch (err) {
        // The calendar cannot be read just now: the demo is kept as a request, to confirm by hand.
        console.error(err);
        call.failed = true;
        notes.push('The calendar could not be read. Confirm this time by hand.');
      }
      if (busy.length) return { ok: false, taken: true };
      if (waiting >= SETTINGS.mostEach) return { ok: false, full: true };
    }
    // Saved first: whatever happens after this, the enquiry is not lost.
    row = save_(d, call);
    if (call && !call.failed) {
      try {
        Object.assign(call, book_(d, call));
      } catch (err) {
        console.error(err);
        notes.push('Not in the calendar. Add it by hand.');
        call.failed = true;
      }
    }
  } finally {
    lock.releaseLock();
  }

  const booked = !!call && !call.failed;
  try {
    alert_(d, call, booked);
  } catch (err) {
    console.error(err);
    notes.push('The alert email did not send.');
  }
  try {
    if (d.source !== 'test' && mayReply_()) reply_(d, call, booked);
  } catch (err) {
    console.error(err);
    notes.push('The visitor was not emailed.');
  }
  const sheet = sheet_();
  if (booked) sheet.getRange(row, 2).setValue('Demo booked');
  if (notes.length) sheet.getRange(row, COLUMNS.length).setValue(notes.join(' '));
  return { ok: true, booked: booked };
}

/** Your busy times between two moments, as pairs of instants. */
function busy_(from, to) {
  if (typeof Calendar !== 'undefined') {
    const id = CalendarApp.getDefaultCalendar().getId();
    const found = Calendar.Freebusy.query({ timeMin: from.toISOString(), timeMax: to.toISOString(), items: [{ id: id }] }).calendars[id];
    if (found.errors) throw new Error('The calendar could not be read.');
    return found.busy.map((b) => [new Date(b.start).toISOString(), new Date(b.end).toISOString()]);
  }
  return CalendarApp.getDefaultCalendar().getEvents(from, to).filter((ev) => !ev.isAllDayEvent()).map((ev) => [ev.getStartTime().toISOString(), ev.getEndTime().toISOString()]);
}

/** Puts the demo in the calendar and invites the visitor, with a Meet link for a video call. */
function book_(d, call) {
  const video = d.callBy !== 'phone';
  const title = 'Lienry Drones demo';
  const words = [
    'A ' + SETTINGS.minutes + ' minute demo with Lienry Drones.',
    video ? 'We meet on the video link in this invitation.' : 'We call you on ' + phone_(d.phone) + '.',
    'To change the time, reply to our email.',
  ].join('\n');
  const guests = [d.email].concat(others_());
  if (typeof Calendar === 'undefined') {
    CalendarApp.getDefaultCalendar().createEvent(title, call.start, call.end, { description: words, guests: guests.join(','), sendInvites: true });
    return { link: '' };
  }
  const event = {
    summary: title,
    description: words,
    start: { dateTime: call.start.toISOString(), timeZone: SETTINGS.zone },
    end: { dateTime: call.end.toISOString(), timeZone: SETTINGS.zone },
    attendees: guests.map((email) => ({ email: email })),
    guestsCanInviteOthers: true,
    guestsCanModify: false,
    reminders: { useDefault: false, overrides: [{ method: 'popup', minutes: 15 }, { method: 'email', minutes: 24 * 60 }] },
    extendedProperties: { private: { lienry: 'demo', visitor: String(d.email).toLowerCase() } },
  };
  if (video) event.conferenceData = { createRequest: { requestId: Utilities.getUuid(), conferenceSolutionKey: { type: 'hangoutsMeet' } } };
  const made = Calendar.Events.insert(event, 'primary', { conferenceDataVersion: 1, sendUpdates: 'all' });
  return { link: made.hangoutLink || '' };
}

/** How many demos this address already has waiting. */
function waiting_(email) {
  if (typeof Calendar === 'undefined') return 0;
  const found = Calendar.Events.list('primary', { timeMin: new Date().toISOString(), singleEvents: true, maxResults: 20, privateExtendedProperty: 'visitor=' + String(email).toLowerCase() });
  return (found.items || []).length;
}

/** Adds the enquiry under the ones before it and gives back its row. */
function save_(d, call) {
  const sheet = sheet_();
  const kind = call ? 'Demo' : fitCheck_(d) ? 'Fit check' : d.source === 'test' ? 'Test' : 'Enquiry';
  const values = [new Date(), 'New', kind, d.name, d.email, phone_(d.phone), WHO[d.type] || d.type, d.propertyType, d.propertyCount, d.location, call ? call.when : '', d.callBy === 'phone' ? 'Phone' : call ? 'Video' : '', d.message, d.updates ? 'Yes' : '', d.organisation, d.source, ''];
  const row = sheet.getLastRow() + 1;
  sheet.getRange(row, 1, 1, values.length).setValues([values.map((v) => (v instanceof Date ? v : cell_(v)))]);
  return row;
}

/** The sheet, made ready the first time. */
function sheet_() {
  const id = PropertiesService.getScriptProperties().getProperty('book');
  const book = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActive();
  const found = book.getSheetByName(SETTINGS.sheet);
  if (found) return found;
  const sheet = book.insertSheet(SETTINGS.sheet, 0);
  sheet.getRange(1, 1, 1, COLUMNS.length).setValues([COLUMNS]).setFontWeight('bold').setBackground('#111a22').setFontColor('#ffffff');
  sheet.setFrozenRows(1);
  sheet.getRange('A2:A').setNumberFormat('d mmm yyyy, h:mm am/pm');
  sheet.getRange('B2:B').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).build());
  sheet.getRange('M2:M').setWrap(true);
  [150, 120, 90, 150, 220, 130, 170, 140, 90, 130, 240, 80, 340, 110, 150, 100, 220].forEach((w, i) => sheet.setColumnWidth(i + 1, w));
  return sheet;
}

function alert_(d, call, booked) {
  const to = [Session.getEffectiveUser().getEmail()].concat(others_()).join(',');
  const subject = call ? 'New demo: ' + d.name + ', ' + call.when : (fitCheck_(d) ? 'New fit check: ' : 'New enquiry: ') + d.name + (d.location ? ', ' + d.location : '');
  const lines = [
    ['When', call ? call.when : ''],
    ['Call by', call ? (d.callBy === 'phone' ? 'Phone' : 'Video') : ''],
    ['Name', d.name],
    ['Email', d.email],
    ['Phone', phone_(d.phone)],
    ['Who', WHO[d.type] || d.type],
    ['Property', [d.propertyType, d.propertyCount].filter(Boolean).join(', ')],
    ['Suburb', d.location],
    ['Organisation', d.organisation],
    ['Message', d.message],
    ['Wants updates', d.updates ? 'Yes' : ''],
  ].filter((l) => l[1]);
  const html =
    '<table cellpadding="0" cellspacing="0" style="border-collapse:collapse">' +
    lines.map((l) => '<tr><td style="padding:8px 20px 8px 0;color:#5b6b78;vertical-align:top;white-space:nowrap">' + l[0] + '</td><td style="padding:8px 0;color:#111a22">' + html_(l[1]).replace(/\n/g, '<br>') + '</td></tr>').join('') +
    '</table>' +
    (call && call.link ? '<p style="margin:20px 0 0"><a href="' + html_(call.link) + '" style="color:#1f5d8c">Open the video call</a></p>' : '') +
    (call && !booked ? '<p style="margin:20px 0 0;color:#9a5b00">This is not in your calendar. Add it by hand and tell the visitor.</p>' : '') +
    '<p style="margin:20px 0 0"><a href="' + SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('book')).getUrl() + '" style="color:#1f5d8c">Open the enquiries sheet</a></p>' +
    '<p style="margin:20px 0 0;color:#5b6b78">Reply to this email to answer ' + html_(first_(d.name) || 'them') + '.</p>';
  MailApp.sendEmail({ to: to, replyTo: d.email, subject: subject.slice(0, 200), body: lines.map((l) => l[0] + ': ' + l[1]).join('\n'), htmlBody: letter_(call ? 'New demo' : 'New enquiry', html), name: 'Lienry website' });
}

/** The visitor's own email. It never repeats their message, so the form cannot be used to send words to a stranger. */
function reply_(d, call, booked) {
  const hello = first_(d.name) ? 'Hi ' + first_(d.name) + ',' : 'Hi,';
  const said = booked
    ? ['Your demo is booked for ' + call.when + '.', d.callBy === 'phone' ? 'We will call you on ' + phone_(d.phone) + '.' : call.link ? 'We will meet by video: ' + call.link : 'We will send you the video link before the call.', 'It takes about ' + SETTINGS.minutes + ' minutes. A calendar invitation is on its way too.', 'If you have a photo of the outside of your property, reply and attach it. It helps, but it is not needed.', 'Need another time? Just reply to this email.']
    : call
      ? ['Thanks for asking for a demo on ' + call.when + '.', 'We will reply to confirm it, or to offer another time.']
      : ['Thanks for getting in touch. Your message has reached us, and one of us will reply personally.', 'If you have a photo of the outside of your property, reply and attach it. It helps, but it is not needed.'];
  const text = [hello].concat(said, ['Lienry Drones, Sydney']).join('\n\n');
  const html = [hello].concat(said).map((p) => '<p style="margin:0 0 16px">' + html_(p).replace(/(https:\/\/meet\.google\.com\/[a-z-]+)/, '<a href="$1" style="color:#1f5d8c">$1</a>') + '</p>').join('');
  MailApp.sendEmail({ to: d.email, replyTo: SETTINGS.company, subject: booked ? 'Your Lienry demo is booked' : call ? 'Your Lienry demo request' : 'We have your message', body: text, htmlBody: letter_(booked ? 'Your demo is booked' : call ? 'We have your request' : 'Thanks for getting in touch', html), name: 'Lienry Drones' });
}

/** Who else hears: the list above, without the account this runs in, which hears anyway. */
function others_() {
  const me = Session.getEffectiveUser().getEmail().toLowerCase();
  return SETTINGS.alsoTell.filter((a) => a.toLowerCase() !== me);
}

/** Whether it is the result of the website's fit check. */
function fitCheck_(d) {
  return /fit-check/.test(d.source || '');
}

/** One plain, tidy letter for every email. */
function letter_(title, html) {
  return (
    '<div style="background:#f3f5f7;padding:32px 16px;font-family:Helvetica,Arial,sans-serif;font-size:15px;line-height:1.55;color:#111a22"><div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:16px;padding:32px">' +
    '<p style="margin:0 0 24px;font-size:13px;font-weight:bold;letter-spacing:.12em;color:#0a0a6d">LIENRY DRONES</p>' +
    '<h1 style="margin:0 0 20px;font-family:Georgia,serif;font-weight:normal;font-size:28px;line-height:1.2">' + html_(title) + '</h1>' + html +
    '</div><p style="max-width:560px;margin:16px auto 0;font-size:13px;color:#5b6b78">Lienry Drones, Sydney, Australia</p></div>'
  );
}

/** Whether one more visitor may be emailed today. */
function mayReply_() {
  const props = PropertiesService.getScriptProperties();
  const today = Utilities.formatDate(new Date(), SETTINGS.zone, 'yyyy-MM-dd');
  const [day, sent] = (props.getProperty('replies') || '').split(' ');
  const count = day === today ? Number(sent) || 0 : 0;
  if (count >= SETTINGS.mostReplies) return false;
  props.setProperty('replies', today + ' ' + (count + 1));
  return true;
}

/** A first name to greet, or nothing if it does not look like one. */
function first_(name) {
  const word = String(name || '').trim().split(/\s+/)[0];
  return /^[\p{L}\p{M}’'-]{1,24}$/u.test(word) ? word : '';
}

/** A phone number, without anything that is not part of one. */
function phone_(phone) {
  return String(phone || '').replace(/[^\d+() -]/g, '').trim().slice(0, 40);
}

/** Text for a cell: a mark that would start a formula is held as text. */
function cell_(value) {
  const text = value === undefined || value === null ? '' : String(value);
  return /^\s*[=+\-@]/.test(text) ? "'" + text : text;
}

function html_(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function json_(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
}
