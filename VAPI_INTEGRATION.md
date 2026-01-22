# Vapi Integration Guide for HQ CRM

This guide shows how to integrate Vapi with your HQ CRM to enable phone-based booking management.

## Overview

Your HQ CRM provides REST API endpoints that Vapi can call as "tools" (function calling). When a customer calls, Vapi's AI can:

1. **Check locations** - List available Sydney locations
2. **Check availability** - Get staff schedules for a location
3. **Search bookings** - Find existing customer bookings
4. **Create bookings** - Make new reservations with conflict detection
5. **Log calls** - Store call transcripts and outcomes

## Step 1: Deploy Your CRM

Before integrating Vapi, deploy your CRM so it's accessible from the internet:

### Option A: Deploy to Vercel (Recommended)

```bash
# Push to GitHub
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/yourusername/hq-crm.git
git push -u origin main

# Deploy via Vercel CLI or web interface
npx vercel --prod
```

Your CRM will be available at: `https://your-app.vercel.app`

### Option B: Use ngrok for Testing

```bash
# In a separate terminal, expose localhost
ngrok http 3000
```

Use the ngrok URL (e.g., `https://abc123.ngrok.io`) for testing.

## Step 2: Configure Vapi Assistant

Log in to your Vapi dashboard and create a new assistant with these tools:

### Tool 1: Get Locations

**Name:** `get_locations`

**Description:** 
```
Get all active Sydney locations where services are available. Use this when a customer asks "where are you located" or "which suburbs do you service".
```

**Configuration:**
```json
{
  "server": {
    "url": "https://your-app.vercel.app/api/locations",
    "method": "GET"
  }
}
```

**Response Handling:**
```
The API returns a list of locations with names, suburbs, addresses, and phone numbers. Tell the customer about the locations nearest to them or list a few options.
```

---

### Tool 2: Check Availability

**Name:** `check_staff_availability`

**Description:**
```
Get available staff for a specific location. Use this when a customer asks "who's available" or "can I book an appointment". Requires location_id from get_locations first.
```

**Configuration:**
```json
{
  "server": {
    "url": "https://your-app.vercel.app/api/vapi-availability",
    "method": "GET"
  },
  "parameters": [
    {
      "name": "location_id",
      "type": "string",
      "description": "The ID of the location from get_locations",
      "required": true
    }
  ]
}
```

**Response Handling:**
```
The API returns staff members with their schedules (day of week, start/end times). Tell the customer which staff are available and their schedules. For example: "Sophie works Monday-Friday 9am-5pm at that location."
```

---

### Tool 3: Search Existing Bookings

**Name:** `search_bookings`

**Description:**
```
Find existing bookings for a customer by phone number or name. Use this when a customer says "I have a booking" or "I'd like to reschedule/cancel my appointment".
```

**Configuration:**
```json
{
  "server": {
    "url": "https://your-app.vercel.app/api/bookings",
    "method": "GET"
  },
  "parameters": [
    {
      "name": "phone",
      "type": "string",
      "description": "Customer's phone number",
      "required": false
    },
    {
      "name": "name",
      "type": "string",
      "description": "Customer's name",
      "required": false
    }
  ]
}
```

**Response Handling:**
```
The API returns bookings with reference numbers, dates, times, locations, and staff. Read the booking details to the customer and ask if they want to modify or cancel.
```

---

### Tool 4: Create Booking

**Name:** `create_booking`

**Description:**
```
Create a new booking reservation. Use this ONLY after confirming all details with the customer: location, staff preference, date, time, and duration. The API will check for conflicts automatically.
```

**Configuration:**
```json
{
  "server": {
    "url": "https://your-app.vercel.app/api/bookings",
    "method": "POST",
    "headers": {
      "Content-Type": "application/json"
    }
  },
  "parameters": [
    {
      "name": "locationId",
      "type": "string",
      "description": "Location ID from get_locations",
      "required": true
    },
    {
      "name": "staffId",
      "type": "string",
      "description": "Staff ID from check_staff_availability",
      "required": true
    },
    {
      "name": "customerName",
      "type": "string",
      "description": "Customer's full name",
      "required": true
    },
    {
      "name": "customerPhone",
      "type": "string",
      "description": "Customer's phone number with country code (+61)",
      "required": true
    },
    {
      "name": "startTime",
      "type": "string",
      "description": "Booking start time in ISO 8601 format (e.g., 2026-01-25T14:00:00Z)",
      "required": true
    },
    {
      "name": "durationMinutes",
      "type": "integer",
      "description": "Duration in minutes (30, 60, 90, or 120)",
      "required": true
    },
    {
      "name": "price",
      "type": "number",
      "description": "Price in dollars (optional, will calculate from staff rate)",
      "required": false
    },
    {
      "name": "notes",
      "type": "string",
      "description": "Any special notes or requests",
      "required": false
    }
  ]
}
```

**Response Handling:**
```
If successful, the API returns a booking reference number (e.g., BK-20260125-A3F7). Give this reference to the customer and confirm all details.

If there's a conflict (409 error), the API returns conflicting booking references. Tell the customer that time is unavailable and offer alternative times.
```

---

### Tool 5: Log Call

**Name:** `log_call`

**Description:**
```
Log this call to the CRM system. Use this at the END of every call to record the conversation outcome. This helps the owner track call performance and conversion rates.
```

**Configuration:**
```json
{
  "server": {
    "url": "https://your-app.vercel.app/api/calls",
    "method": "POST",
    "headers": {
      "Content-Type": "application/json"
    }
  },
  "parameters": [
    {
      "name": "locationId",
      "type": "string",
      "description": "Location ID if discussed, otherwise null",
      "required": false
    },
    {
      "name": "callerPhone",
      "type": "string",
      "description": "Caller's phone number",
      "required": true
    },
    {
      "name": "aiSummary",
      "type": "string",
      "description": "Brief summary of the call (1-2 sentences)",
      "required": true
    },
    {
      "name": "outcome",
      "type": "string",
      "description": "Call outcome: BOOKING_CREATED, INQUIRY, TIME_WASTER, NO_ANSWER, COMPLAINT, RESCHEDULE",
      "required": true
    },
    {
      "name": "transcript",
      "type": "string",
      "description": "Full call transcript",
      "required": false
    },
    {
      "name": "tags",
      "type": "array",
      "description": "Tags like ['genuine', 'vip'] or ['time-waster', 'no-intent']",
      "required": false
    },
    {
      "name": "linkedBookingId",
      "type": "string",
      "description": "Booking ID if a booking was created",
      "required": false
    }
  ]
}
```

## Step 3: Configure Vapi Assistant Prompt

Use this system prompt for your Vapi assistant:

```
You are a professional receptionist for a premium Sydney escort agency managing 8 locations across Sydney. You answer calls, provide information, and book appointments.

PERSONALITY:
- Professional, warm, and discreet
- Never pushy or aggressive
- Respectful of privacy

WORKFLOW:

1. GREETING: "Thank you for calling. How can I help you today?"

2. IF ASKING ABOUT LOCATIONS:
   - Use get_locations tool
   - Provide 2-3 nearest options based on their suburb
   - Mention addresses and phone numbers

3. IF ASKING ABOUT AVAILABILITY:
   - First confirm which location they prefer
   - Use check_staff_availability with that location_id
   - Present available staff and their schedules
   - Ask for their preference

4. IF MAKING A BOOKING:
   - Confirm: location, staff, date, time, duration
   - Get customer name and phone clearly
   - Use create_booking tool
   - If successful: Give them the booking reference number
   - If conflict: Offer alternative times
   - Always confirm all details back to them

5. IF CUSTOMER HAS EXISTING BOOKING:
   - Ask for phone number or name
   - Use search_bookings tool
   - Read their booking details
   - Offer to modify or cancel if needed

6. IF TIME WASTER / INAPPROPRIATE:
   - Politely end the call
   - Don't engage with explicit questions
   - "I'm sorry, we can't help with that. Have a good day."

7. AT END OF EVERY CALL:
   - Use log_call tool to record the outcome
   - Classify as: BOOKING_CREATED, INQUIRY, TIME_WASTER, etc.

IMPORTANT RULES:
- Always get full customer details before booking
- Never guess or make up information
- If you're unsure, say "Let me check that for you" and use the appropriate tool
- Booking reference numbers are format: BK-YYYYMMDD-XXXX
- All times should be in Australian Eastern Time
- Confirm phone with country code (+61)
```

## Step 4: Testing the Integration

### Test Scenario 1: Location Inquiry

**Customer:** "Where are you located?"

**Expected Flow:**
1. Vapi calls `get_locations`
2. Receives 8 Sydney locations
3. Responds: "We have locations in Sydney CBD, Kings Cross, Parramatta, Bondi Junction, Chatswood, Newtown, Liverpool, and Penrith. Which area is most convenient for you?"

### Test Scenario 2: Book Appointment

**Customer:** "I'd like to book for Thursday at 2pm"

**Expected Flow:**
1. Vapi asks which location
2. Customer: "Kings Cross"
3. Vapi calls `get_locations` to get location ID
4. Vapi calls `check_staff_availability` with Kings Cross location_id
5. Vapi lists available staff
6. Customer picks a staff member
7. Vapi confirms date/time
8. Vapi asks for name and phone
9. Vapi calls `create_booking` with all details
10. Vapi gives booking reference: "Your booking is confirmed, reference BK-20260123-A4F9"
11. Vapi calls `log_call` to record the booking

### Test Scenario 3: Check Existing Booking

**Customer:** "I have a booking, can you check it?"

**Expected Flow:**
1. Vapi asks for phone number
2. Customer provides phone
3. Vapi calls `search_bookings` with phone parameter
4. Vapi reads booking details
5. Asks if they want to modify/cancel

## Step 5: View Results in CRM

After Vapi handles calls:

1. **Login to CRM:** https://your-app.vercel.app
2. **Credentials:** owner@hqcrm.com / owner123
3. **Check Dashboard:** See today's bookings and revenue
4. **View Calls Log:** `/calls` page shows all Vapi calls with transcripts and outcomes
5. **Check Bookings:** `/bookings` page shows all created bookings with references

## Troubleshooting

### Vapi can't reach the API

- Verify your deployment URL is correct
- Check Vercel deployment logs
- Test endpoints manually with curl:

```bash
curl https://your-app.vercel.app/api/locations
```

### Bookings show conflicts

- This is correct behavior - the API prevents double-booking
- Check the `/calendar` page to see existing bookings
- Offer alternative times to the customer

### Calls not appearing in CRM

- Verify the `log_call` tool is being called at end of calls
- Check Vapi logs to see if the tool failed
- Ensure `callerPhone` is being passed correctly

### Authentication errors

- The API endpoints don't require auth for Vapi tools
- If you add auth later, use API keys in headers

## Next Steps

1. **Add SMS confirmations:** Integrate Twilio to send SMS with booking reference
2. **Add calendar sync:** Sync bookings to Google Calendar automatically
3. **Add payment links:** Send Stripe payment links after booking
4. **Improve prompt:** Refine based on real call patterns
5. **Add voice customization:** Use Vapi's voice cloning for your preferred voice

## Support

For Vapi-specific issues:
- Vapi Docs: https://docs.vapi.ai
- Vapi Discord: https://discord.gg/vapi

For CRM issues:
- Check server logs in Vercel dashboard
- Use `npx prisma studio` to view database
- Check `/calls` page for call outcomes
