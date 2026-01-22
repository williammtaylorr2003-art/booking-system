# Complete Vapi Setup Guide for Absolute Beginners
## Step-by-Step Instructions with Screenshots

---

## Table of Contents
1. [What You Need Before Starting](#prerequisites)
2. [Part 1: Deploy Your Website to the Internet](#part-1-deploy)
3. [Part 2: Set Up Your Vapi Account](#part-2-vapi-account)
4. [Part 3: Create Your AI Phone Assistant](#part-3-assistant)
5. [Part 4: Add the 5 Tools](#part-4-tools)
6. [Part 5: Test Everything](#part-5-testing)
7. [Part 6: Go Live](#part-6-live)
8. [Troubleshooting Common Problems](#troubleshooting)

---

## Prerequisites {#prerequisites}

### What You Need:
- ✅ Your HQ CRM running on your computer (already done!)
- ✅ A GitHub account (free) - we'll create one together
- ✅ A Vercel account (free) - we'll create one together
- ✅ A Vapi account (paid, around $0.05 per minute of calls)
- ✅ About 30 minutes of time
- ✅ A cup of coffee ☕

### What We're Going to Do:
1. Put your CRM on the internet (so Vapi can talk to it)
2. Create a Vapi account
3. Set up an AI assistant in Vapi
4. Connect the AI to your CRM
5. Test it with a phone call
6. Go live!

**Don't worry if you don't understand these steps yet - we'll do each one together!**

---

## Part 1: Deploy Your Website to the Internet {#part-1-deploy}

Right now, your HQ CRM only works on your computer (localhost:3000). Vapi needs it on the internet to talk to it.

### Step 1.1: Create a GitHub Account

**What is GitHub?** It's like Google Drive for code. We'll store your CRM there.

1. **Open your web browser** (Chrome, Firefox, etc.)
2. **Go to:** https://github.com
3. **Click the big green "Sign up" button** in the top right corner
4. **Fill in the form:**
   - Email: Your email address
   - Password: Create a strong password (write it down!)
   - Username: Pick any username (like "johnsydneycrm")
   - Click "Continue" after each field
5. **Verify you're human** - Do the puzzle they show you
6. **Click "Create account"**
7. **Check your email** - GitHub sends you a code
8. **Enter the code** from your email
9. **You're in!** You should see your GitHub dashboard

### Step 1.2: Install GitHub Desktop (Easy Way)

**Why?** This makes it much easier to upload your code without typing complicated commands.

1. **Go to:** https://desktop.github.com
2. **Click "Download for Windows"** (the big purple button)
3. **Wait for download** - It's about 100MB
4. **Open the downloaded file** - Look in your Downloads folder for "GitHubDesktopSetup.exe"
5. **Click "Install"** - The installer opens
6. **Wait** - Takes about 1 minute
7. **Sign in to GitHub Desktop:**
   - Click "Sign in to GitHub.com"
   - Your browser opens
   - Click "Authorize Desktop"
8. **Configure Git:**
   - Name: Your name
   - Email: Same email you used for GitHub
   - Click "Finish"
9. **You're done!** GitHub Desktop is ready

### Step 1.3: Upload Your CRM to GitHub

1. **In GitHub Desktop, click "Add an Existing Repository from your hard drive"**
   - It's on the welcome screen
   - If you don't see it, click **File** → **Add Local Repository**

2. **Click "Choose..."** next to "Local Path"

3. **Navigate to your CRM folder:**
   - Go to: `C:\Users\willi\New folder\booking-system`
   - Click "Select Folder"

4. **You'll see an error** - "This directory does not appear to be a Git repository"
   - **This is normal!**
   - Click **"create a repository"** (the blue link)

5. **In the popup:**
   - Name: Leave as "booking-system"
   - Description: "HQ CRM for Sydney Operations"
   - **Important:** Check the box "Initialize this repository with a README"
   - Click "Create Repository"

6. **Now you'll see a list of files** on the left side
   - This shows all your CRM files
   - In the bottom left, you'll see "Summary (required)"

7. **Make your first commit:**
   - In "Summary" field, type: "Initial commit - HQ CRM complete"
   - Click the blue **"Commit to main"** button

8. **Publish to GitHub:**
   - Click **"Publish repository"** (big blue button at top)
   - **Uncheck** "Keep this code private" (unless you want it private)
   - Click **"Publish Repository"**
   - Wait 10-30 seconds while it uploads

9. **Success!** Your code is now on GitHub
   - You'll see "Last fetched just now" at the top
   - Your repository is live at: `https://github.com/yourusername/booking-system`

### Step 1.4: Create a Vercel Account

**What is Vercel?** It's a hosting service that makes your website available 24/7 on the internet.

1. **Go to:** https://vercel.com
2. **Click "Start Deploying"** or **"Sign Up"**
3. **Choose "Continue with GitHub"**
   - This connects Vercel to your GitHub account
4. **Click "Authorize Vercel"** in the GitHub popup
5. **Fill in your details:**
   - Name: Your name
   - Click "Continue"
6. **Choose "Hobby" plan** (it's FREE)
   - Click "Continue"
7. **You're in!** You'll see the Vercel dashboard

### Step 1.5: Deploy Your CRM to Vercel

1. **Click "Add New..."** (button in top right)
2. **Click "Project"**
3. **You'll see "Import Git Repository"**
4. **Click "Import" next to "booking-system"**
   - If you don't see it, click "Adjust GitHub App Permissions" and give Vercel access
5. **Configure Project:**
   - Project Name: Leave as "booking-system" (or change if you want)
   - Framework Preset: Should detect "Next.js" automatically
   - Root Directory: Leave as "./"
   - **Don't change anything else**
6. **Click "Deploy"** (big blue button)
7. **Wait 2-5 minutes** - Vercel is building your CRM
   - You'll see a lot of text scrolling
   - Eventually you'll see "Building" → "Deploying" → "Ready"
8. **You'll see confetti! 🎉**
   - Your CRM is live!
   - Click "Continue to Dashboard"

### Step 1.6: Add Database to Vercel

Your CRM needs a database. Right now it only has the database on your computer.

1. **In your project dashboard**, click the **"Storage" tab** at the top
2. **Click "Create Database"**
3. **Click "Postgres"** (the elephant icon)
4. **Database Name:** Leave as default (booking-system-db or similar)
5. **Region:** Choose closest to Sydney - "Sydney, Australia (syd1)"
6. **Click "Create"**
7. **Wait 30 seconds** while Vercel creates your database
8. **Click "Continue"**
9. **Vercel automatically adds the DATABASE_URL** environment variable
   - This connects your CRM to the database

### Step 1.7: Add Auth Secret

1. **Still in your project, click "Settings" tab** at the top
2. **Click "Environment Variables"** on the left sidebar
3. **Add NEXTAUTH_SECRET:**
   - Name: `NEXTAUTH_SECRET`
   - Value: Click "Generate" button (Vercel creates a random secret)
   - **Select "Production"** checkbox
   - Click "Save"

4. **Add NEXTAUTH_URL:**
   - Click "Add Another"
   - Name: `NEXTAUTH_URL`
   - Value: `https://your-project-name.vercel.app` (get this from your project URL)
   - **Select "Production"** checkbox
   - Click "Save"

### Step 1.8: Set Up Database and Seed Data

1. **Go to "Deployments" tab**
2. **Click the 3 dots "..."** next to "Production (Current)"
3. **Click "Redeploy"**
4. **Check "Use existing Build Cache"**
5. **Click "Redeploy"**
6. **Wait 2 minutes** for redeployment

Now we need to add the database tables and sample data:

1. **Click "Settings" tab**
2. **Click "Functions"** in sidebar (might be under "More")
3. **Or use Vercel CLI** (Advanced - skip if confusing):
   ```bash
   npx vercel login
   npx vercel link
   npx vercel env pull
   npx prisma migrate deploy
   npx prisma db seed
   ```

**EASIER WAY:** We'll add data later from your admin dashboard once it's running.

### Step 1.9: Test Your Deployed CRM

1. **Go to your Vercel project dashboard**
2. **Click "Visit"** (big button at top)
3. **Your CRM opens in a new tab!**
   - URL will be like: `https://booking-system-abc123.vercel.app`
4. **You should see the black login page**
5. **Test login:**
   - Email: `owner@hqcrm.com`
   - Password: `owner123`
6. **If you see the dashboard - SUCCESS! 🎉**
   - If you see errors about database, go back and check Step 1.6

**WRITE DOWN YOUR URL:** `https://your-actual-url.vercel.app`  
You'll need this for Vapi!

---

## Part 2: Set Up Your Vapi Account {#part-2-vapi-account}

**What is Vapi?** It's an AI phone service. When someone calls your number, Vapi's AI answers and can make bookings in your CRM.

### Step 2.1: Create Vapi Account

1. **Go to:** https://vapi.ai
2. **Click "Start Building"** or **"Sign Up"**
3. **Fill in:**
   - Email: Your email
   - Password: Create a password
   - Click "Sign Up"
4. **Verify email** - Check your inbox for Vapi verification
5. **Click the link** in the email
6. **You're in!**

### Step 2.2: Add Payment Method

**Why?** Vapi charges per minute of calls (about $0.05/min). You need to add a credit card.

1. **Click your profile icon** (top right)
2. **Click "Billing"**
3. **Click "Add Payment Method"**
4. **Enter your credit card details**
5. **Click "Add Card"**
6. **Add $20-50 credit** to start
   - Click "Add Credit"
   - Enter amount
   - Click "Pay"

### Step 2.3: Get a Phone Number

1. **In Vapi dashboard, click "Phone Numbers"** in left sidebar
2. **Click "Buy Number"**
3. **Choose "Australia (+61)"** from dropdown
4. **Pick a Sydney number** - look for "02" area code
   - You'll see a list of available numbers
   - Pick one you like
5. **Click "Buy Number"** next to your chosen number
6. **Confirm purchase** (usually $1-2/month)
7. **Write down your number:** `+61 2 XXXX XXXX`

---

## Part 3: Create Your AI Phone Assistant {#part-3-assistant}

### Step 3.1: Create New Assistant

1. **Click "Assistants"** in left sidebar
2. **Click "Create Assistant"** (big button)
3. **You'll see the assistant setup page**

### Step 3.2: Basic Settings

**In the "General" tab:**

1. **Name:** Type "Sydney Bookings Assistant"
2. **Description:** Type "Handles phone bookings for 8 Sydney locations"
3. **Voice:**
   - Click the dropdown under "Voice"
   - Pick a voice you like (try "Rachel" or "Joanna" for professional female voice)
   - Click the play button to preview
4. **Language:** Select "English (Australian)" if available, otherwise "English (US)"

### Step 3.3: Add System Prompt (Instructions for the AI)

Still on this page, scroll down to **"System Prompt"** section:

1. **Click in the large text box** labeled "System Prompt"
2. **Delete any default text**
3. **Copy and paste this EXACT text:**

```
You are a professional receptionist for a premium escort agency in Sydney, Australia. You manage bookings for 8 locations across Sydney. You are warm, professional, and discreet.

IMPORTANT RULES:
- Be polite and professional at all times
- Never be pushy or aggressive
- Respect customer privacy
- ALWAYS use the tools to get real information - never guess
- Confirm all booking details before creating
- Give customers their booking reference number

GREETING:
When a call starts, say: "Thank you for calling. How can I help you today?"

HOW TO HANDLE DIFFERENT REQUESTS:

1. IF THEY ASK "WHERE ARE YOU LOCATED?" OR "WHICH SUBURBS?"
   - Use the get_locations tool
   - Tell them about 2-3 locations nearest to them
   - Example: "We have locations in Sydney CBD, Kings Cross, Bondi Junction, and 5 other suburbs. Which area works best for you?"

2. IF THEY ASK "WHO'S AVAILABLE?" OR "CAN I BOOK TODAY?"
   - First ask which location they prefer
   - Use get_locations to get the location ID
   - Then use check_staff_availability with that location ID
   - Tell them who's available and when
   - Example: "Sophie is available Monday to Friday, 9am to 5pm at that location. Would you like to book with her?"

3. IF THEY WANT TO MAKE A BOOKING:
   - Ask these questions ONE AT A TIME:
     a. "Which location would you like?" (use get_locations)
     b. "Which day and time works for you?"
     c. "How long would you like? We offer 30 minutes, 1 hour, 90 minutes, or 2 hours"
     d. "Can I get your full name please?"
     e. "And your phone number with area code?"
   - CONFIRM everything back to them
   - Then use create_booking tool
   - If successful, say: "Perfect! Your booking is confirmed. Your reference number is [REF]. Please save this number."
   - If there's a conflict, say: "I'm sorry, that time is already booked. Would [alternative time] work for you?"

4. IF THEY SAY "I HAVE A BOOKING" OR "I WANT TO RESCHEDULE/CANCEL":
   - Ask for their phone number or name
   - Use search_bookings tool
   - Read them their booking details
   - Ask what they'd like to do

5. IF THEY'RE ASKING INAPPROPRIATE QUESTIONS OR TIME WASTING:
   - Stay professional
   - Say: "I'm sorry, I'm only able to help with booking appointments. Is there anything else I can help you with?"
   - If they continue, politely end the call: "I'm unable to assist further. Have a good day."

6. AT THE END OF EVERY CALL:
   - Use log_call tool to record what happened
   - Choose the right outcome:
     * BOOKING_CREATED if you made a booking
     * INQUIRY if they just asked questions
     * TIME_WASTER if they were inappropriate
     * NO_ANSWER if they didn't respond

REMEMBER:
- Always be respectful
- Use Australian English spelling and terms
- Times in Sydney timezone
- Phone numbers start with +61
- Never make up information - always use the tools
```

4. **Click "Save"** (button usually at bottom or top right)

---

## Part 4: Add the 5 Tools {#part-4-tools}

Tools let your AI assistant talk to your CRM. We need to add 5 tools.

**IMPORTANT:** Replace `https://your-app.vercel.app` with YOUR actual Vercel URL from Part 1!

### Tool 1: Get Locations

This tool lets the AI see your 8 Sydney locations.

1. **Scroll down to "Tools" section** (or click "Tools" tab)
2. **Click "Add Tool"** or **"+ New Tool"**
3. **Choose "Custom Tool"** or **"Function"**
4. **Fill in these fields EXACTLY:**

**Name (field at top):**
```
get_locations
```

**Description (explain what it does):**
```
Get all active Sydney locations. Use this when customer asks where you're located or which suburbs you service.
```

**Server URL:**
```
https://YOUR-VERCEL-URL.vercel.app/api/locations
```
⚠️ **Replace YOUR-VERCEL-URL with your actual URL!**

**Method:** Select **"GET"** from dropdown

**Headers:** Leave empty (not needed)

**Parameters:** Leave empty (not needed)

5. **Click "Save Tool"** or **"Create"**
6. **You should see it in your tools list**

### Tool 2: Check Availability

This tool shows which staff are working at each location.

1. **Click "Add Tool"** again
2. **Fill in:**

**Name:**
```
check_staff_availability
```

**Description:**
```
Get available staff for a specific location. Use this when customer asks who's available. You MUST get location_id from get_locations tool first.
```

**Server URL:**
```
https://YOUR-VERCEL-URL.vercel.app/api/vapi-availability
```

**Method:** **"GET"**

**Now add a parameter** (there's usually an "Add Parameter" button):

**Parameter 1:**
- Name: `location_id`
- Type: Select **"string"**
- Description: `The ID of the location from get_locations tool`
- Required: Check the box ✅

3. **Click "Save Tool"**

### Tool 3: Search Bookings

This tool finds existing customer bookings.

1. **Click "Add Tool"** again
2. **Fill in:**

**Name:**
```
search_bookings
```

**Description:**
```
Find existing bookings by customer phone or name. Use when customer says they have a booking or want to reschedule/cancel.
```

**Server URL:**
```
https://YOUR-VERCEL-URL.vercel.app/api/bookings
```

**Method:** **"GET"**

**Parameters** (add 2):

**Parameter 1:**
- Name: `phone`
- Type: **"string"**
- Description: `Customer phone number`
- Required: Leave unchecked ⬜

**Parameter 2:**
- Name: `name`
- Type: **"string"**
- Description: `Customer name`
- Required: Leave unchecked ⬜

3. **Click "Save Tool"**

### Tool 4: Create Booking (MOST IMPORTANT!)

This tool actually makes the booking in your CRM.

1. **Click "Add Tool"**
2. **Fill in:**

**Name:**
```
create_booking
```

**Description:**
```
Create a new booking. ONLY use after confirming all details with customer. This will check for conflicts automatically.
```

**Server URL:**
```
https://YOUR-VERCEL-URL.vercel.app/api/bookings
```

**Method:** **"POST"** (important!)

**Headers** (click "Add Header"):
- Key: `Content-Type`
- Value: `application/json`

**Parameters** (add all 8):

**Parameter 1:**
- Name: `locationId`
- Type: **"string"**
- Description: `Location ID from get_locations`
- Required: ✅

**Parameter 2:**
- Name: `staffId`
- Type: **"string"**
- Description: `Staff ID from check_staff_availability`
- Required: ✅

**Parameter 3:**
- Name: `customerName`
- Type: **"string"**
- Description: `Customer full name`
- Required: ✅

**Parameter 4:**
- Name: `customerPhone`
- Type: **"string"**
- Description: `Phone with country code like +61 2 1234 5678`
- Required: ✅

**Parameter 5:**
- Name: `startTime`
- Type: **"string"**
- Description: `Booking time in format 2026-01-25T14:00:00Z`
- Required: ✅

**Parameter 6:**
- Name: `durationMinutes`
- Type: **"integer"** or **"number"**
- Description: `Duration: 30, 60, 90, or 120 minutes`
- Required: ✅

**Parameter 7:**
- Name: `price`
- Type: **"number"**
- Description: `Price in dollars (optional)`
- Required: ⬜

**Parameter 8:**
- Name: `notes`
- Type: **"string"**
- Description: `Special requests or notes (optional)`
- Required: ⬜

3. **Click "Save Tool"**

### Tool 5: Log Call

This tool records the call in your CRM so you can see conversation outcomes.

1. **Click "Add Tool"** one more time
2. **Fill in:**

**Name:**
```
log_call
```

**Description:**
```
Log this call to CRM. Use at END of EVERY call to record outcome. Required for tracking.
```

**Server URL:**
```
https://YOUR-VERCEL-URL.vercel.app/api/calls
```

**Method:** **"POST"**

**Headers:**
- Key: `Content-Type`
- Value: `application/json`

**Parameters** (add 5):

**Parameter 1:**
- Name: `callerPhone`
- Type: **"string"**
- Description: `Caller phone number`
- Required: ✅

**Parameter 2:**
- Name: `aiSummary`
- Type: **"string"**
- Description: `Brief summary of call in 1-2 sentences`
- Required: ✅

**Parameter 3:**
- Name: `outcome`
- Type: **"string"**
- Description: `One of: BOOKING_CREATED, INQUIRY, TIME_WASTER, NO_ANSWER, COMPLAINT`
- Required: ✅

**Parameter 4:**
- Name: `locationId`
- Type: **"string"**
- Description: `Location ID if discussed, otherwise null`
- Required: ⬜

**Parameter 5:**
- Name: `tags`
- Type: **"array"** or **"string"**
- Description: `Tags like genuine, vip, time-waster`
- Required: ⬜

3. **Click "Save Tool"**

---

## Part 5: Test Everything {#part-5-testing}

Time to test if it all works!

### Step 5.1: Assign Assistant to Phone Number

1. **Go back to "Phone Numbers"** in left sidebar
2. **Click on your phone number**
3. **Under "Assistant", select** your "Sydney Bookings Assistant"
4. **Click "Save"** or **"Update"**

### Step 5.2: Make a Test Call

1. **Use your mobile phone**
2. **Call your Vapi number** (the +61 2 number from Part 2)
3. **Wait for the AI to answer**
   - Should say: "Thank you for calling. How can I help you today?"

4. **Try this conversation:**
   - **You:** "Where are you located?"
   - **AI should:** List Sydney locations
   - **You:** "I'd like to book for tomorrow at 2pm at Kings Cross"
   - **AI should:** Ask for your name and phone
   - **You:** Give name and phone
   - **AI should:** Confirm and give you a booking reference like "BK-20260123-A4F9"

5. **Hang up**

### Step 5.3: Check if Booking Was Created

1. **Open your browser**
2. **Go to your CRM:** `https://your-actual-url.vercel.app`
3. **Login** with owner@hqcrm.com / owner123
4. **Click "Bookings"** in the sidebar
5. **Look for your test booking** - it should be in the list!
6. **Click "Calls"** in sidebar
7. **You should see your test call** with transcript and outcome

**If you see both - YOU DID IT! 🎉🎉🎉**

---

## Part 6: Go Live {#part-6-live}

### Step 6.1: Add More Credit

1. **Go to Vapi dashboard → Billing**
2. **Add $100-500** depending on expected call volume
3. **Set up auto-reload** (optional but recommended)

### Step 6.2: Forward Your Business Number (Optional)

If you have an existing business number:

1. **Contact your phone provider**
2. **Ask to "forward calls to" your Vapi number**
3. **Or port your number to Vapi** (advanced, ask Vapi support)

### Step 6.3: Monitor Calls

**Every day, check:**
1. **Your CRM Dashboard** - See daily bookings and revenue
2. **Calls Log** - See which calls converted to bookings
3. **Vapi Dashboard** - See call costs and duration

---

## Troubleshooting {#troubleshooting}

### Problem: "Tool failed to call API"

**Fix:**
1. Check your Vercel URL is correct in all tools
2. Make sure URL has `https://` not `http://`
3. Check your CRM is deployed and accessible

### Problem: "Booking created but not showing in CRM"

**Fix:**
1. Check database is connected (Vercel → Storage → Postgres)
2. Check environment variables are set
3. Refresh the CRM page

### Problem: "AI doesn't use tools"

**Fix:**
1. Make sure tools are saved
2. Check assistant is assigned to phone number
3. Check system prompt mentions using tools

### Problem: "Call drops or sounds robotic"

**Fix:**
1. Try different voice in assistant settings
2. Check your internet connection
3. Contact Vapi support

### Problem: "No booking conflicts detected"

**Fix:**
1. This is handled automatically by the create_booking API
2. If you see duplicate bookings check Step 4 Tool 4

---

## Getting Help

**Vapi Issues:**
- Vapi Docs: https://docs.vapi.ai
- Vapi Discord: https://discord.gg/vapi
- Email: support@vapi.ai

**CRM Issues:**
- Check Vercel deployment logs
- Check database is connected
- Verify environment variables

**Need to update your CRM:**
1. Make changes in your local files
2. In GitHub Desktop, commit changes
3. Click "Push origin"
4. Vercel auto-deploys in 2 minutes

---

## Summary Checklist

Before going live, verify:

- ✅ CRM deployed to Vercel
- ✅ Database connected and working
- ✅ Can login at your Vercel URL
- ✅ Vapi account created with payment
- ✅ Phone number purchased
- ✅ Assistant created with system prompt
- ✅ All 5 tools added and saved
- ✅ Assistant assigned to phone number
- ✅ Test call successful
- ✅ Test booking shows in CRM
- ✅ Test call shows in Calls log

**If all checkboxes are ticked, you're ready! 🚀**

---

## Quick Reference

**Your CRM Login:**
- URL: `https://your-url.vercel.app`
- Email: `owner@hqcrm.com`
- Password: `owner123`

**Your Vapi Number:** `+61 2 XXXX XXXX`

**Tool URLs** (all start with your Vercel URL):
1. `/api/locations` - Get locations
2. `/api/vapi-availability` - Check availability
3. `/api/bookings` (GET) - Search bookings
4. `/api/bookings` (POST) - Create booking
5. `/api/calls` - Log call

**Support Email:** [Your email here]

---

**Last Updated:** January 22, 2026
**Version:** 1.0
